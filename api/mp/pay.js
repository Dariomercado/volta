/*
 * POST /api/mp/pay — Mercado Pago Checkout API con la Orders API.
 * Recalcula el total con el catálogo server-side, crea la orden de pago con
 * POST /v1/orders (la API de Payments quedó marcada como discontinuada),
 * persiste el pedido en Supabase y, si la orden se aprueba, descuenta stock y
 * manda el mail de confirmación.
 */
import { randomUUID } from 'node:crypto'
import { getAdmin } from '../_lib/supabase-admin.js'
import {
  CATALOG,
  assertDeclaredTotals,
  computeTotals,
  isShippingMethod,
  normalizeItems,
} from '../_lib/catalog.js'
import {
  StockError,
  cancelOrder,
  classifyMpPayment,
  confirmPaidOrder,
  ensureStockAvailable,
  firstMpPayment,
  setMpReferences,
} from '../_lib/orders.js'

const MP_ORDERS_URL = 'https://api.mercadopago.com/v1/orders'
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/* Tipos de tarjeta que acepta la Orders API. */
const PAYMENT_METHOD_TYPES = new Set(['credit_card', 'debit_card'])
/* state_id de la Orders API (ej. "AR-C" para CABA). */
const STATE_ID_RE = /^[A-Z]{2}-[A-Z0-9]{1,3}$/

function missingCredentials() {
  const missing = []
  if (!process.env.MP_ACCESS_TOKEN) missing.push('MP_ACCESS_TOKEN')
  if (!process.env.SUPABASE_URL) missing.push('SUPABASE_URL')
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) missing.push('SUPABASE_SERVICE_ROLE_KEY')
  return missing
}

function parseBody(req) {
  const raw = req.body
  if (raw == null || raw === '') return {}
  if (typeof raw === 'object') return raw
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function pick(obj, ...keys) {
  for (const key of keys) {
    if (obj?.[key] != null) return obj[key]
  }
  return undefined
}

/* La Orders API espera los importes como string con dos decimales. */
function toAmount(value) {
  return Number(value).toFixed(2)
}

/* El brick de tarjeta manda el tipo de medio de pago; por defecto, crédito. */
function normalizePaymentMethodType(rawType, paymentMethodId) {
  const type = String(rawType ?? '').trim().toLowerCase()
  if (PAYMENT_METHOD_TYPES.has(type)) return type
  // Fallback: derivar del id del medio (debvisa, debmaster, debnaranja...)
  const id = String(paymentMethodId ?? '').trim().toLowerCase()
  if (id.startsWith('deb')) return 'debit_card'
  return 'credit_card'
}

/*
 * config.location.state_id es opcional: sólo lo mandamos si el cliente envía
 * una provincia válida ("AR-C"). Si no, se omite y Mercado Pago usa el default.
 */
function normalizeStateId(body) {
  const location = body?.location && typeof body.location === 'object' ? body.location : {}
  const raw = String(
    pick(location, 'state_id', 'stateId') ?? pick(body, 'stateId', 'state_id') ?? '',
  )
    .trim()
    .toUpperCase()
  return STATE_ID_RE.test(raw) ? raw : undefined
}

/* Valida el body y devuelve los datos normalizados (precios del catálogo). */
function validateOrder(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new Error('El cuerpo del pedido es inválido.')
  }

  const userId = String(body.userId ?? '').trim()
  if (!UUID_RE.test(userId)) {
    throw new Error('Necesitás una sesión válida para pagar.')
  }

  const { rows } = normalizeItems(body.items)

  const shipping = body.shipping
  const method = typeof shipping === 'string' ? shipping : pick(shipping || {}, 'method', 'id')
  if (!isShippingMethod(method)) {
    throw new Error('Elegí un método de envío válido: domicilio o retiro.')
  }

  const totals = computeTotals(rows, method)
  assertDeclaredTotals(body, totals)

  const cardToken = String(pick(body, 'cardToken', 'card_token') ?? '').trim()
  if (!cardToken) throw new Error('Falta el token de la tarjeta.')

  const paymentMethodId = String(pick(body, 'paymentMethodId', 'payment_method_id') ?? '').trim()
  if (!paymentMethodId) throw new Error('Falta el medio de pago de la tarjeta.')

  const paymentMethodType = normalizePaymentMethodType(
    pick(body, 'paymentMethodType', 'payment_method_type'),
    paymentMethodId,
  )

  const installments = Number(body.installments ?? 1)
  if (!Number.isInteger(installments) || installments < 1 || installments > 24) {
    throw new Error('Las cuotas deben ser un número entero entre 1 y 24.')
  }

  const payer = body.payer && typeof body.payer === 'object' ? body.payer : {}
  const email = String(payer.email ?? '').trim()
  if (!EMAIL_RE.test(email)) throw new Error('Ingresá un email válido para el pago.')

  return {
    userId,
    rows,
    method,
    totals,
    cardToken,
    paymentMethodId,
    paymentMethodType,
    installments,
    stateId: normalizeStateId(body),
    payer: { ...payer, email },
  }
}

function buildPayer(payer) {
  const result = { email: payer.email }
  const firstName = pick(payer, 'firstName', 'first_name')
  const lastName = pick(payer, 'lastName', 'last_name')
  if (firstName) result.first_name = String(firstName)
  if (lastName) result.last_name = String(lastName)
  if (payer.identification?.number) {
    result.identification = {
      type: String(payer.identification.type || 'DNI'),
      number: String(payer.identification.number),
    }
  }
  return result
}

async function createMpOrder(payload, idempotencyKey) {
  let res
  try {
    res = await fetch(MP_ORDERS_URL, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
        'content-type': 'application/json',
        'x-idempotency-key': idempotencyKey,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(20000),
    })
  } catch (error) {
    const timedOut = error?.name === 'TimeoutError' || error?.name === 'AbortError'
    return {
      error: timedOut
        ? 'Mercado Pago tardó demasiado en responder. Intentá de nuevo.'
        : 'No pudimos comunicarnos con Mercado Pago. Intentá de nuevo.',
      status: timedOut ? 504 : 502,
      // No sabemos si la orden se creó: el pedido queda pendiente para que el
      // webhook lo concilie. Cancelarlo dejaría un cobro sin pedido.
      unknownOutcome: true,
    }
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    console.error(`[mp] Error ${res.status} al crear la orden:`, data)
    const detail =
      data?.message ||
      data?.error?.message ||
      (Array.isArray(data?.cause) ? data.cause[0]?.description : null) ||
      'respuesta inválida'
    return { error: `Mercado Pago rechazó la solicitud: ${detail}`, status: 502 }
  }
  if (!data?.id) {
    console.error('[mp] Respuesta sin id de orden:', data)
    return { error: 'Mercado Pago devolvió una respuesta inválida.', status: 502 }
  }
  return { order: data }
}

export default async function handler(req, res) {
  const fail = (status, error) => res.status(status).json({ error })

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return fail(405, 'Método no permitido: usá POST.')
  }

  const missing = missingCredentials()
  if (missing.length > 0) {
    console.error('[pay] Faltan variables de entorno:', missing.join(', '))
    return fail(503, `El pago no está configurado: faltan ${missing.join(', ')} en el servidor.`)
  }

  const admin = getAdmin()
  if (!admin) return fail(503, 'El pago no está configurado: falta la conexión con Supabase.')

  const body = parseBody(req)
  if (body === null) return fail(400, 'El cuerpo del pedido no es JSON válido.')

  let data
  try {
    data = validateOrder(body)
  } catch (error) {
    return fail(400, error.message)
  }

  let order
  try {
    // 1. Pedido pendiente: el pago se referencia a este id (webhook incluido).
    const { data: created, error: orderError } = await admin
      .from('orders')
      .insert({
        user_id: data.userId,
        estado: 'pendiente',
        subtotal: data.totals.subtotal,
        envio: data.totals.envio,
        total: data.totals.total,
      })
      .select('id')
      .single()

    if (orderError || !created) {
      console.error('[pay] No pudimos crear el pedido:', orderError)
      if (orderError?.code === '23503') {
        return fail(
          400,
          'Tu usuario no está registrado en la tienda. Cerrá sesión y volvé a ingresar.',
        )
      }
      return fail(500, 'No pudimos crear el pedido. Intentá de nuevo.')
    }
    order = created

    const { error: itemsError } = await admin.from('order_items').insert(
      data.rows.map((row) => ({
        order_id: order.id,
        product_id: row.productId,
        size: row.size,
        qty: row.qty,
        unit_price: CATALOG[row.productId].price,
      })),
    )
    if (itemsError) {
      console.error('[pay] No pudimos guardar los items:', itemsError)
      await cancelOrder(admin, order.id)
      return fail(500, 'No pudimos guardar los productos del pedido. Intentá de nuevo.')
    }

    // 2. Chequeo de stock antes de tocar la tarjeta.
    try {
      await ensureStockAvailable(admin, data.rows)
    } catch (error) {
      await cancelOrder(admin, order.id)
      if (error instanceof StockError) return fail(409, error.message)
      throw error
    }

    // 3. Cobro con la Orders API (reemplaza a POST /v1/payments).
    const amount = toAmount(data.totals.total)
    const mpPayload = {
      type: 'online',
      processing_mode: 'automatic',
      external_reference: order.id,
      total_amount: amount,
      payer: buildPayer(data.payer),
      transactions: {
        payments: [
          {
            amount,
            payment_method: {
              id: data.paymentMethodId,
              type: data.paymentMethodType,
              token: data.cardToken,
              installments: data.installments,
            },
          },
        ],
      },
    }
    if (data.stateId) mpPayload.config = { location: { state_id: data.stateId } }

    const result = await createMpOrder(mpPayload, randomUUID())
    if (result.error) {
      if (!result.unknownOutcome) await cancelOrder(admin, order.id)
      return fail(result.status, result.error)
    }

    const mpOrder = result.order
    const mpOrderId = String(mpOrder.id)
    const payment = firstMpPayment(mpOrder)
    const paymentId = payment?.id ? String(payment.id) : null
    const status = String(payment?.status || '')
    const statusDetail = String(payment?.status_detail || '')
    // Estado interno: approved | rejected | pending (el webhook cierra pending).
    const state = classifyMpPayment({ orderStatus: mpOrder.status, paymentStatus: status })

    // Las referencias de MP son contabilidad: si fallan, avisamos pero no
    // tiramos abajo una orden ya creada (el webhook las vuelve a completar).
    try {
      await setMpReferences(admin, order.id, { preferenceId: mpOrderId, paymentId })
    } catch (saveError) {
      console.error(`[pay] No pudimos guardar las referencias de MP del pedido ${order.id}:`, saveError)
    }

    // 4. Según el estado de la orden y del pago.
    if (state === 'approved') {
      const confirmation = await confirmPaidOrder(admin, {
        orderId: order.id,
        paymentId,
        // Email del checkout (el de la respuesta de MP puede ser el del
        // comprador de prueba en entorno test)
        payerEmail: data.payer?.email || body.payer?.email,
      })
      if (confirmation.ok) {
        return res.status(200).json({
          state,
          status,
          statusDetail,
          orderId: order.id,
          mpOrderId,
          paymentId,
          total: data.totals.total,
          duplicate: Boolean(confirmation.duplicate),
        })
      }
      if (confirmation.stockError) {
        return fail(
          409,
          `${confirmation.stockError} El pago quedó aprobado: escribinos para coordinar el reembolso.`,
        )
      }
      return fail(500, confirmation.error || 'No pudimos confirmar el pedido.')
    }

    if (state === 'rejected') {
      await cancelOrder(admin, order.id, paymentId)
      return res.status(402).json({
        state,
        status,
        statusDetail,
        orderId: order.id,
        mpOrderId,
        paymentId,
        error: 'El pago fue rechazado. Probá con otra tarjeta o medio de pago.',
      })
    }

    // pending / action_required / in_process: el webhook termina de confirmarlo.
    return res.status(200).json({
      state,
      status,
      statusDetail,
      orderId: order.id,
      mpOrderId,
      paymentId,
      total: data.totals.total,
    })
  } catch (error) {
    if (error instanceof StockError && order) {
      await cancelOrder(admin, order.id).catch(() => {})
      return fail(409, error.message)
    }
    console.error('[pay] Error inesperado:', error)
    return fail(500, 'No pudimos procesar el pago. Intentá de nuevo.')
  }
}
