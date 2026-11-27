import { ReactLenis, useLenis, type LenisRef } from 'lenis/react'
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { gsap, ScrollTrigger } from './gsap'

/** Lenis piloté par le ticker GSAP + synchro ScrollTrigger */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null)

  useEffect(() => {
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000)
    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)
    return () => gsap.ticker.remove(update)
  }, [])

  return (
    <ReactLenis root ref={lenisRef} options={{ autoRaf: false, lerp: 0.09, wheelMultiplier: 0.9 }}>
      <ScrollTriggerSync />
      {children}
    </ReactLenis>
  )
}

function ScrollTriggerSync() {
  useLenis(() => ScrollTrigger.update())
  return null
}

// le navigateur ne restaure pas la position de défilement (← / → / balayage iOS) : chaque page
// s'ouvre en haut, c'est nous qui décidons (sinon il repositionne la page après notre remontée)
if (typeof history !== 'undefined' && 'scrollRestoration' in history) history.scrollRestoration = 'manual'

/** remonte en haut à chaque changement de route — avant l'affichage, natif et Lenis */
export function useScrollTopOnRoute() {
  const lenis = useLenis()
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    lenis?.scrollTo(0, { immediate: true, force: true })
  }, [pathname, lenis])
}

const isTouch = () => matchMedia('(hover: none), (pointer: coarse)').matches

/**
 * Remet un conteneur défilant en haut — même pendant l'inertie d'un glissement sur iOS,
 * où Safari ignore scrollTo : on coupe le défilement une image, le temps de remonter.
 */
export function resetScroll(el: HTMLElement | null) {
  if (!el) return
  const prev = el.style.overflowY
  el.style.overflowY = 'hidden'
  el.scrollTop = 0
  requestAnimationFrame(() => {
    el.style.overflowY = prev
  })
}

/**
 * Amène le haut d'un élément en haut de la fenêtre (défilement de la page, piloté par Lenis).
 * Doux sur ordinateur ; immédiat au toucher, après avoir coupé l'inertie, pour que ça tienne sur iOS.
 */
export function useScrollToElement() {
  const lenis = useLenis()
  return (el: HTMLElement | null, gap = 16) => {
    if (!el) return
    const y = Math.max(0, el.getBoundingClientRect().top + scrollY - gap)
    if (isTouch()) {
      const html = document.documentElement
      const prev = html.style.overflow
      html.style.overflow = 'hidden'
      window.scrollTo(0, y)
      lenis?.scrollTo(y, { immediate: true, force: true })
      requestAnimationFrame(() => {
        html.style.overflow = prev
      })
    } else if (lenis) lenis.scrollTo(y, { duration: 0.9, force: true })
    else window.scrollTo({ top: y, behavior: 'smooth' })
  }
}
