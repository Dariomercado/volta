import { useEffect, useState } from 'react'
import { useAuth } from '../store/auth'
import { getSupabase, hasSupabase } from '../lib/supabase'
import { money } from '../config/site'

/* Fila de la tabla `orders` en Supabase (llega de red: select *) */
interface OrderRow {
  id: string
  estado: string
  subtotal: number
  envio: number
  total: number
  mp_preference_id: string | null
  mp_payment_id: string | null
  created_at: string
  updated_at?: string
}

/* Fila de la tabla `order_items` */
interface OrderItem {
  order_id: string
  product_id: string
  size: number
  qty: number
  unit_price: number
}

/* Pedido con su detalle ya resuelto del lado del cliente */
interface Order extends OrderRow {
  items: OrderItem[]
}

/* Traduce el estado interno a una etiqueta legible + color */
const ESTADO: Record<string, { label: string; tone: string }> = {
  pendiente: { label: 'Pendiente de pago', tone: 'warn' },
  pagado: { label: 'Pagado', tone: 'ok' },
  enviado: { label: 'Enviado', tone: 'info' },
  entregado: { label: 'Entregado', tone: 'ok' },
  cancelado: { label: 'Cancelado', tone: 'bad' },
}

const fmtFecha = (iso: string): string =>
  new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' })

export default function OrdersList() {
  const { user } = useAuth()
  const [orders, setOrders] = useState<Order[] | null>(null) // null = cargando
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user || !hasSupabase) return
    let alive = true

    ;(async () => {
      const supabase = await getSupabase()
      if (!supabase) return

      const { data: rows, error: errOrders } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })

      const orders = rows as OrderRow[]

      if (!alive) return
      if (errOrders) {
        setError('No pudimos leer tus pedidos.')
        setOrders([])
        return
      }
      if (!orders.length) {
        setOrders([])
        return
      }

      const { data: items, error: errItems } = await supabase
        .from('order_items')
        .select('order_id, product_id, size, qty, unit_price')
        .in('order_id', orders.map((o) => o.id))

      if (!alive) return
      if (errItems) setError('No pudimos leer el detalle de tus pedidos.')
      setOrders(
        orders.map((o) => ({
          ...o,
          items: ((items || []) as OrderItem[]).filter((it) => it.order_id === o.id),
        })),
      )
    })()

    return () => { alive = false }
  }, [user])

  if (!hasSupabase) return null
  if (error) return <p className="account-empty">{error}</p>
  if (orders === null) return <p className="account-empty">Cargando pedidos…</p>
  if (!orders.length) {
    return (
      <p className="account-empty">
        Todavía no tenés pedidos. Cuando cierres tu primera compra va a aparecer
        acá con su estado de envío.
      </p>
    )
  }

  return (
    <ul className="orders-list">
      {orders.map((order) => {
        const badge = ESTADO[order.estado] || { label: order.estado, tone: 'info' }
        return (
          <li className="order-card" key={order.id}>
            <header className="order-head">
              <div>
                <p className="order-id">Pedido #{String(order.id).slice(0, 8)}</p>
                <p className="order-date">{fmtFecha(order.created_at)}</p>
              </div>
              <span className={`order-badge is-${badge.tone}`}>{badge.label}</span>
            </header>
            <ul className="order-items">
              {order.items.map((it) => (
                <li key={`${it.product_id}-${it.size}`}>
                  <span>
                    {it.product_id === 'dunk-aqua' && 'VOLTA Dunk Low · Aqua / Varsity Gold'}
                    {it.product_id === 'dunk-onyx' && 'VOLTA Dunk Low · Onyx Black'}
                    {it.product_id === 'court-sand' && 'VOLTA Court Vision · Sand / Gum'}
                    <small> · Talle {it.size.toLocaleString('es-AR')} × {it.qty}</small>
                  </span>
                  <span>{money(it.unit_price * it.qty)}</span>
                </li>
              ))}
            </ul>
            <footer className="order-foot">
              <span>Envío: {order.envio === 0 ? 'Gratis' : money(order.envio)}</span>
              <b>Total {money(order.total)}</b>
            </footer>
          </li>
        )
      })}
    </ul>
  )
}
