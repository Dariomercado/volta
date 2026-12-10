import { useAuth, type AuthUser } from '../store/auth'
import { useCart } from '../store/cart'
import { money } from '../config/site'
import OrdersList from './OrdersList'

/* Nombre visible: metadata de la sesión, alias local o parte local del email */
const displayName = (user: AuthUser): string =>
  (user.user_metadata as { nombre?: string } | undefined)?.nombre ||
  user.name ||
  user.email.split('@')[0]

export default function AccountPage() {
  const { user, signOut, isLocalMode } = useAuth()
  const { count, subtotal } = useCart()

  if (!user) {
    return (
      <section className="section auth-page">
        <div className="container auth-card">
          <p className="kicker">Mi cuenta</p>
          <h1 className="display auth-title">Necesitás iniciar sesión</h1>
          <p className="auth-sub">Entrá para ver tus pedidos y terminar la compra.</p>
          <a className="hero-cta" href="#/ingresar">Ingresar</a>
        </div>
      </section>
    )
  }

  const name = displayName(user)

  return (
    <section className="section account-page">
      <div className="container">
        <p className="kicker">Mi cuenta</p>
        <h1 className="display account-title">Hola, {name}</h1>

        <div className="account-grid">
          <div className="account-panel">
            <h2 className="product-h2">Datos</h2>
            <dl className="account-data">
              <div><dt>Email</dt><dd>{user.email}</dd></div>
              <div><dt>Nombre</dt><dd>{name}</dd></div>
              <div><dt>Estado</dt><dd>{isLocalMode ? 'Sesión local (demo)' : 'Cuenta verificada'}</dd></div>
            </dl>

            <h2 className="product-h2">Pedidos</h2>
            <OrdersList />

            <div className="account-actions">
              <a className="hero-cta" href="#/checkout">Ir al checkout</a>
              {count > 0 && (
                <p className="account-cart">
                  Tenés {count} {count === 1 ? 'artículo' : 'artículos'} por {money(subtotal)} en el carrito.
                </p>
              )}
              <button type="button" className="account-signout" onClick={signOut}>
                Cerrar sesión
              </button>
            </div>
          </div>

          <aside className="account-panel account-side">
            <h2 className="product-h2">Beneficios de la cuenta</h2>
            <ul className="product-benefits">
              <li>Checkout más rápido: tus datos quedan guardados.</li>
              <li>Historial de pedidos y seguimiento de envío.</li>
              <li>Aviso anticipado de cada drop antes de que salga.</li>
            </ul>
            <a className="auth-link" href="#catalog">Ver el drop actual →</a>
          </aside>
        </div>
      </div>
    </section>
  )
}
