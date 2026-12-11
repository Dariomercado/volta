/* Link del pie */
interface FooterLink {
  label: string
  href: string
}

/* Columna del pie: título y sus links */
interface FooterColumn {
  title: string
  links: FooterLink[]
}

const COLUMNS: FooterColumn[] = [
  {
    title: 'Tienda',
    links: [
      { label: 'El drop', href: '#catalog' },
      { label: 'El producto', href: '#showcase' },
      { label: 'Galería', href: '#gallery' },
      { label: 'Carrito', href: '#/carrito' },
    ],
  },
  {
    title: 'Marca',
    links: [
      { label: 'Manifiesto', href: '#manifesto' },
      { label: 'Ingeniería en movimiento', href: '#hero' },
      { label: 'Pieza de portfolio', href: '#hero' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="footer-glow" aria-hidden="true" />

      <div className="container footer-inner">
        <div className="footer-brand">
          <a href="#hero" className="footer-logo-link" aria-label="VOLTA home">
            <img src="/img/logo-mark.png" alt="VOLTA Shoes" className="footer-logo" width="1330" height="660" />
          </a>
          <p className="footer-tagline">
            Tres siluetas clásicas y un carrito que funciona. Tienda
            ficticia creada como pieza de portfolio.
          </p>
        </div>

        {COLUMNS.map((col) => (
          <nav className="footer-col" key={col.title} aria-label={col.title}>
            <p className="footer-col-title">{col.title}</p>
            <ul>
              {col.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="footer-col">
          <p className="footer-col-title">Novedades</p>
          <p className="footer-small">Avisos de drops y nuevas siluetas. Sin spam.</p>
          <form className="footer-form" onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder="you@email.com" aria-label="Email" required />
            <button type="submit">Sumarme</button>
          </form>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} VOLTA Shoes — tienda ficticia</p>
        <ul>
          <li><a href="#hero">Volver arriba</a></li>
          <li><a href="#manifesto">Manifiesto</a></li>
          <li><a href="#/carrito">Carrito</a></li>
        </ul>
      </div>
    </footer>
  )
}
