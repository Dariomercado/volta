/* Site-wide commerce config.
   NOTE: replace these two placeholders with the real ones before shipping. */
export const SITE = {
  /* Argentina: 54 (país) + 9 (móvil) + 3755 (área Oberá) + 390565 */
  whatsappNumber: '5493755390565',
  /* Cuenta de Instagram del drop */
  instagramHandle: 'volta_sneakers',
}

export const waLink = (message: string): string =>
  `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`

export const igProfile = (): string => `https://www.instagram.com/${SITE.instagramHandle}/`

/* Link de Instagram de un producto: si tiene post propio va a ese post,
   si no, cae al perfil de la marca. */
export const igLink = (postUrl?: string | null): string => postUrl ?? igProfile()

export const money = (n: number): string =>
  `ARS ${n.toLocaleString('es-AR', { maximumFractionDigits: 0 })}`
