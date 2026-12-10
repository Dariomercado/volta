import { useMemo, useState, type ChangeEvent } from 'react'
import { useAuth } from '../store/auth'
import { useCart } from '../store/cart'
import { money } from '../config/site'
import MpBrick, { type PayResult } from './MpBrick'

/* Opción de envío del checkout */
interface ShippingOption {
  id: string
  label: string
  note: string
  cost: number
}

/* Estado del formulario de datos y envío */
interface CheckoutForm {
  nombre: string
  email: string
  telefono: string
  direccion: string
  cp: string
  ciudad: string
  provincia: string
}

const SHIPPING: ShippingOption[] = [
  { id: 'domicilio', label: 'Envío a domicilio', note: '3 a 5 días hábiles', cost: 8900 },
  { id: 'retiro', label: 'Retiro en Palermo', note: 'Listo en 24h', cost: 0 },
]

const STEPS = ['Datos', 'Envío', 'Pago']

export default function CheckoutPage() {
  const { user } = useAuth()
  const { rows, subtotal, count, clear } = useCart()
  const [step, setStep] = useState(0)
  const [shipping, setShipping] = useState<string>('domicilio')
  const [paid, setPaid] = useState(false)
  const [payResult, setPayResult] = useState<PayResult | null>(null)
  const [payError, setPayError] = useState('')
  const [form, setForm] = useState<CheckoutForm>({
    nombre: user?.user_metadata?.nombre || user?.name || '',
    email: user?.email || '',
    telefono: '',
    direccion: '',
    cp: '',
    ciudad: '',
    provincia: '',
  })

  /* Setter genérico por campo del formulario */
  const set = (k: keyof CheckoutForm) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  /* Lo único que viaja al backend sobre el pedido (los precios los recalcula él) */
  const payItems = rows.map((r) => ({ id: r.product.id, size: r.size, qty: r.qty }))

  const option = SHIPPING.find((s) => s.id === shipping)
  const shippingCost = count > 0 ? option.cost : 0
  const total = subtotal + shippingCost
  const freeShipping = subtotal >= 250000
  const effectiveShipping = freeShipping ? 0 : shippingCost
  const grandTotal = subtotal + effectiveShipping

  const canPay = useMemo(
    () => Boolean(form.nombre && form.email && (shipping === 'retiro' || (form.direccion && form.cp && form.ciudad))),
    [form, shipping],
  )

  if (!user) {
    return (
      <section className="section auth-page">
        <div className="container auth-card">
          <p className="kicker">Checkout</p>
          <h1 className="display auth-title">Necesitás una cuenta para comprar</h1>
          <p className="auth-sub">
            Creá tu cuenta o ingresá: guardamos tus datos para el envío y el
            seguimiento del pedido.
          </p>
          <div className="auth-actions">
            <a className="hero-cta" href="#/ingresar">Ingresar o registrarme</a>
            <a className="auth-link" href="#catalog">Volver al catálogo</a>
          </div>
        </div>
      </section>
    )
  }

  if (count === 0 && !paid) {
    return (
      <section className="section auth-page">
        <div className="container auth-card">
          <p className="kicker">Checkout</p>
          <h1 className="display auth-title">Tu carrito está vacío</h1>
          <a className="hero-cta" href="#catalog">Ver el catálogo</a>
        </div>
      </section>
    )
  }

  if (paid) {
    const approved = payResult?.state === 'approved'
    return (
      <section className="section auth-page">
        <div className="container auth-card">
          <p className="kicker">{approved ? 'Pago acreditado' : 'Pago en proceso'}</p>
          <h1 className="display auth-title">
            {approved ? '¡Listo! Gracias por la compra' : 'Estamos procesando tu pago'}
          </h1>
          <p className="auth-sub">
            {approved
              ? 'Tu pago fue aprobado por Mercado Pago y te mandamos el detalle por mail.'
              : 'Mercado Pago está procesando el pago; te avisamos por mail cuando se acredite.'}
          </p>
          {payResult && (
            <dl className="account-data">
              <div><dt>Pedido</dt><dd>#{String(payResult.orderId || '').slice(0, 8)}</dd></div>
              {payResult.paymentId && (
                <div><dt>Pago Mercado Pago</dt><dd>{payResult.paymentId}</dd></div>
              )}
              {payResult.total != null && (
                <div><dt>Total</dt><dd>{money(payResult.total)}</dd></div>
              )}
            </dl>
          )}
          <div className="auth-actions">
            <a className="hero-cta" href="#/cuenta">Ver mis pedidos</a>
            <a className="auth-link" href="#catalog">Seguir comprando</a>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="section checkout-page">
      <div className="container">
        <p className="kicker">Checkout</p>
        <h1 className="display checkout-title">Finalizá tu compra</h1>

        <ol className="checkout-steps">
          {STEPS.map((label, i) => (
            <li key={label} className={i === step ? 'is-active' : i < step ? 'is-done' : ''}>
              <span className="checkout-step-num">{i + 1}</span>
              {label}
            </li>
          ))}
        </ol>

        <div className="checkout-layout">
          <div className="checkout-main">
            {step === 0 && (
              <div className="checkout-block">
                <h2 className="product-h2">Tus datos</h2>
                <div className="checkout-fields">
                  <label><span>Nombre y apellido</span><input value={form.nombre} onChange={set('nombre')} required /></label>
                  <label><span>Email</span><input type="email" value={form.email} onChange={set('email')} required /></label>
                  <label><span>Teléfono</span><input value={form.telefono} onChange={set('telefono')} placeholder="11 5555 5555" /></label>
                </div>
                <button className="catalog-add checkout-next" onClick={() => setStep(1)} disabled={!form.nombre || !form.email}>
                  <span className="catalog-add-label">Continuar al envío</span>
                  <span className="cta-beam" aria-hidden="true" />
                </button>
              </div>
            )}

            {step === 1 && (
              <div className="checkout-block">
                <h2 className="product-h2">Envío</h2>
                <div className="checkout-shipping">
                  {SHIPPING.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`checkout-ship-opt${shipping === opt.id ? ' is-selected' : ''}`}
                      onClick={() => setShipping(opt.id)}
                    >
                      <span className="checkout-ship-label">{opt.label}</span>
                      <span className="checkout-ship-note">{opt.note}</span>
                      <span className="checkout-ship-cost">
                        {freeShipping || opt.cost === 0 ? 'Gratis' : money(opt.cost)}
                      </span>
                    </button>
                  ))}
                </div>

                {shipping === 'domicilio' && (
                  <div className="checkout-fields">
                    <label><span>Dirección</span><input value={form.direccion} onChange={set('direccion')} placeholder="Calle y número" /></label>
                    <label><span>Código postal</span><input value={form.cp} onChange={set('cp')} /></label>
                    <label><span>Ciudad</span><input value={form.ciudad} onChange={set('ciudad')} /></label>
                    <label><span>Provincia</span><input value={form.provincia} onChange={set('provincia')} /></label>
                  </div>
                )}

                <button className="catalog-add checkout-next" onClick={() => setStep(2)} disabled={!canPay}>
                  <span className="catalog-add-label">Continuar al pago</span>
                  <span className="cta-beam" aria-hidden="true" />
                </button>
                <button type="button" className="checkout-back" onClick={() => setStep(0)}>← Volver</button>
              </div>
            )}

            {step === 2 && (
              <div className="checkout-block">
                <h2 className="product-h2">Pago</h2>
                <MpBrick
                  amount={grandTotal}
                  items={payItems}
                  userId={user.id}
                  payerEmail={form.email}
                  payerName={form.nombre}
                  shipping={shipping}
                  onPaid={(data) => {
                    const state = data?.state || data?.status
                    if (state === 'approved' || state === 'pending') {
                      setPayResult(data)
                      clear()
                      setPaid(true)
                    } else {
                      setPayError(data?.error || 'El pago no se completó.')
                    }
                  }}
                  onError={(msg) => setPayError(msg || 'No pudimos procesar el pago.')}
                />
                {payError && <p className="auth-error" role="alert">{payError}</p>}
                <button type="button" className="checkout-back" onClick={() => setStep(1)}>← Volver al envío</button>
              </div>
            )}
          </div>

          <aside className="checkout-summary">
            <h2 className="product-h2">Resumen</h2>
            <ul className="checkout-items">
              {rows.map((row) => (
                <li key={`${row.product.id}-${row.size}`}>
                  <img src={row.product.images.main} alt="" aria-hidden="true" />
                  <span className="checkout-item-name">
                    {row.product.name}
                    <small>Talle {row.size.toLocaleString('es-AR')} × {row.qty}</small>
                  </span>
                  <span className="checkout-item-total">{money(row.product.price * row.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="checkout-totals">
              <div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
              <div><dt>Envío</dt><dd>{effectiveShipping === 0 ? 'Gratis' : money(effectiveShipping)}</dd></div>
              <div className="is-total"><dt>Total</dt><dd>{money(grandTotal)}</dd></div>
            </dl>
            {!freeShipping && (
              <p className="checkout-hint">
                Te faltan {money(250000 - subtotal)} para envío gratis.
              </p>
            )}
          </aside>
        </div>
      </div>
    </section>
  )
}
