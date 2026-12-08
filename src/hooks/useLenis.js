import { useEffect } from 'react'
import Lenis from 'lenis'

let lenisInstance = null
export const getLenis = () => lenisInstance

/* Smooth inertial wheel/touch scrolling (anchor gliding lives in
   useSmoothAnchors, which drives the scroll itself). */
export default function useLenis() {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
    lenisInstance = lenis

    let frame
    const raf = (time) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(frame)
      lenis.destroy()
      lenisInstance = null
    }
  }, [])
}
