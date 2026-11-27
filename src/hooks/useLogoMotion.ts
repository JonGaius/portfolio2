import type { RefObject } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'

/**
 * Animation du monogramme .Ꝁ
 *  1. intro : voir logoIntro() (orchestrée par la home)
 *  2. profondeur : point / barre / accolade suivent la souris à des profondeurs différentes
 *  3. survol : l'accolade fait un clin d'œil, le point saute
 */
export function useLogoMotion(svg: RefObject<SVGSVGElement | null>, { busy }: { busy: () => boolean }) {
  useGSAP(
    (_, contextSafe) => {
      const el = svg.current
      if (!el || prefersReducedMotion()) return
      const part = (name: string) => el.querySelector<SVGPathElement>(`[data-part="${name}"]`)!
      const dot = part('dot')
      const slash = part('slash')
      const brace = part('brace')
      const parts = [dot, slash, brace]
      gsap.set(parts, { transformOrigin: '50% 50%' })

      // ── 2. profondeur à la souris (pièces sur des « calques » différents)
      const depth: [SVGPathElement, number][] = [
        [dot, 3.2],
        [slash, -1.4],
        [brace, 2.2],
      ]
      const movers = depth.map(([p, d]) => ({
        d,
        x: gsap.quickTo(p, 'x', { duration: 1, ease: 'power3.out' }),
        y: gsap.quickTo(p, 'y', { duration: 1, ease: 'power3.out' }),
      }))
      const onMove = contextSafe!((e: PointerEvent) => {
        if (busy()) return
        const nx = (e.clientX / innerWidth - 0.5) * 2
        const ny = (e.clientY / innerHeight - 0.5) * 2
        movers.forEach((m) => (m.x(nx * m.d), m.y(ny * m.d)))
      })

      // ── 3. clin d'œil au survol
      const wink = contextSafe!(() => {
        if (busy()) return
        gsap
          .timeline()
          .to(brace, { scaleX: 0.55, duration: 0.14, ease: 'power2.in' }, 0)
          .to(brace, { scaleX: 1, duration: 0.8, ease: 'elastic.out(1.1, 0.35)' })
          .to(dot, { yPercent: -70, duration: 0.22, ease: 'power2.out' }, 0.05)
          .to(dot, { yPercent: 0, duration: 0.6, ease: 'bounce.out' })
          .to(slash, { rotation: -6, duration: 0.18, ease: 'power2.out' }, 0)
          .to(slash, { rotation: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' })
      })

      addEventListener('pointermove', onMove)
      el.addEventListener('pointerenter', wink)
      return () => {
        removeEventListener('pointermove', onMove)
        el.removeEventListener('pointerenter', wink)
      }
    },
    { scope: svg, dependencies: [] },
  )
}

/**
 * Intro du monogramme : le contour de chaque pièce se trace à la plume,
 * puis l'encre remplit pendant que le trait s'efface — petit « tampon » final.
 */
export function logoIntro(el: SVGSVGElement) {
  const parts = Array.from(el.querySelectorAll<SVGPathElement>('[data-part]'))
  parts.forEach((p) => {
    const len = p.getTotalLength()
    gsap.set(p, { fillOpacity: 0, stroke: 'currentColor', strokeWidth: 0.7, strokeDasharray: len, strokeDashoffset: len })
  })
  return gsap
    .timeline()
    .to(parts, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut', stagger: 0.12 })
    .to(parts, { fillOpacity: 1, duration: 0.55, ease: 'power2.out', stagger: 0.07 }, '-=0.4')
    .to(parts, { strokeWidth: 0, duration: 0.45 }, '<0.2')
    .fromTo(el, { scale: 1 }, { scale: 0.94, duration: 0.12, ease: 'power2.in', transformOrigin: '50% 50%' }, '<')
    .to(el, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.45)' })
    .set(parts, { clearProps: 'stroke,strokeWidth,strokeDasharray,strokeDashoffset,fillOpacity' })
}
