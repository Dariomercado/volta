import { useEffect } from 'react'
import { getLenis } from './useLenis.js'

const NAV_OFFSET = 76
let raf = 0

export function cancelSmoothScroll() {
  if (raf) cancelAnimationFrame(raf)
  raf = 0
}

/* rAF tween on window.scrollTo — no dependency on Lenis internals */
function tweenTo(el) {
  cancelSmoothScroll()
  const startY = window.scrollY
  const targetY = Math.max(0, el.getBoundingClientRect().top + startY - NAV_OFFSET)
  const delta = targetY - startY
  if (Math.abs(delta) < 2) return

  const lenis = getLenis()
  // Let the tween own the scroll while it runs
  lenis?.stop?.()

  const duration = Math.min(1600, 620 + Math.abs(delta) * 0.28)
  const t0 = performance.now()
  const ease = (t) => 1 - Math.pow(1 - t, 3)

  const step = (now) => {
    const p = Math.min(1, (now - t0) / duration)
    window.scrollTo(0, startY + delta * ease(p))
    if (p < 1) {
      raf = requestAnimationFrame(step)
    } else {
      raf = 0
      lenis?.start?.()
    }
  }
  raf = requestAnimationFrame(step)
}

/*
 * Smooth in-page anchors. Intercepts every `a[href^="#"]` that points at a
 * section, glides to it, and records the hash with history.replaceState so no
 * hashchange handler can yank the page back to the top.
 */
export default function useSmoothAnchors() {
  useEffect(() => {
    const onClick = (event) => {
      const link = event.target?.closest?.('a[href^="#"]')
      if (!link) return
      const href = link.getAttribute('href')
      if (!href || href.length < 2 || href.startsWith('#/')) return
      const el = document.querySelector(href)
      if (!el) return

      event.preventDefault()
      event.stopPropagation()
      tweenTo(el)
      if (window.location.hash !== href) {
        window.history.replaceState(null, '', href)
      }
    }

    /* A manual wheel/touch interrupts the tween instead of fighting it */
    const interrupt = () => {
      cancelSmoothScroll()
      getLenis()?.start?.()
    }

    document.addEventListener('click', onClick, true)
    window.addEventListener('wheel', interrupt, { passive: true })
    window.addEventListener('touchstart', interrupt, { passive: true })

    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('wheel', interrupt)
      window.removeEventListener('touchstart', interrupt)
      cancelSmoothScroll()
    }
  }, [])
}
