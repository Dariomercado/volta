import SplitText from './SplitText.jsx'

const PHOTOS = [
  { src: '/img/gallery-1.jpg', alt: 'Leather sneaker detail, studio shot' },
  { src: '/img/gallery-2.png', alt: 'Sneakers on white background' },
  { src: '/img/gallery-3.png', alt: 'Sneakers lying on satin fabric' },
]

export default function Gallery() {
  return (
    <section className="section gallery" id="gallery">
      <div className="container">
        <p className="kicker">Gallery</p>
        <h2 className="display gallery-title">
          <SplitText
            parts={[
              { text: 'Shot on ' },
              { text: 'film', className: 'grad-text' },
            ]}
          />
        </h2>
        <div className="gallery-grid">
          {PHOTOS.map((p) => (
            <figure className="gallery-item" key={p.src}>
              <img src={p.src} alt={p.alt} loading="lazy" decoding="async" />
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
