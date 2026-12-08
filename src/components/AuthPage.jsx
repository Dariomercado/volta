import { useState } from 'react'
import { useAuth } from '../store/auth.jsx'

export default function AuthPage() {
  const { signIn, signUp, user, isLocalMode } = useAuth()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  if (user) {
    return (
      <section className="section auth-page">
        <div className="container auth-card">
          <p className="kicker">Tu cuenta</p>
          <h1 className="display auth-title">Ya estás adentro</h1>
          <p className="auth-sub">Sesión iniciada como <b>{user.email}</b>.</p>
          <div className="auth-actions">
            <a className="hero-cta" href="#/cuenta">Ir a mi cuenta</a>
            <a className="auth-link" href="#catalog">Seguir comprando</a>
          </div>
        </div>
      </section>
    )
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setNotice('')
    setBusy(true)
    const action = mode === 'login' ? signIn : signUp
    const payload =
      mode === 'login'
        ? { email: form.email, password: form.password }
        : { email: form.email, password: form.password, name: form.name }

    const res = await action(payload)
    setBusy(false)

    if (!res.ok) {
      setError(
        res.error?.toLowerCase().includes('invalid')
          ? 'Email o contraseña incorrectos.'
          : res.error || 'No pudimos completar la operación.',
      )
      return
    }
    if (res.needsConfirm) {
      setNotice('Te mandamos un mail para confirmar la cuenta. Revisá tu bandeja.')
      return
    }
    window.location.hash = '#/cuenta'
  }

  return (
    <section className="section auth-page">
      <div className="container auth-card">
        <p className="kicker">{mode === 'login' ? 'Ingresar' : 'Crear cuenta'}</p>
        <h1 className="display auth-title">
          {mode === 'login' ? 'Tu cuenta VOLTA' : 'Sumate al drop'}
        </h1>
        <p className="auth-sub">
          {mode === 'login'
            ? 'Entrá para finalizar la compra y ver tus pedidos.'
            : 'Creá tu cuenta para comprar, seguir tus pedidos y recibir avisos de nuevos drops.'}
        </p>

        {isLocalMode && (
          <p className="auth-note">
            Modo demo: Supabase no está configurado, así que la sesión se guarda
            localmente y no se envía ningún mail.
          </p>
        )}

        <form className="auth-form" onSubmit={submit}>
          {mode === 'register' && (
            <label>
              <span>Nombre</span>
              <input value={form.name} onChange={set('name')} required autoComplete="name" />
            </label>
          )}
          <label>
            <span>Email</span>
            <input
              type="email"
              value={form.email}
              onChange={set('email')}
              required
              autoComplete="email"
              placeholder="vos@email.com"
            />
          </label>
          <label>
            <span>Contraseña</span>
            <input
              type="password"
              value={form.password}
              onChange={set('password')}
              required
              minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder="Mínimo 6 caracteres"
            />
          </label>

          {error && <p className="auth-error" role="alert">{error}</p>}
          {notice && <p className="auth-notice" role="status">{notice}</p>}

          <button className="catalog-add auth-submit" type="submit" disabled={busy}>
            <span className="catalog-add-label">
              {busy ? 'Un segundo…' : mode === 'login' ? 'Ingresar' : 'Crear cuenta'}
            </span>
            <span className="cta-beam" aria-hidden="true" />
          </button>
        </form>

        <p className="auth-switch">
          {mode === 'login' ? '¿No tenés cuenta?' : '¿Ya tenés cuenta?'}{' '}
          <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); setNotice('') }}>
            {mode === 'login' ? 'Creá una' : 'Ingresá'}
          </button>
        </p>
      </div>
    </section>
  )
}
