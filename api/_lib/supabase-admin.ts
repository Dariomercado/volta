/*
 * Cliente Supabase con service role (solo serverless, nunca en el cliente).
 * Devuelve null si faltan las variables de entorno para que los handlers
 * puedan responder 503 sin romper el build ni lanzar excepciones.
 */
import { createClient } from '@supabase/supabase-js'

/* Cliente Supabase con service role. */
export type AdminClient = ReturnType<typeof createAdminClient>

const createAdminClient = (url: string, key: string) =>
  createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

let cache: { url: string; key: string; client: AdminClient } | null = null

export function getAdmin(): AdminClient | null {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null

  if (!cache || cache.url !== url || cache.key !== key) {
    cache = {
      url,
      key,
      client: createAdminClient(url, key),
    }
  }

  return cache.client
}
