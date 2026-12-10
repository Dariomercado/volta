/*
 * Cliente Supabase (opcional).
 * Si faltan las env vars, el sitio funciona en "modo local": la sesión se
 * simula en localStorage para poder mostrar y probar el flujo completo.
 *
 * .env.local
 *   VITE_SUPABASE_URL=https://xxxx.supabase.co
 *   VITE_SUPABASE_ANON_KEY=eyJ...
 */
import type { SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const hasSupabase: boolean = Boolean(url && anonKey)

let clientPromise: Promise<SupabaseClient> | null = null

export async function getSupabase(): Promise<SupabaseClient | null> {
  if (!hasSupabase) return null
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(url, anonKey, {
        auth: { persistSession: true, autoRefreshToken: true },
      }),
    )
  }
  return clientPromise
}

const restUrl = url ? `${url}/rest/v1` : null

/* Lectura pública por REST (sin cargar supabase-js: sólo fetch + anon key).
   Devuelve null si Supabase no está configurado. */
export async function restGet<T = unknown>(path: string, search = ''): Promise<T | null> {
  if (!restUrl) return null
  const res = await fetch(`${restUrl}/${path}${search}`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
  })
  if (!res.ok) throw new Error(`REST ${path}: ${res.status}`)
  return res.json() as Promise<T>
}
