import { PRODUCTS } from '../config/products'
import { useCart, type CartRow as CartRowItem } from '../store/cart'
import CartEmpty from './CartEmpty.jsx'

/* Precio corto sin decimales: ARS 189.000 */
const ars = (n: number): string => n.toLocaleString('es-AR', { maximumFractionDigits: 0 })
const FREE_SHIPPING_AT = 250000

/* Props de la fila del carrito */
interface CartRowProps {
  row: CartRowItem
}

function CartRow({ row }: CartRowProps) {
  const { incOne, decOne, removeItem } = useCart()
  return (
    <li className="cart-row">
      <img src={row.product.images.main} alt="" aria-hidden="true" />
      <div className="cart-row-info">
        <p className="cart-row-name">{row.product.name}</p>
        <p className="cart-row-meta">Talle {row.size.toLocaleString('es-AR')} · {row.product.colorway}</p>
        <p className="cart-row-price">ARS {ars(row.product.price)}</p>
      </div>
      <div className="cart-row-qty">
        <button onClick={() => decOne(row.product.id, row.size)} aria-label="Quitar una unidad">−</button>
        <span>{row.qty}</span>
        <button onClick={() => incOne(row.product.id, row.size)} aria-label="Agregar una unidad">+</button>
      </div>
      <p className="cart-row-total">ARS {ars(row.product.price * row.qty)}</p>
      <button className="cart-row-remove" onClick={() => removeItem(row.product.id, row.size)} aria-label="Quitar del carrito">×</button>
    </li>
  )
}

export default function CartPage() {
  const { rows, subtotal, count, addItem } = useCart()
  const missing = Math.max(0, FREE_SHIPPING_AT - subtotal)
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_AT) * 100))

  return (
    <section className="section cart-page" id="cartpage">
      <div className="container">
        <p className="kicker">Checkout</p>
        <h2 className="display cart-title">Tu carrito{count > 0 ? ` (${count})` : ''}</h2>
        {rows.length === 0 ? (
          <div className="cart-empty-page">
            <CartEmpty note="Tu carrito está vacío." />
          </div>
        ) : (
          <>
            {/* Free-shipping progress, page-only feature */}
            <div className="cart-shipping">
              {missing > 0 ? (
                <p>Te faltan <b>ARS {ars(missing)}</b> para envío gratis</p>
              ) : (
                <p>🎉 Tenés <b>envío gratis</b> — bien ahí.</p>
              )}
              <div className="cart-shipping-bar">
                <span style={{ width: `${progress}%` }} />
              </div>
            </div>

            <ul className="cart-rows cart-rows-page">
              {rows.map((row) => (
                <CartRow key={`${row.product.id}-${row.size}`} row={row} />
              ))}
            </ul>

            <div className="cart-summary">
              <p className="cart-subtotal">Subtotal <b>ARS {ars(subtotal)}</b></p>
              <p className="cart-note">El pago se procesa con Mercado Pago en el paso siguiente.</p>
              <a className="hero-cta cart-checkout" href="#/checkout">Ir al checkout</a>
              <a className="cart-back-link" href="#catalog">← Seguir comprando</a>
            </div>

            {/* Page-only upsell rows */}
            {rows.length > 0 && (
              <section className="cart-reco">
                <p className="kicker">También podría gustarte</p>
                <div className="cart-reco-grid">
                  {PRODUCTS.map((p) => (
                    <button key={p.id} className="cart-reco-card" onClick={() => addItem(p.id, 43)}>
                      <img src={p.images.main} alt="" aria-hidden="true" />
                      <span className="cart-reco-name">{p.name}</span>
                      <span className="cart-reco-price">ARS {ars(p.price)}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </section>
  )
}
