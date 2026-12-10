/* Mensajes de la cinta infinita */
const ITEMS: string[] = [
  'Envío a todo el país',
  'Talles 39 a 45',
  'Cambio gratis 30 días',
  'Pagás con Mercado Pago',
  'Drop 001 · Aqua Gold',
  'Retiro en Palermo',
]

export default function Marquee() {
  /* Se triplica la lista para que el loop del CSS no muestre el corte */
  const track = [...ITEMS, ...ITEMS, ...ITEMS]
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track display">
        {track.map((text, i) => (
          <span key={i}>
            {text} <em>✦</em>
          </span>
        ))}
      </div>
    </div>
  )
}
