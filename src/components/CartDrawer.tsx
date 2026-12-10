import { useEffect } from 'react'
import { useCart, type CartRow as CartRowItem } from '../store/cart'
import CartEmpty from './CartEmpty.jsx'

/* Precio corto sin decimales: ARS 189.000 */
const ars = (n: number): string => n.toLocaleString('es-AR', { maximumFractionDigits: 0 })

/* Props de la fila del carrito (compact = variante del drawer, sin precio unitario) */
interface CartRowProps {
  row: CartRowItem
  compact?: boolean
}

function CartRow({ row, compact }: CartRowProps) {
  const { incOne, decOne, removeItem } = useCart()
  return (
    <li className="cart-row">
      <img src={row.product.images.main} alt="" aria-hidden="true" />
      <div className="cart-row-info">
        <p className="cart-row-name">{row.product.name}</p>
        <p className="cart-row-meta">Talle {row.size.toLocaleString('es-AR')} · {row.product.colorway}</p>
        {!compact && <p className="cart-row-price">ARS {ars(row.product.price)}</p>}
      </div>
      <div className="cart-row-qty">
        <button onClick={() => decOne(row.product.id, row.size)} aria-label="Quitar una unidad">−</button>
        <span>{row.qty}</span>
        <button onClick={() => incOne(row.product.id, row.size)} aria-label="Agregar una unidad">+</button>
      </div>
      <button className="cart-row-remove" onClick={() => removeItem(row.product.id, row.size)} aria-label="Quitar del carrito">×</button>
    </li>
  )
}

export default function CartDrawer() {
  const { isOpen, closeCart, rows, subtotal, count } = useCart()

  useEffect(() => {
    if (!isOpen) return
    /* Escape cierra el drawer (evento nativo de window) */
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeCart() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, closeCart])

  return (
    <>
      <div
        className={`cart-backdrop${isOpen ? ' is-open' : ''}`}
        onClick={closeCart}
        aria-hidden="true"
      />
      <aside className={`cart-drawer${isOpen ? ' is-open' : ''}`} aria-hidden={!isOpen} aria-label="Shopping cart">
        <header className="cart-head">
          <p className="cart-head-title display">Carrito ({count})</p>
          <button className="cart-head-close" onClick={closeCart} aria-label="Cerrar carrito">×</button>
        </header>
        {rows.length === 0 ? (
          <CartEmpty />
        ) : (
          <>
            <ul className="cart-rows">
              {rows.map((row) => (
                <CartRow key={`${row.product.id}-${row.size}`} row={row} compact />
              ))}
            </ul>
            <footer className="cart-foot">
              <p className="cart-subtotal">Subtotal <b>ARS {ars(subtotal)}</b></p>
              <p className="cart-note">Envío y taxes al checkout · demo sin pagos</p>
              <a
                className="cart-to-page hero-cta"
                href="#/carrito"
                onClick={closeCart}
              >
                Ir al carrito completo
              </a>
            </footer>
          </>
        )}
      </aside>
    </>
  )
}
