import { useEffect } from 'react'
import Lenis from 'lenis'

let lenis: Lenis | null = null

/** Pause page scrolling while a full-screen overlay is open. */
export function lockScroll(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop()
    else lenis.start()
  } else {
    document.body.style.overflow = locked ? 'hidden' : ''
  }
}

export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y)
  else window.scrollTo({ top: y })
}

// Inertia scrolling makes scroll-linked animation feel smooth instead of steppy.
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const instance = new Lenis({ anchors: true, lerp: 0.09 })
    lenis = instance
    let id = requestAnimationFrame(function loop(t) {
      instance.raf(t)
      id = requestAnimationFrame(loop)
    })
    return () => {
      cancelAnimationFrame(id)
      instance.destroy()
      lenis = null
    }
  }, [])
}
