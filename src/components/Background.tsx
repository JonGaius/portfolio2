import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import s from './Background.module.scss'

/**
 * Fond papier (dark/light en fondu) + halo de lumière qui suit le curseur,
 * comme une lampe qu'on déplace au-dessus de la feuille.
 */
export function Background() {
  const light = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = light.current
    if (!el || prefersReducedMotion()) return
    const xTo = gsap.quickTo(el, '--x', { duration: 1.4, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, '--y', { duration: 1.4, ease: 'power3.out' })
    const onMove = (e: PointerEvent) => {
      xTo((e.clientX / innerWidth) * 100)
      yTo((e.clientY / innerHeight) * 100)
    }
    addEventListener('pointermove', onMove)
    return () => removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div className={s.root} aria-hidden>
      <div className={`${s.paper} ${s.dark}`} />
      <div className={`${s.paper} ${s.light}`} />
      <div ref={light} className={s.lamp} />
      <svg className={s.grain}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </div>
  )
}
