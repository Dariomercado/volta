/* Props: texto de la nota que acompaña a la ilustración */
interface CartEmptyProps {
  note?: string
}

/* Shared empty-cart state with a neon-tinted SVG illustration */
export default function CartEmpty({ note = 'Tu carrito está vacío. El drop 001 sigue disponible.' }: CartEmptyProps) {
  return (
    <div className="cart-empty">
      <svg viewBox="0 0 120 96" className="cart-empty-svg" aria-hidden="true">
        <defs>
          <linearGradient id="ce-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7b5cff" />
            <stop offset="1" stopColor="#ff2e92" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="46" r="38" fill="none" stroke="url(#ce-grad)" strokeWidth="1" opacity="0.35" />
        <path
          d="M28 30h8l7 34h34l7-26H40"
          fill="none"
          stroke="url(#ce-grad)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="48" cy="76" r="4.5" fill="url(#ce-grad)" />
        <circle cx="78" cy="76" r="4.5" fill="url(#ce-grad)" />
        <path d="M58 56l5-10 4 6 5-9" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
      </svg>
      <p>{note}</p>
      <a className="cart-empty-cta hero-cta" href="#catalog">Ver el catálogo</a>
    </div>
  )
}
