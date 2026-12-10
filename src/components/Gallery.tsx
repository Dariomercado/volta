import { useEffect, useMemo, useState } from 'react'
import Carousel from './react-bits/Carousel'
import './react-bits/Carousel.css'
import SplitText from './SplitText'

/* Slide de la galería: ruta de la imagen y texto alternativo */
interface GallerySlide {
  image: string
  alt: string
}

const SLIDES: GallerySlide[] = [2, 3, 4, 5, 1].map((n) => ({
  image: `/img/catalog-${n}.jpg`,
  alt: `Dunk IRD view ${n}`,
}))

export default function Gallery() {
  const [active, setActive] = useState(0)
  useEffect(() => {
    document.getElementById('gallery')?.style.setProperty('padding-inline', '0')
  }, [])
  const items = useMemo(() => SLIDES, [])
  return (
    <section className="section gallery" id="gallery">
      <div className="container">
        <p className="kicker">Galería</p>
        <h2 className="display gallery-title">
          <SplitText
            parts={[
              { text: 'Cada ' },
              { text: 'ángulo', className: 'grad-text' },
            ]}
          />
        </h2>
      </div>
      <div className="gallery-carousel reveal">
        <Carousel
          items={items}
          baseWidth={620}
          aspectRatio={1.35}
          effect="scale"
          indicator="bars"
          arrows
          autoplay
          autoplayDelay={3500}
          pauseOnHover
          loop
          frame={false}
          radius={14}
          theme="dark"
          onChange={setActive}
        />
      </div>
    </section>
  )
}
