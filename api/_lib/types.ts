/*
 * Tipos compartidos del backend.
 * - Interfaces mínimas de Vercel (no agregamos @vercel/node).
 * - Tipos del dominio del pedido y de Mercado Pago.
 */

/* Request de Vercel: sólo lo que usan los handlers. */
export interface VercelRequest {
  method?: string
  url?: string
  headers: Record<string, string | string[] | undefined>
  query?: Record<string, string | string[] | undefined>
  body?: unknown
  /* Cuerpo crudo, presente en algunos runtimes (lo usa la firma del webhook). */
  rawBody?: string
}

/* Response de Vercel: status().json() y helpers de headers. */
export interface VercelResponse {
  statusCode: number
  readonly headersSent: boolean
  setHeader(name: string, value: string | number | readonly string[]): unknown
  status(code: number): VercelResponse
  json(payload: unknown): VercelResponse
  end(): void
}

/* Método de envío aceptado. */
export type ShippingMethod = 'domicilio' | 'retiro'

/* Estado interno del pedido según Mercado Pago. */
export type OrderState = 'approved' | 'rejected' | 'pending'

/* Totales calculados siempre en el servidor. */
export interface Totals {
  subtotal: number
  envio: number
  total: number
}

/* Item tal como llega del carrito del cliente. */
export interface CartInputItem {
  id: string
  size: number
  qty: number
}

/* Fila normalizada: producto + talle + cantidad. */
export interface CartRow {
  productId: string
  size: number
  qty: number
}

/* Pagador del checkout (la Orders API toma email e identificación). */
export interface PayerInfo {
  email: string
  [key: string]: unknown
}

/* Pago de la Orders API (transactions.payments[n]). */
export interface MpPayment {
  id?: string | number
  status?: string
  status_detail?: string
  paid_amount?: number | string
  external_reference?: string | null
  payer?: { email?: string }
}

/* Orden de Mercado Pago (Orders API, id ORD...). */
export interface MpOrderResponse {
  id?: string
  status?: string
  external_reference?: string | null
  transactions?: { payments?: MpPayment[] }
  payer?: { email?: string }
}

/* Fila de public.orders. */
export interface OrderRow {
  id: string
  user_id?: string
  estado: string
  subtotal: number
  envio: number
  total: number
  mp_preference_id?: string | null
  mp_payment_id?: string | null
  created_at?: string
  updated_at?: string
}

/* Fila de public.order_items. */
export interface OrderItemRow {
  id?: string
  order_id?: string
  product_id: string
  size: number | string
  qty: number
  unit_price: number
}

/*
 * Resultado de confirmPaidOrder:
 * - ok: la confirmación (o el duplicado idempotente) salió bien;
 * - duplicate: el pedido ya estaba pagado;
 * - stockError: se pagó pero no había stock (pedido cancelado);
 * - error: no se pudo confirmar el pedido.
 */
export interface ConfirmPaidOrderResult {
  ok: boolean
  duplicate?: boolean
  stockError?: string
  error?: string
  order?: OrderRow
}
