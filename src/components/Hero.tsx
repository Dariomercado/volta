import SplitText from './SplitText'

export default function Hero() {
  return (
    <section className="hero section" id="hero">
      <div className="hero-copy container">
        <p className="hero-eyebrow">Tienda ficticia · Pieza de portfolio</p>
        <h1 className="display hero-title">
          <SplitText
            parts={[
              { text: 'Ingeniería', block: true },
              { text: 'en movimiento', className: 'grad-text', block: true },
            ]}
          />
        </h1>
        <p className="hero-sub">
          Tres clásicos, stock de demo y un carrito que funciona de verdad.
          Deslizá y probá el flujo completo.
        </p>
        <a className="hero-cta" href="#catalog">
          Ver el drop
          <span className="cta-beam" aria-hidden="true" />
        </a>
      </div>
      <img
        className="hero-shot"
        src="/img/hero-sneaker.webp"
        alt="Low-top sneaker in teal and gold with iridescent swoosh"
        width="1240"
        height="517"
        fetchPriority="high"
        decoding="async"
      />
    </section>
  )
}
