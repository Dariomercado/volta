import { useEffect, useRef, useState } from 'react'

const MP_SDK = 'https://sdk.mercadopago.com/js/v2'
const PUBLIC_KEY = import.meta.env.VITE_MP_PUBLIC_KEY
const CONTAINER_ID = 'mp-card-brick'

/* Carga el SDK de Mercado Pago una sola vez */
let sdkPromise = null
function loadSdk() {
  if (window.MercadoPago) return Promise.resolve(window.MercadoPago)
  if (sdkPromise) return sdkPromise
  sdkPromise = new Promise((resolve, reject) => {
    const el = document.createElement('script')
    el.src = MP_SDK
    el.async = true
    el.onload = () => resolve(window.MercadoPago)
    el.onerror = () => reject(new Error('No pudimos cargar el SDK de Mercado Pago.'))
    document.head.appendChild(el)
  })
  return sdkPromise
}

/**
 * Payment Brick de Mercado Pago (Checkout API con Orders API).
 * - Se crea UNA sola vez por (amount, userId): los callbacks viven en refs para
 *   no re-disparar el efecto en cada render (eso duplicaba el formulario).
 * - onSubmit resuelve o rechaza: el brick necesita esa promesa para salir del
 *   estado "procesando" y mostrar éxito o error.
 */
export default function MpBrick({ amount, payerEmail, payerName, userId, items, shipping, onPaid, onError }) {
  const [phase, setPhase] = useState(PUBLIC_KEY ? 'loading' : 'missing')
  const [message, setMessage] = useState('')

  /* Refs: valores siempre frescos sin re-ejecutar el efecto de creación */
  const ctx = useRef({})
  ctx.current = { items, shipping, payerEmail, payerName, onPaid, onError }
  const doneRef = useRef(false)

  useEffect(() => {
    if (!PUBLIC_KEY || !userId) return undefined
    let alive = true
    doneRef.current = false

    const container = document.getElementById(CONTAINER_ID)
    if (!container) return undefined
    /* Limpia cualquier brick previo (incluido el doble montaje de StrictMode) */
    container.innerHTML = ''

    loadSdk()
      .then(async (MercadoPago) => {
        if (!alive) return
        const mp = new MercadoPago(PUBLIC_KEY, { locale: 'es-AR' })
        await mp.bricks().create('payment', CONTAINER_ID, {
          initialization: {
            amount,
            payer: { email: payerEmail || undefined },
          },
          customization: {
            paymentMethods: {
              /* El brick exige declarar los tipos; sin esto responde
                 400 "No payment type was selected". */
              creditCard: 'all',
              debitCard: 'all',
              maxInstallments: 6,
            },
          },
          callbacks: {
            onReady: () => { if (alive) setPhase('ready') },
            onError: (err) => {
              if (!alive) return
              setPhase('error')
              setMessage(err?.message || 'Error en el formulario de pago.')
            },
            onSubmit: async ({ formData }) => {
              if (doneRef.current) return undefined
              const { items: cartItems, shipping: ship, payerEmail: email, payerName: name } = ctx.current
              setPhase('sending')
              setMessage('')
              try {
                const res = await fetch('/api/mp/pay', {
                  method: 'POST',
                  headers: { 'content-type': 'application/json' },
                  body: JSON.stringify({
                    items: cartItems,
                    userId,
                    shipping: ship,
                    cardToken: formData.token,
                    paymentMethodId: formData.payment_method_id,
                    paymentMethodType: formData.payment_method_type,
                    installments: Number(formData.installments || 1),
                    payer: {
                      email: formData.payer?.email || email,
                      nombre: name,
                    },
                  }),
                })
                const data = await res.json().catch(() => ({}))
                if (!res.ok) {
                  const msg = data.error || 'No pudimos procesar el pago.'
                  if (alive) { setPhase('error'); setMessage(msg) }
                  ctx.current.onError?.(msg)
                  /* Rechazar: el brick vuelve del estado "procesando" y muestra el error */
                  throw new Error(msg)
                }
                doneRef.current = true
                if (alive) setPhase('done')
                ctx.current.onPaid?.(data)
                return data
              } catch (err) {
                const msg = err?.message || 'No pudimos conectar con el servidor de pagos.'
                if (alive && !message) { setPhase('error'); setMessage(msg) }
                throw err
              }
            },
          },
        })
      })
      .catch((err) => {
        if (!alive) return
        setPhase('error')
        setMessage(err.message)
      })

    return () => {
      alive = false
      const el = document.getElementById(CONTAINER_ID)
      if (el) el.innerHTML = ''
    }
  }, [amount, userId, payerEmail])

  if (phase === 'missing') {
    return (
      <p className="checkout-mp-note">
        Falta <code>VITE_MP_PUBLIC_KEY</code> en el entorno: el formulario de tarjeta
        se activa cuando cargues la public key de prueba de Mercado Pago.
      </p>
    )
  }

  return (
    <div className="mp-brick-wrap">
      <div id={CONTAINER_ID} />
      {phase === 'loading' && <p className="checkout-mp-note">Cargando medios de pago…</p>}
      {phase === 'sending' && <p className="checkout-mp-note">Procesando el pago…</p>}
      {message && <p className="auth-error" role="alert">{message}</p>}
    </div>
  )
}
