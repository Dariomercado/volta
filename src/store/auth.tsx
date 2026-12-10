import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { User as SupabaseUser } from '@supabase/supabase-js'
import { getSupabase, hasSupabase } from '../lib/supabase'

/* Usuario simulado cuando no hay Supabase (modo local) */
export interface LocalUser {
  id: string
  email: string
  name?: string
  local: true
  user_metadata?: { nombre?: string }
}

/* Usuario de la tienda: el de Supabase o el de modo local */
export type AuthUser = (SupabaseUser & { name?: string }) | LocalUser

/* Credenciales que mandan los formularios */
export interface SignUpCredentials {
  email: string
  password: string
  name?: string
}

export interface SignInCredentials {
  email: string
  password: string
}

/* Resultado de auth: mismo shape para éxito y error */
export interface AuthResult {
  ok: boolean
  error?: string
  local?: boolean
  needsConfirm?: boolean
}

/* API que expone el contexto de sesión */
export interface AuthApi {
  user: AuthUser | null
  loading: boolean
  isLocalMode: boolean
  signUp: (credentials: SignUpCredentials) => Promise<AuthResult>
  signIn: (credentials: SignInCredentials) => Promise<AuthResult>
  signOut: () => Promise<void>
}

interface AuthProviderProps {
  children: ReactNode
}

const AuthContext = createContext<AuthApi | null>(null)
const LOCAL_KEY = 'volta-auth-local'

const readLocal = (): AuthUser | null => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null') as AuthUser | null
  } catch {
    return null
  }
}

/*
 * Sesión de la tienda.
 * - Con Supabase configurado: auth real (registro, login, logout, sesión persistente).
 * - Sin Supabase: "modo local" para poder recorrer el flujo en la demo.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(() => (hasSupabase ? null : readLocal()))
  const [loading, setLoading] = useState(hasSupabase)

  useEffect(() => {
    let alive = true
    let sub: { unsubscribe: () => void } | null = null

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

  const api = useMemo<AuthApi>(() => {
    const persistLocal = (nextUser: AuthUser | null) => {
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

export function useAuth(): AuthApi {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
