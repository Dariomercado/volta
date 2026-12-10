import { useEffect } from 'react'
import Lenis from 'lenis'

let lenisInstance: Lenis | null = null
export const getLenis = (): Lenis | null => lenisInstance

/* Smooth inertial wheel/touch scrolling (anchor gliding lives in
   useSmoothAnchors, which drives the scroll itself). */
export default function useLenis(): void {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
    lenisInstance = lenis

    let frame = 0
    const raf = (time: number): void => {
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
