import { useEffect, useState } from 'react'
import { useAuth } from '../store/auth.jsx'
import { getSupabase, hasSupabase } from '../lib/supabase.js'
import { money } from '../config/site.js'

/* Traduce el estado interno a una etiqueta legible + color */
const ESTADO = {
  pendiente: { label: 'Pendiente de pago', tone: 'warn' },
  pagado: { label: 'Pagado', tone: 'ok' },
  enviado: { label: 'Enviado', tone: 'info' },
  entregado: { label: 'Entregado', tone: 'ok' },
  cancelado: { label: 'Cancelado', tone: 'bad' },
}

const fmtFecha = (iso) =>
  new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' })

export default function OrdersList() {
  const { user } = useAuth()
  const [orders, setOrders] = useState(null) // null = cargando
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user || !hasSupabase) return
    let alive = true

    ;(async () => {
      const supabase = await getSupabase()
      if (!supabase) return

      const { data: orders, error: errOrders } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })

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
          items: (items || []).filter((it) => it.order_id === o.id),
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
