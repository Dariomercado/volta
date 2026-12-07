import { useEffect } from 'react'
import Lenis from 'lenis'

/* Smooth inertial scrolling + smooth anchor handling */
export default function useLenis() {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09 })
    let frame
    const raf = (time) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)

    // Route #anchor clicks through lenis so they glide
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]')
      if (!a) return
      const target = a.getAttribute('href')
      if (target.length > 1) {
        e.preventDefault()
        lenis.scrollTo(target, { offset: -72 })
      }
    }
    document.addEventListener('click', onClick)

    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('click', onClick)
      lenis.destroy()
    }
  }, [])
}
