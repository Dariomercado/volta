/*
 * POST /api/mp/webhook — notificación de Mercado Pago.
 * Acepta notificaciones de la Orders API (type/topic "order", data.id = ORD...)
 * y, por compatibilidad, de la API de Payments (type "payment", data.id = PAY...).
 * Consulta el recurso, actualiza el pedido y confirma stock + mail de forma
 * idempotente: si el pedido ya estaba "pagado", no descuenta stock ni reenvía
 * el mail. Responde 200 a las notificaciones que no nos interesan.
 */
import { createHmac, timingSafeEqual } from 'node:crypto'
import { getAdmin } from '../_lib/supabase-admin.ts'
import {
  cancelOrder,
  classifyMpPayment,
  confirmPaidOrder,
  firstMpPayment,
  setMpReferences,
} from '../_lib/orders.ts'
import type { MpOrderResponse, MpPayment, VercelRequest, VercelResponse } from '../_lib/types.ts'

const MP_ORDERS_URL = 'https://api.mercadopago.com/v1/orders'
const MP_PAYMENTS_URL = 'https://api.mercadopago.com/v1/payments'

/* Consulta a Mercado Pago: recurso encontrado, inexistente o error. */
type MpGetResult =
  | { data: unknown }
  | { notFound: true }
  | { error: string; status: number }

function missingCredentials(): string[] {
  const missing: string[] = []
  if (!process.env.MP_ACCESS_TOKEN) missing.push('MP_ACCESS_TOKEN')
  if (!process.env.SUPABASE_URL) missing.push('SUPABASE_URL')
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) missing.push('SUPABASE_SERVICE_ROLE_KEY')
  return missing
}

function parseBody(req: VercelRequest): Record<string, unknown> | null {
  const raw = req.body
  if (raw == null || raw === '') return {}
  if (typeof raw === 'object') return raw as Record<string, unknown>
  try {
    return JSON.parse(raw as string) as Record<string, unknown>
  } catch {
    return null
  }
}

/* Convierte un valor desconocido del body en un objeto plano. */
function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null
}

/* Consulta un recurso de Mercado Pago. Devuelve { data }, { notFound } o { error }. */
async function mpGet(url: string, label: string): Promise<MpGetResult> {
  let res: Response
  try {
    res = await fetch(url, {
      method: 'GET',
      headers: { authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` },
      signal: AbortSignal.timeout(20000),
    })
  } catch (error) {
    const timedOut = error?.name === 'TimeoutError' || error?.name === 'AbortError'
    return {
      error: timedOut
        ? 'Mercado Pago tardó demasiado en responder.'
        : 'No pudimos comunicarnos con Mercado Pago.',
      status: timedOut ? 504 : 502,
    }
  }

  if (res.status === 404) return { notFound: true }
  const data: unknown = await res.json().catch(() => null)
  if (!res.ok) {
    console.error(`[mp] Error ${res.status} al consultar ${label}:`, data)
    return { error: `Mercado Pago devolvió un error al consultar ${label}.`, status: 502 }
  }
  return { data }
}

/* Orden de la Orders API (GET /v1/orders/{id}). */
function fetchMpOrder(mpOrderId: string): Promise<MpGetResult> {
  return mpGet(`${MP_ORDERS_URL}/${encodeURIComponent(mpOrderId)}`, 'la orden')
}

/* Pago de la API de Payments (GET /v1/payments/{id}), por compatibilidad. */
function fetchPayment(paymentId: string): Promise<MpGetResult> {
  return mpGet(`${MP_PAYMENTS_URL}/${encodeURIComponent(paymentId)}`, 'el pago')
}

/*
 * Valida la firma x-signature de Mercado Pago cuando MP_WEBHOOK_SECRET está
 * configurado (producción). Sin el secreto, se omite (modo prueba local).
 * Manifiesto según docs de MP: "id:{data.id};request-id:{x-request-id};ts:{t};"
 * y, si el body es legible, se agrega "{body};"
 */
function validarFirma(req: VercelRequest, dataId: string): boolean {
  const secret = process.env.MP_WEBHOOK_SECRET
  if (!secret) return true

  const header = String(req.headers['x-signature'] ?? '')
  if (!header) return false

  const parts: Record<string, string> = {}
  header.split(',').forEach((kv) => {
    const [k, v] = kv.split('=')
    if (k && v) parts[k.trim()] = v.trim()
  })
  if (!parts.ts || !parts.v1) return false

  const requestId = String(req.headers['x-request-id'] ?? '')
  let manifest = `id:${dataId};request-id:${requestId};ts:${parts.ts};`
  if (typeof req.body === 'string' && req.body) manifest += `${req.body};`
  if (req.rawBody) manifest += `${req.rawBody};`

  const hmac = createHmac('sha256', secret).update(manifest).digest('hex')
  const a = Buffer.from(hmac)
  const b = Buffer.from(parts.v1)
  return a.length === b.length && timingSafeEqual(a, b)
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const json = (status: number, payload: unknown) => res.status(status).json(payload)

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return json(405, { error: 'Método no permitido: usá POST.' })
  }

  const missing = missingCredentials()
  if (missing.length > 0) {
    console.error('[webhook] Faltan variables de entorno:', missing.join(', '))
    return json(503, {
      error: `El webhook no está configurado: faltan ${missing.join(', ')} en el servidor.`,
    })
  }

  const admin = getAdmin()
  if (!admin) return json(503, { error: 'El webhook no está configurado: falta la conexión con Supabase.' })

  const body = parseBody(req)

  /* data.id del evento (body o query, según cómo llegue la notificación) */
  const notifData = asRecord(body?.data)
  const notifId = String(
    notifData?.id ?? body?.resource_id ?? new URL(req.url || '/', 'http://x').searchParams.get('data.id') ?? '',
  )
  if (!validarFirma(req, notifId)) {
    console.error('[webhook] Firma x-signature inválida: descarto la notificación.')
    return json(401, { error: 'Firma inválida.' })
  }
  if (body === null) return json(400, { error: 'La notificación no es JSON válido.' })

  const query = req.query || {}
  // Mercado Pago manda el tipo como "type" (Orders API) o "topic" (notificaciones IPN).
  const type = String(body.type ?? body.topic ?? query.type ?? query.topic ?? '')
    .trim()
    .toLowerCase()
  if (type && type !== 'order' && type !== 'payment') {
    return json(200, { ok: true, ignored: true, type })
  }

  const resourceData = asRecord(body?.data)
  const resourceId = String(
    resourceData?.id ?? body?.['data.id'] ?? query['data.id'] ?? query.id ?? '',
  ).trim()
  if (!resourceId) {
    return json(400, { error: 'La notificación no incluye el id del pago ni de la orden.' })
  }

  try {
    const isOrder = type === 'order'
    const result = isOrder ? await fetchMpOrder(resourceId) : await fetchPayment(resourceId)
    if ('notFound' in result) {
      return json(200, {
        ok: true,
        ignored: true,
        reason: isOrder ? 'orden inexistente' : 'pago inexistente',
      })
    }
    if ('error' in result) return json(result.status, { error: result.error })

    const mpOrder = isOrder ? (result.data as MpOrderResponse) : null
    const payment = isOrder ? firstMpPayment(mpOrder) : (result.data as MpPayment)

    const externalReference = String(
      (isOrder ? mpOrder?.external_reference : payment?.external_reference) ?? '',
    ).trim()
    if (!externalReference) {
      return json(200, {
        ok: true,
        ignored: true,
        reason: isOrder ? 'orden sin pedido asociado' : 'pago sin pedido asociado',
      })
    }

    const paymentId = payment?.id ? String(payment.id) : null
    const paymentStatus = String(payment?.status || '')
    const statusDetail = String(payment?.status_detail || '')
    const orderStatus = isOrder ? String(mpOrder?.status || '') : ''
    const payerEmail = payment?.payer?.email || mpOrder?.payer?.email
    // Estado interno: approved | rejected | pending.
    const state = classifyMpPayment({ orderStatus, paymentStatus })
    const base = {
      orderId: externalReference,
      paymentId,
      mpOrderId: isOrder ? resourceId : undefined,
      state,
      status: paymentStatus,
      statusDetail,
    }

    if (state === 'approved') {
      const confirmation = await confirmPaidOrder(admin, {
        orderId: externalReference,
        paymentId,
        payerEmail,
      })

      if (confirmation.ok) {
        return json(200, { ok: true, ...base, duplicate: Boolean(confirmation.duplicate) })
      }
      if (confirmation.stockError) {
        // Respondemos 200: reintentar no va a devolver el stock.
        console.error(
          `[webhook] Pedido ${externalReference} sin stock tras el pago ${paymentId}: ${confirmation.stockError}`,
        )
        return json(200, { ok: true, ...base, stockError: confirmation.stockError })
      }
      console.error(`[webhook] No pudimos confirmar el pedido ${externalReference}: ${confirmation.error}`)
      return json(500, { error: confirmation.error || 'No pudimos confirmar el pedido.' })
    }

    if (state === 'rejected') {
      const cancelled = await cancelOrder(admin, externalReference, paymentId)
      return json(200, { ok: true, ...base, cancelled })
    }

    // pending / action_required / in_process: guardamos las referencias y
    // esperamos la próxima notificación (o la consulta manual).
    await setMpReferences(admin, externalReference, {
      preferenceId: isOrder ? resourceId : undefined,
      paymentId,
    })
    return json(200, { ok: true, ...base })
  } catch (error) {
    console.error('[webhook] Error inesperado:', error)
    return json(500, { error: 'No pudimos procesar la notificación. Intentá de nuevo.' })
  }
}
