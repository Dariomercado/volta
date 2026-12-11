import { useState } from 'react'
import { getProduct, PRODUCTS, SIZES } from '../config/products'
import { money, waLink, igLink, igProfile } from '../config/site'
import { useCart } from '../store/cart'
import useReveal from '../hooks/useReveal'
import { WhatsAppIcon, InstagramIcon } from './Icons'
import useStock from '../hooks/useStock'

/* Props de la página de producto: el id sale de la ruta */
interface ProductPageProps {
  id: string
}

export default function ProductPage({ id }: ProductPageProps) {
  const product = getProduct(id)
  const { addItem, openCart } = useCart()
  const [view, setView] = useState(0)
  const [size, setSize] = useState<number | null>(null)
  const [added, setAdded] = useState(false)
  useReveal(id)
  const { isSoldOut } = useStock()

  if (!product) {
    return (
      <section className="section product-page">
        <div className="container">
          <p className="kicker">Producto</p>
          <h2 className="display product-title">No encontramos ese modelo</h2>
          <a className="hero-cta product-back" href="#catalog">Volver al catálogo</a>
        </div>
      </section>
    )
  }

  const views = product.images.views
  const src = `/img/catalog-${views[view]}.jpg`
  const viewsLabels = ['Par de frente', 'Lateral', 'Medial', 'Talón', 'Suela']

  const add = () => {
    if (!size) return
    addItem(product.id, size)
    setAdded(true)
    openCart()
    window.setTimeout(() => setAdded(false), 1600)
  }

  return (
    <section className="section product-page" id="product">
      <div className="container">
        <nav className="product-crumbs" aria-label="Ruta">
          <a href="#catalog">Catálogo</a>
          <span>/</span>
          <span>{product.name}</span>
        </nav>

        <div className="product-layout">
          {/* Galería completa: imagen grande + tira de vistas */}
          <div className="product-gallery">
            <div className="product-stage">
              <img src={src} alt={`${product.name} ${product.colorway} — ${viewsLabels[view]}`} width="500" height="360" />
            </div>
            <ul className="product-thumbs">
              {views.map((v, i) => (
                <li key={v}>
                  <button
                    type="button"
                    className={i === view ? 'is-active' : ''}
                    onClick={() => setView(i)}
                    aria-label={viewsLabels[i]}
                    aria-pressed={i === view}
                  >
                    <img src={`/img/catalog-${v}.jpg`} alt="" aria-hidden="true" width="500" height="360" loading="lazy" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="product-info">
            {product.tag && <span className="product-tag">{product.tag}</span>}
            <h1 className="display product-title">{product.name}</h1>
            <p className="product-colorway">{product.colorway}</p>
            <p className="product-price">{money(product.price)}</p>

            <div className="product-sizes">
              <p className="product-label">Talle (AR)</p>
              <div className="product-size-grid">
                {SIZES.map((s) => {
                  const out = isSoldOut(product.id, s)
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={out}
                      className={size === s ? 'is-selected' : ''}
                      onClick={() => setSize(s)}
                      aria-label={out ? `Talle ${s} agotado` : `Talle ${s}`}
                    >
                      {s.toLocaleString('es-AR')}
                    </button>
                  )
                })}
              </div>
            </div>

            <button className="catalog-add product-buy" onClick={add} disabled={!size}>
              <span className="catalog-add-label">
                {!size ? 'Elegí un talle' : added ? 'Agregado ✓' : 'Agregar al carrito'}
              </span>
              <span className="cta-beam" aria-hidden="true" />
            </button>

            <div className="product-contact">
              <a
                className="product-contact-btn is-wa"
                href={waLink(`Hola! Quiero consultar por la ${product.name} ${product.colorway} (Art. ${product.art}).`)}
                target="_blank"
                rel="noreferrer"
              >
                <WhatsAppIcon /> Consultar por WhatsApp
              </a>
              <a
                className="product-contact-btn is-ig"
                href={igLink(product.igPost)}
                target="_blank"
                rel="noreferrer"
              >
                <InstagramIcon /> Ver en Instagram
              </a>
            </div>

            <div className="product-copy">
              <h2 className="product-h2">El modelo</h2>
              <p>{product.description}</p>

              <h2 className="product-h2">Beneficios</h2>
              <ul className="product-benefits">
                {product.benefits.map((b) => <li key={b}>{b}</li>)}
              </ul>

              <dl className="product-meta">
                <div><dt>Art.</dt><dd>{product.art}</dd></div>
                <div><dt>Origen</dt><dd>{product.origin}</dd></div>
              </dl>
            </div>
          </div>
        </div>

        <section className="product-related">
          <p className="kicker">También en el drop</p>
          <div className="product-related-grid">
            {PRODUCTS.filter((p) => p.id !== product.id).map((p) => (
              <a className="product-related-card" key={p.id} href={`#/producto/${p.id}`}>
                <img src={p.images.main} alt="" aria-hidden="true" width="500" height="360" loading="lazy" />
                <span className="product-related-name">{p.name}</span>
                <span className="product-related-meta">{p.colorway} · {money(p.price)}</span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </section>
  )
}
