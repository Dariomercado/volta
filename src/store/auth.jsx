import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getSupabase, hasSupabase } from '../lib/supabase.js'

const AuthContext = createContext(null)
const LOCAL_KEY = 'volta-auth-local'

const readLocal = () => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null')
  } catch {
    return null
  }
}

/*
 * Sesión de la tienda.
 * - Con Supabase configurado: auth real (registro, login, logout, sesión persistente).
 * - Sin Supabase: "modo local" para poder recorrer el flujo en la demo.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (hasSupabase ? null : readLocal()))
  const [loading, setLoading] = useState(hasSupabase)

  useEffect(() => {
    let alive = true
    let sub = null

    ;(async () => {
      const supabase = await getSupabase()
      if (!alive) return
      if (!supabase) {
        setLoading(false)
        return
      }
      const { data } = await supabase.auth.getSession()
      if (!alive) return
      setUser(data?.session?.user ?? null)
      setLoading(false)

      const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null)
      })
      sub = listener?.subscription ?? null
    })()

    return () => {
      alive = false
      sub?.unsubscribe?.()
    }
  }, [])

  const api = useMemo(() => {
    const persistLocal = (nextUser) => {
      setUser(nextUser)
      try {
        if (nextUser) localStorage.setItem(LOCAL_KEY, JSON.stringify(nextUser))
        else localStorage.removeItem(LOCAL_KEY)
      } catch {}
    }

    return {
      user,
      loading,
      isLocalMode: !hasSupabase,

      async signUp({ email, password, name }) {
        const supabase = await getSupabase()
        if (!supabase) {
          persistLocal({ id: `local-${Date.now()}`, email, name, local: true })
          return { ok: true, local: true }
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { nombre: name } },
        })
        if (error) return { ok: false, error: error.message }
        return { ok: true, needsConfirm: !data.session }
      },

      async signIn({ email, password }) {
        const supabase = await getSupabase()
        if (!supabase) {
          const saved = readLocal()
          if (saved && saved.email === email) {
            persistLocal(saved)
            return { ok: true, local: true }
          }
          persistLocal({ id: `local-${Date.now()}`, email, name: email.split('@')[0], local: true })
          return { ok: true, local: true }
        }
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) return { ok: false, error: error.message }
        return { ok: true }
      },

      async signOut() {
        const supabase = await getSupabase()
        if (supabase) await supabase.auth.signOut()
        persistLocal(null)
      },
    }
  }, [user, loading])

  return <AuthContext.Provider value={api}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
