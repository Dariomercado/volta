import { useState, type CSSProperties } from 'react'
import { PRODUCTS, SIZES, type Product } from '../config/products'
import { money, waLink, igLink, igProfile } from '../config/site'
import SplitText from './SplitText'
import { useCart } from '../store/cart'
import { WhatsAppIcon, InstagramIcon } from './Icons'
import useStock from '../hooks/useStock'

/* Props de la tarjeta del catálogo */
interface CatalogCardProps {
  product: Product
  /* Posición en la grilla: alimenta el stagger del reveal vía --i */
  idx: number
  /* Kicker de la sección: la tarjeta no lo usa, se mantiene la prop */
  kicker?: string
}

function CatalogCard({ product, idx, kicker }: CatalogCardProps) {
  const [selected, setSelected] = useState<number | null>(null)
  const { addItem, openCart } = useCart()
  const { isSoldOut } = useStock()
  const firstAvailable = SIZES.find((s) => !isSoldOut(product.id, s))
  const href = `#/producto/${product.id}`

  const quickAdd = () => {
    const size = selected ?? firstAvailable
    addItem(product.id, size)
    setSelected(null)
    openCart()
  }

  return (
    /* El índice viaja como custom property para el reveal: React no lo declara en CSSProperties */
    <article className="catalog-card reveal" style={{ '--i': idx } as CSSProperties}>
      <a className="catalog-media" href={href} aria-label={`Ver ${product.name} ${product.colorway}${product.tag ? ` — ${product.tag}` : ''}`}>
        <img className="catalog-img-a" src={product.images.main} alt="" aria-hidden="true" width="500" height="360" loading="lazy" decoding="async" />
        <img className="catalog-img-b" src={product.images.hover} alt="" aria-hidden="true" width="500" height="360" loading="lazy" decoding="async" />
        {product.tag && <span className="catalog-tag">{product.tag}</span>}
      </a>

      <div className="catalog-info">
        <div className="catalog-head">
          <h3 className="catalog-name">
            <a href={href}>{product.name}</a>
          </h3>
          <p className="catalog-colorway">{product.colorway}</p>
        </div>
        <p className="catalog-short">{product.short}</p>
        <p className="catalog-price">{money(product.price)}</p>
      </div>

      <div className="catalog-sizes" role="radiogroup" aria-label={`Talle de ${product.name}`}>
        {SIZES.map((s) => {
          const out = isSoldOut(product.id, s)
          return (
            <button
              key={s}
              role="radio"
              aria-checked={selected === s}
              disabled={out}
              title={out ? 'Agotado' : undefined}
              className={selected === s ? 'is-selected' : ''}
              onClick={() => setSelected(s)}
            >
              {s.toLocaleString('es-AR')}
            </button>
          )
        })}
      </div>

      <div className="catalog-actions">
        <button className="catalog-add" onClick={quickAdd} disabled={!firstAvailable}>
          <span className="catalog-add-label">
            {selected ? `Agregar · ${selected.toLocaleString('es-AR')}` : 'Agregar'}
          </span>
          <span className="cta-beam" aria-hidden="true" />
        </button>

        <a
          className="catalog-icon-btn is-wa"
          href={waLink(`Hola! Quiero consultar por la ${product.name} ${product.colorway} (Art. ${product.art}).`)}
          target="_blank"
          rel="noreferrer"
          aria-label={`Consultar por ${product.name} en WhatsApp`}
          title="Consultar por WhatsApp"
        >
          <WhatsAppIcon />
        </a>

        <a
          className="catalog-icon-btn is-ig"
          href={igLink(product.igPost)}
          target="_blank"
          rel="noreferrer"
          aria-label={`Ver ${product.name} en Instagram`}
          title="Ver en Instagram"
        >
          <InstagramIcon />
        </a>
      </div>
    </article>
  )
}

export default function Catalog() {
  return (
    <section className="section catalog" id="catalog">
      <div className="container">
        <p className="kicker">Catálogo</p>
        <h2 className="display catalog-title">
          <SplitText
            parts={[
              { text: 'El ' },
              { text: 'drop 001', className: 'grad-text' },
            ]}
          />
        </h2>
        <p className="catalog-intro">
          Tres siluetas, talle por talle. Stock de demo: algunos talles figuran agotados,
          igual que en la tienda real.
        </p>
        <div className="catalog-grid">
          {PRODUCTS.map((product, idx) => (
            <CatalogCard key={product.id} product={product} idx={idx} />
          ))}
        </div>
      </div>
    </section>
  )
}
