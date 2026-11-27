import { ReactLenis, useLenis, type LenisRef } from 'lenis/react'
import { useEffect, useRef, type ReactNode } from 'react'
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

/** remonte en haut à chaque changement de route */
export function useScrollTopOnRoute() {
  const lenis = useLenis()
  const { pathname } = useLocation()
  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true, force: true })
  }, [pathname, lenis])
}
