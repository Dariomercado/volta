/*
 * Catálogo server-side: única fuente de verdad de precios y envío.
 * NUNCA se confía en los precios que manda el cliente: acá se recalculan
 * subtotal, envío y total antes de cobrar.
 */
import type { CartRow, ShippingMethod, Totals } from './types.ts'

interface CatalogProduct {
  name: string
  price: number
}

export const CATALOG: Record<string, CatalogProduct> = {
  'dunk-aqua': { name: 'VOLTA Dunk Low', price: 189000 },
  'dunk-onyx': { name: 'VOLTA Dunk Low', price: 172000 },
  'court-sand': { name: 'VOLTA Court Vision', price: 154000 },
}

export const FREE_SHIPPING_FROM = 250000
export const SHIPPING_COSTS: Record<ShippingMethod, number> = { domicilio: 8900, retiro: 0 }

const MIN_SIZE = 39
const MAX_SIZE = 45
const MAX_ROWS = 50

const round2 = (n: number): number => Math.round(n * 100) / 100

export function isShippingMethod(method: unknown): method is ShippingMethod {
  return method === 'domicilio' || method === 'retiro'
}

/* Costo de envío según método y subtotal (gratis a partir del mínimo). */
export function shippingCost(method: unknown, subtotal: number): number {
  if (!isShippingMethod(method)) {
    throw new Error('Elegí un método de envío válido: domicilio o retiro.')
  }
  if (method === 'retiro') return 0
  return subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_COSTS.domicilio
}

/* Totales calculados siempre en el servidor a partir del catálogo. */
export function computeTotals(rows: CartRow[], method: ShippingMethod): Totals {
  const subtotal = rows.reduce(
    (sum, row) => sum + CATALOG[row.productId].price * row.qty,
    0,
  )
  const envio = shippingCost(method, subtotal)
  return { subtotal, envio, total: subtotal + envio }
}

export function formatSize(size: number | string): string {
  return String(size).replace('.', ',')
}

export function formatMoney(amount: number | string): string {
  return `ARS ${Number(amount).toLocaleString('es-AR', { maximumFractionDigits: 0 })}`
}

/* Convierte un valor desconocido del body en un objeto plano. */
const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : null

/*
 * Valida y normaliza los items del carrito.
 * - Producto existente y talle válido (39 a 45, con medios talles).
 * - Cantidad entera positiva.
 * - Si el body declara un precio por unidad distinto al del catálogo, se rechaza.
 * - Filas repetidas del mismo producto+talle se fusionan para no competir por stock.
 * Devuelve { rows: [{ productId, size, qty }], subtotal }.
 */
export function normalizeItems(items: unknown): { rows: CartRow[]; subtotal: number } {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('El carrito está vacío: no hay productos para cobrar.')
  }
  if (items.length > MAX_ROWS) {
    throw new Error('El carrito tiene demasiados productos.')
  }

  const merged = new Map<string, CartRow>()

  for (const raw of items as unknown[]) {
    if (!raw || typeof raw !== 'object') {
      throw new Error('Hay un producto inválido en el carrito.')
    }

    const input = raw as Record<string, unknown>
    // El carrito puede mandar la fila plana ({ id, size, qty }) o con el
    // producto anidado ({ product: { id, size, qty } }).
    const nested = asRecord(input.product)
    const read = (key: string): unknown => input[key] ?? nested?.[key]

    const productId = String(read('id') ?? input.productId ?? input.product_id ?? '').trim()
    const product = CATALOG[productId]
    if (!product) {
      throw new Error(`El producto "${productId || 'desconocido'}" no existe en el catálogo.`)
    }

    const size = Number(read('size'))
    if (
      !Number.isFinite(size) ||
      size < MIN_SIZE ||
      size > MAX_SIZE ||
      !Number.isInteger(size * 2)
    ) {
      throw new Error(`El talle de ${product.name} no es válido.`)
    }

    const qty = Number(read('qty'))
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
      throw new Error(`La cantidad de ${product.name} talle ${formatSize(size)} no es válida.`)
    }

    const declaredPrice = read('price') ?? read('unit_price')
    if (declaredPrice != null && Number(declaredPrice) !== product.price) {
      throw new Error(
        `El precio de ${product.name} no coincide con el del catálogo. Actualizá el carrito.`,
      )
    }

    const key = `${productId}|${size}`
    const current = merged.get(key)
    if (current) current.qty += qty
    else merged.set(key, { productId, size: round2(size), qty })
  }

  const rows = Array.from(merged.values())
  const subtotal = rows.reduce((sum, row) => sum + CATALOG[row.productId].price * row.qty, 0)
  return { rows, subtotal }
}

/*
 * Si el body envía subtotal/envio/total (planos o dentro de totals), deben
 * coincidir con los del servidor. Es una defensa extra ante clientes viejos.
 */
export function assertDeclaredTotals(body: unknown, totals: Totals): void {
  const input = body as Record<string, unknown> | null
  const declared =
    input && typeof input.totals === 'object' && input.totals !== null
      ? (input.totals as Record<string, unknown>)
      : input
  for (const key of ['subtotal', 'envio', 'total'] as const) {
    const value = declared?.[key]
    if (value == null) continue
    if (Number(value) !== totals[key]) {
      throw new Error(`El ${key} enviado no coincide con el total calculado en el servidor.`)
    }
  }
}
