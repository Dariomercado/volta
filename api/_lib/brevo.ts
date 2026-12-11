/*
 * Brevo: mails transaccionales (confirmación de compra).
 * Variables server-only: BREVO_API_KEY, BREVO_SENDER_EMAIL, BREVO_SENDER_NAME.
 * El mail es best-effort: si Brevo no está configurado, el pago no se cae.
 */
import { CATALOG, formatMoney, formatSize } from './catalog.ts'
import type { OrderItemRow, OrderRow } from './types.ts'

const BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email'

/* Resultado del envío: nunca lanza. */
export interface MailResult {
  ok: boolean
  skipped?: boolean
  status?: number
  error?: string
}

export function isBrevoConfigured(): boolean {
  return Boolean(process.env.BREVO_API_KEY && process.env.BREVO_SENDER_EMAIL)
}

/* Envía un mail HTML. Nunca lanza: devuelve { ok, skipped?, error? }. */
export async function sendMail({
  to,
  subject,
  html,
}: {
  to?: string
  subject: string
  html: string
}): Promise<MailResult> {
  const apiKey = process.env.BREVO_API_KEY
  const senderEmail = process.env.BREVO_SENDER_EMAIL

  if (!apiKey || !senderEmail) {
    console.warn('[brevo] Faltan BREVO_API_KEY o BREVO_SENDER_EMAIL: mail omitido.')
    return { ok: false, skipped: true }
  }
  if (!to) {
    console.warn('[brevo] Mail sin destinatario: mail omitido.')
    return { ok: false, skipped: true }
  }

  const senderName = process.env.BREVO_SENDER_NAME || 'VOLTA'
  const body = {
    sender: { name: senderName, email: senderEmail },
    to: [{ email: to }],
    subject,
    htmlContent: html,
  }

  try {
    const res = await fetch(BREVO_ENDPOINT, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      const detail = await res.text().catch(() => '')
      console.error(`[brevo] Error ${res.status} al enviar el mail: ${detail.slice(0, 500)}`)
      return { ok: false, status: res.status, error: detail }
    }
    return { ok: true }
  } catch (error) {
    console.error('[brevo] No pudimos enviar el mail:', error?.message || error)
    return { ok: false, error: error?.message || String(error) }
  }
}

/* HTML del mail de compra confirmada (items de public.order_items). */
export function orderConfirmationHtml({
  order,
  items,
}: {
  order: OrderRow
  items: OrderItemRow[]
}): string {
  const rows = (items || [])
    .map((item) => {
      const product = CATALOG[item.product_id]
      const name = product?.name || item.product_id
      return `<tr>
        <td style="padding:8px 0">${name} · Talle ${formatSize(item.size)} × ${item.qty}</td>
        <td style="padding:8px 0;text-align:right">${formatMoney(item.unit_price * item.qty)}</td>
      </tr>`
    })
    .join('')

  return `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:24px;background:#0b0b0f;color:#f5f5f7;font-family:Helvetica,Arial,sans-serif">
    <div style="max-width:520px;margin:0 auto;background:#14141b;border-radius:16px;padding:28px">
      <h1 style="margin:0 0 8px;font-size:22px">¡Gracias por tu compra!</h1>
      <p style="margin:0 0 20px;color:#a8a8b3">
        Pedido <b>#${String(order.id).slice(0, 8)}</b> confirmado.
      </p>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        ${rows}
      </table>
      <hr style="border:none;border-top:1px solid #2a2a36;margin:18px 0" />
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <tr><td style="padding:4px 0;color:#a8a8b3">Subtotal</td><td style="text-align:right">${formatMoney(order.subtotal)}</td></tr>
        <tr><td style="padding:4px 0;color:#a8a8b3">Envío</td><td style="text-align:right">${order.envio === 0 ? 'Gratis' : formatMoney(order.envio)}</td></tr>
        <tr><td style="padding:8px 0;font-weight:700">Total</td><td style="text-align:right;font-weight:700">${formatMoney(order.total)}</td></tr>
      </table>
      <p style="margin:20px 0 0;color:#a8a8b3;font-size:13px">
        Te avisamos cuando el pedido salga. Cualquier duda, respondé este mail.
      </p>
    </div>
  </body>
</html>`
}

export async function sendOrderConfirmation({
  to,
  order,
  items,
}: {
  to?: string
  order: OrderRow
  items: OrderItemRow[]
}): Promise<MailResult> {
  return sendMail({
    to,
    subject: `Tu pedido VOLTA #${String(order.id).slice(0, 8)} está confirmado`,
    html: orderConfirmationHtml({ order, items }),
  })
}
