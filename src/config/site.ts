/* Site-wide commerce config.
   NOTE: replace these two placeholders with the real ones before shipping. */
export const SITE = {
  /* Argentina country code + area + number, digits only, no + or spaces */
  whatsappNumber: '5491100000000',
  /* Fake store account you'll create for the Instagram feature */
  instagramHandle: 'volta.shoes',
}

export const waLink = (message: string): string =>
  `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`

export const igProfile = (): string => `https://www.instagram.com/${SITE.instagramHandle}/`

export const money = (n: number): string =>
  `ARS ${n.toLocaleString('es-AR', { maximumFractionDigits: 0 })}`
