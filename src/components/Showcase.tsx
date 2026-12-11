import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import SplitText from './SplitText'

const HERO_IMG = '/img/hero-sneaker.webp'

/* Inclinación de la tarjeta en grados: x = eje vertical, y = eje horizontal */
interface Tilt {
  x: number
  y: number
}

/*
 * Replace the WebGL spinner with a mouse-driven 3D tilt stage (CSS
 * perspective + transform, no canvas): smoother on the GT 710, and the
 * product photo keeps its true proportions.
 */
export default function Showcase() {
  const stageRef = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState<Tilt>({ x: 0, y: 0 })
  const raf = useRef(0)

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5   // -0.5..0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => {
      setTilt({ x: -py * 18, y: px * 26 })
    })
  }
  const onLeave = () => {
    cancelAnimationFrame(raf.current)
    setTilt({ x: 0, y: 0 })
  }

  return (
    <section className="section showcase" id="showcase">
      <div className="container">
        <p className="kicker">El producto</p>
        <h2 className="display showcase-title">
          <SplitText
            parts={[
              { text: 'Un giro, ' },
              { text: 'todos los ángulos', className: 'grad-text' },
            ]}
          />
        </h2>
      </div>
      <div
        className="tilt-stage"
        ref={stageRef}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        <div
          className="tilt-card"
          style={{
            transform:
              'perspective(900px) rotateX(' + tilt.x + 'deg) rotateY(' + tilt.y + 'deg)',
            '--mx': `${50 + tilt.y * 2.8}%`,
            '--my': `${50 - tilt.x * 4}%`,
          } as CSSProperties}
        >
          <img src={HERO_IMG} alt="" aria-hidden="true" draggable="false" width="1240" height="517" />
          <span className="tilt-glare" />
          <span className="tilt-shadow" />
        </div>
      </div>
      <p className="container copy-sub showcase-note">
        Movés el mouse y la zapa sigue tu cursor.
      </p>
    </section>
  )
}
