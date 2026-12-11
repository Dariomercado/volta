/*
 * Runner local de la API (sin dependencias nuevas).
 *
 *   node --env-file=.env server/dev-api.ts
 *
 * Monta los handlers de Vercel en http://localhost:8787:
 *   POST /api/mp/pay
 *   POST /api/mp/webhook
 *
 * En desarrollo, Vite proxya /api -> http://localhost:8787 (ver vite.config.js).
 * Variables server-only: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
 * MP_ACCESS_TOKEN, BREVO_API_KEY, BREVO_SENDER_EMAIL, BREVO_SENDER_NAME.
 */
import { createServer } from 'node:http'
import type { IncomingMessage, ServerResponse } from 'node:http'
import payHandler from '../api/mp/pay.ts'
import webhookHandler from '../api/mp/webhook.ts'
import type { VercelRequest, VercelResponse } from '../api/_lib/types.ts'

const PORT = Number(process.env.PORT) || 8787
const MAX_BODY_BYTES = 1_000_000

type RouteHandler = (req: VercelRequest, res: VercelResponse) => Promise<unknown> | unknown

const ROUTES: Record<string, RouteHandler> = {
  '/api/mp/pay': payHandler,
  '/api/mp/webhook': webhookHandler,
}

/* Request de Node con los campos extra que agrega el runner. */
interface DevRequest extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>
  body?: unknown
}

/* Response de Node con los helpers estilo Vercel. */
interface DevResponse extends ServerResponse {
  status(code: number): DevResponse
  json(payload: unknown): DevResponse
}

/* Añade helpers estilo Vercel (res.status().json()) al ServerResponse. */
function withHelpers(res: ServerResponse): DevResponse {
  const dev = res as DevResponse
  dev.status = (code: number) => {
    dev.statusCode = code
    return dev
  }
  dev.json = (payload: unknown) => {
    const body = JSON.stringify(payload)
    dev.setHeader('content-type', 'application/json; charset=utf-8')
    dev.end(body)
    return dev
  }
  return dev
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        reject(new Error('body-too-large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

const server = createServer(async (req: IncomingMessage, res: ServerResponse) => {
  const startedAt = Date.now()
  const devRes = withHelpers(res)

  devRes.on('finish', () => {
    console.log(
      `[dev-api] ${req.method} ${req.url} -> ${devRes.statusCode} (${Date.now() - startedAt}ms)`,
    )
  })

  const devReq = req as DevRequest
  const url = new URL(devReq.url || '/', `http://localhost:${PORT}`)
  const handler = ROUTES[url.pathname]
  if (!handler) {
    return devRes
      .status(404)
      .json({ error: 'Ruta no encontrada. Usá /api/mp/pay o /api/mp/webhook.' })
  }

  try {
    const raw = await readBody(devReq)
    devReq.query = Object.fromEntries(url.searchParams)
    if (raw) {
      try {
        devReq.body = JSON.parse(raw)
      } catch {
        return devRes.status(400).json({ error: 'El cuerpo del pedido no es JSON válido.' })
      }
    } else {
      devReq.body = {}
    }

    await handler(devReq, devRes)
  } catch (error) {
    if (error?.message === 'body-too-large') {
      if (!devRes.headersSent) {
        return devRes.status(413).json({ error: 'El cuerpo del pedido es demasiado grande.' })
      }
      return
    }
    console.error('[dev-api] Error no capturado:', error)
    if (!devRes.headersSent) {
      devRes.status(500).json({ error: 'Error interno del servidor de desarrollo.' })
    } else {
      devRes.end()
    }
  }
})

server.listen(PORT, () => {
  console.log(`[dev-api] API local escuchando en http://localhost:${PORT}`)
  console.log(`[dev-api] Rutas: ${Object.keys(ROUTES).join(', ')}`)

  const required = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'MP_ACCESS_TOKEN']
  const optional = ['BREVO_API_KEY', 'BREVO_SENDER_EMAIL', 'BREVO_SENDER_NAME']
  const missing = required.filter((name) => !process.env[name])
  if (missing.length > 0) {
    console.warn(
      `[dev-api] Faltan variables (los endpoints responderán 503): ${missing.join(', ')}`,
    )
  }
  const missingMail = optional.filter((name) => !process.env[name])
  if (missingMail.length > 0) {
    console.warn(`[dev-api] Mails desactivados, faltan: ${missingMail.join(', ')}`)
  }
})
