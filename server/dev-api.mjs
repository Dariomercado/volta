/*
 * Runner local de la API (sin dependencias nuevas).
 *
 *   node --env-file=.env server/dev-api.mjs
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
import payHandler from '../api/mp/pay.js'
import webhookHandler from '../api/mp/webhook.js'

const PORT = Number(process.env.PORT) || 8787
const MAX_BODY_BYTES = 1_000_000

const ROUTES = {
  '/api/mp/pay': payHandler,
  '/api/mp/webhook': webhookHandler,
}

/* Añade helpers estilo Vercel (res.status().json()) al ServerResponse. */
function withHelpers(res) {
  res.status = (code) => {
    res.statusCode = code
    return res
  }
  res.json = (payload) => {
    const body = JSON.stringify(payload)
    res.setHeader('content-type', 'application/json; charset=utf-8')
    res.end(body)
    return res
  }
  return res
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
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

const server = createServer(async (req, res) => {
  const startedAt = Date.now()
  withHelpers(res)

  res.on('finish', () => {
    console.log(
      `[dev-api] ${req.method} ${req.url} -> ${res.statusCode} (${Date.now() - startedAt}ms)`,
    )
  })

  const url = new URL(req.url || '/', `http://localhost:${PORT}`)
  const handler = ROUTES[url.pathname]
  if (!handler) {
    return res
      .status(404)
      .json({ error: 'Ruta no encontrada. Usá /api/mp/pay o /api/mp/webhook.' })
  }

  try {
    const raw = await readBody(req)
    req.query = Object.fromEntries(url.searchParams)
    if (raw) {
      try {
        req.body = JSON.parse(raw)
      } catch {
        return res.status(400).json({ error: 'El cuerpo del pedido no es JSON válido.' })
      }
    } else {
      req.body = {}
    }

    await handler(req, res)
  } catch (error) {
    if (error?.message === 'body-too-large') {
      if (!res.headersSent) {
        return res.status(413).json({ error: 'El cuerpo del pedido es demasiado grande.' })
      }
      return
    }
    console.error('[dev-api] Error no capturado:', error)
    if (!res.headersSent) {
      res.status(500).json({ error: 'Error interno del servidor de desarrollo.' })
    } else {
      res.end()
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
