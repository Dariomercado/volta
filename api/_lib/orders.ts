/*
 * Operaciones de pedido compartidas por api/mp/pay.ts y api/mp/webhook.ts:
 * - mapeo de estados de Mercado Pago (Orders API y Payments API) al estado interno.
 * - descuento de stock con update condicionado (qty >= cantidad) y verificación.
 * - transición idempotente a "pagado" (solo desde "pendiente").
 * - cancelación y mail de confirmación.
 */
import { sendOrderConfirmation } from './brevo.ts'
import { CATALOG, formatSize } from './catalog.ts'
import type { AdminClient } from './supabase-admin.ts'
import type {
  CartRow,
  ConfirmPaidOrderResult,
  MpOrderResponse,
  MpPayment,
  OrderItemRow,
  OrderRow,
  OrderState,
} from './types.ts'

const STOCK_RETRIES = 4

/*
 * Estados de Mercado Pago. La Orders API (/v1/orders) marca los pagos como
 * "processed" donde la API de Payments (/v1/payments) usaba "approved";
 * "rejected", "pending" e "in_process" se comparten.
 */
const PAYMENT_APPROVED = new Set<string>(['approved', 'processed'])
const PAYMENT_REJECTED = new Set<string>(['rejected', 'failed', 'cancelled', 'canceled'])
const ORDER_FAILED = new Set<string>(['failed', 'canceled'])

export class StockError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'StockError'
  }
}

/*
 * Traduce la respuesta de Mercado Pago al estado interno del pedido:
 * 'approved' | 'rejected' | 'pending'.
 * - approved: la orden quedó "processed" y el pago también.
 * - rejected: la orden falló/se canceló o el pago salió rechazado.
 * - pending: todo lo demás (action_required, created, processing, in_process,
 *   pending); el webhook termina de resolverlo.
 * Acepta una orden de la Orders API ({ orderStatus, paymentStatus }) o un pago
 * suelto de la API de Payments ({ paymentStatus }).
 */
export function classifyMpPayment({
  orderStatus,
  paymentStatus,
}: { orderStatus?: string; paymentStatus?: string } = {}): OrderState {
  const order = String(orderStatus ?? '').toLowerCase()
  const payment = String(paymentStatus ?? '').toLowerCase()
  if (PAYMENT_APPROVED.has(payment) && (!order || order === 'processed')) return 'approved'
  if (ORDER_FAILED.has(order) || PAYMENT_REJECTED.has(payment)) return 'rejected'
  return 'pending'
}

/* Primer pago de una orden de la Orders API (transactions.payments[0]). */
export function firstMpPayment(mpOrder: MpOrderResponse | null | undefined): MpPayment | null {
  const payments = mpOrder?.transactions?.payments
  return Array.isArray(payments) && payments.length > 0 ? payments[0] : null
}

const label = (row: CartRow): string => {
  const name = CATALOG[row.productId]?.name || row.productId
  return `${name} talle ${formatSize(row.size)}`
}

async function readStock(admin: AdminClient, row: CartRow): Promise<{ qty: number } | null> {
  const { data, error } = await admin
    .from('stock')
    .select('qty')
    .eq('product_id', row.productId)
    .eq('size', row.size)
    .maybeSingle()
  if (error) throw new Error(`No pudimos leer el stock: ${error.message}`)
  return data as { qty: number } | null
}

/* Verifica stock antes de cobrar (lectura, sin descontar). */
export async function ensureStockAvailable(admin: AdminClient, rows: CartRow[]): Promise<void> {
  for (const row of rows) {
    const current = await readStock(admin, row)
    if (!current) throw new StockError(`No hay stock cargado para ${label(row)}.`)
    if (current.qty < row.qty) {
      throw new StockError(
        `Sin stock suficiente para ${label(row)}: quedan ${current.qty} y pediste ${row.qty}.`,
      )
    }
  }
}

/*
 * Descuenta una fila con compare-and-swap: actualiza solo si la cantidad sigue
 * siendo la leída y es >= a la pedida. Si otra compra cambió el stock, reintenta.
 */
async function decrementRow(admin: AdminClient, row: CartRow): Promise<void> {
  for (let attempt = 0; attempt < STOCK_RETRIES; attempt += 1) {
    const current = await readStock(admin, row)
    if (!current) throw new StockError(`No hay stock cargado para ${label(row)}.`)
    if (current.qty < row.qty) {
      throw new StockError(
        `Sin stock suficiente para ${label(row)}: quedan ${current.qty} y pediste ${row.qty}.`,
      )
    }

    const { data, error } = await admin
      .from('stock')
      .update({ qty: current.qty - row.qty })
      .eq('product_id', row.productId)
      .eq('size', row.size)
      .eq('qty', current.qty)
      .gte('qty', row.qty)
      .select('product_id')

    if (error) throw new Error(`No pudimos descontar stock: ${error.message}`)
    if (Array.isArray(data) && data.length === 1) return
    // Otra operación tocó la fila: reintentamos con la cantidad nueva.
  }

  throw new StockError(`No pudimos descontar stock de ${label(row)}. Intentá de nuevo.`)
}

/* Revierte filas ya descontadas si una compra falla a mitad de camino. */
export async function restoreStock(admin: AdminClient, rows: CartRow[]): Promise<void> {
  for (const row of rows) {
    for (let attempt = 0; attempt < STOCK_RETRIES; attempt += 1) {
      const current = await readStock(admin, row)
      if (!current) break
      const { data, error } = await admin
        .from('stock')
        .update({ qty: current.qty + row.qty })
        .eq('product_id', row.productId)
        .eq('size', row.size)
        .eq('qty', current.qty)
        .select('product_id')
      if (error) {
        console.error(`[stock] No pudimos restaurar ${label(row)}: ${error.message}`)
        break
      }
      if (Array.isArray(data) && data.length === 1) break
    }
  }
}

/* Descuenta todas las filas; si una falla, restaura las anteriores y propaga. */
export async function decrementStock(admin: AdminClient, rows: CartRow[]): Promise<void> {
  const applied: CartRow[] = []
  try {
    for (const row of rows) {
      await decrementRow(admin, row)
      applied.push(row)
    }
  } catch (error) {
    await restoreStock(admin, applied)
    throw error
  }
}

/* Pasa el pedido a "pagado" solo si sigue pendiente (gate de idempotencia). */
export async function markOrderPaid(
  admin: AdminClient,
  orderId: string,
  paymentId?: string | null,
): Promise<boolean> {
  const patch: Record<string, unknown> = { estado: 'pagado', updated_at: new Date().toISOString() }
  if (paymentId) patch.mp_payment_id = String(paymentId)
  const { data, error } = await admin
    .from('orders')
    .update(patch)
    .eq('id', orderId)
    .eq('estado', 'pendiente')
    .select('id')
  if (error) throw new Error(`No pudimos actualizar el pedido: ${error.message}`)
  return Array.isArray(data) && data.length === 1
}

export async function cancelOrder(
  admin: AdminClient,
  orderId: string,
  paymentId?: string | null,
): Promise<boolean> {
  const patch: Record<string, unknown> = { estado: 'cancelado', updated_at: new Date().toISOString() }
  if (paymentId) patch.mp_payment_id = paymentId
  const { data, error } = await admin
    .from('orders')
    .update(patch)
    .eq('id', orderId)
    .eq('estado', 'pendiente')
    .select('id')
  if (error) throw new Error(`No pudimos cancelar el pedido: ${error.message}`)
  return Array.isArray(data) && data.length === 1
}

/* Cancela un pedido que ya estaba "pagado" (pago aprobado pero sin stock). */
async function cancelPaidOrder(
  admin: AdminClient,
  orderId: string,
  paymentId?: string | null,
): Promise<void> {
  const patch: Record<string, unknown> = { estado: 'cancelado', updated_at: new Date().toISOString() }
  if (paymentId) patch.mp_payment_id = paymentId
  const { error } = await admin
    .from('orders')
    .update(patch)
    .eq('id', orderId)
    .eq('estado', 'pagado')
  if (error) throw new Error(`No pudimos cancelar el pedido: ${error.message}`)
}

/*
 * Guarda las referencias de Mercado Pago en el pedido: el id de la orden
 * (ORD..., en mp_preference_id) y el del pago (PAY..., en mp_payment_id).
 * Una sola implementación para que pay y webhook no diverjan.
 */
export async function setMpReferences(
  admin: AdminClient,
  orderId: string,
  { preferenceId, paymentId }: { preferenceId?: string | null; paymentId?: string | null } = {},
): Promise<boolean> {
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (preferenceId) patch.mp_preference_id = String(preferenceId)
  if (paymentId) patch.mp_payment_id = String(paymentId)
  if (!patch.mp_preference_id && !patch.mp_payment_id) return false

  const { error } = await admin.from('orders').update(patch).eq('id', orderId)
  if (error) throw new Error(`No pudimos guardar los datos del pago: ${error.message}`)
  return true
}

async function fetchOrder(admin: AdminClient, orderId: string): Promise<OrderRow | null> {
  const { data, error } = await admin.from('orders').select('*').eq('id', orderId).maybeSingle()
  if (error) throw new Error(`No pudimos leer el pedido: ${error.message}`)
  return data as OrderRow | null
}

/* Vuelve un pedido a "pendiente" si falló algo después de marcarlo "pagado". */
async function reopenOrder(admin: AdminClient, orderId: string): Promise<void> {
  const { error } = await admin
    .from('orders')
    .update({ estado: 'pendiente', updated_at: new Date().toISOString() })
    .eq('id', orderId)
    .eq('estado', 'pagado')
  if (error) throw new Error(`No pudimos reabrir el pedido: ${error.message}`)
}

export async function fetchOrderItems(
  admin: AdminClient,
  orderId: string,
): Promise<OrderItemRow[]> {
  const { data, error } = await admin
    .from('order_items')
    .select('*')
    .eq('order_id', orderId)
  if (error) throw new Error(`No pudimos leer los items del pedido: ${error.message}`)
  return (data as OrderItemRow[] | null) || []
}

/*
 * Confirma un pago aprobado:
 * 1. gate idempotente: solo la primera confirmación pasa el pedido a "pagado";
 * 2. descuenta stock y, si no alcanza, pasa el pedido a "cancelado";
 * 3. manda el mail de confirmación (best-effort).
 */
export async function confirmPaidOrder(
  admin: AdminClient,
  {
    orderId,
    paymentId,
    payerEmail,
  }: { orderId: string; paymentId?: string | null; payerEmail?: string },
): Promise<ConfirmPaidOrderResult> {
  const order = await fetchOrder(admin, orderId)
  if (!order) return { ok: false, error: 'El pedido no existe.' }
  if (order.estado === 'pagado') return { ok: true, duplicate: true, order }

  const paid = await markOrderPaid(admin, orderId, paymentId)
  if (!paid) {
    const latest = await fetchOrder(admin, orderId)
    if (latest?.estado === 'pagado') return { ok: true, duplicate: true, order: latest }
    return {
      ok: false,
      error: `El pedido está en estado "${latest?.estado || 'desconocido'}" y no se puede confirmar.`,
    }
  }

  let dbItems: OrderItemRow[] = []
  try {
    dbItems = await fetchOrderItems(admin, orderId)
    const rows: CartRow[] = dbItems.map((item) => ({
      productId: item.product_id,
      size: Number(item.size),
      qty: item.qty,
    }))
    await decrementStock(admin, rows)
  } catch (error) {
    if (error instanceof StockError) {
      const reason = error.message
      console.error(`[stock] Pago ${paymentId} sin stock para el pedido ${orderId}: ${reason}`)
      await cancelPaidOrder(admin, orderId, paymentId).catch((cancelError) => {
        console.error(`[stock] No pudimos cancelar el pedido ${orderId}:`, cancelError)
      })
      return { ok: false, stockError: reason, order: { ...order, estado: 'cancelado' } }
    }
    // Error de infraestructura: el pedido vuelve a "pendiente" para que
    // el webhook pueda reintentar sin descontar stock dos veces.
    await reopenOrder(admin, orderId).catch((reopenError) => {
      console.error(`[stock] No pudimos reabrir el pedido ${orderId}:`, reopenError)
    })
    throw error
  }

  if (payerEmail) {
    const result = await sendOrderConfirmation({ to: payerEmail, order, items: dbItems || [] })
    if (!result.ok && !result.skipped) {
      console.error(`[mail] Pedido ${orderId} confirmado pero el mail falló.`)
    }
  }

  return { ok: true, duplicate: false, order: { ...order, estado: 'pagado' } }
}
