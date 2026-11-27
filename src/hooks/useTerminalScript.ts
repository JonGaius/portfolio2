import type { RefObject } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'

/**
 * Joue la session : les commandes [data-term=cmd] se tapent caractère par caractère,
 * les sorties [data-term=out] s'impriment d'un coup, puis [data-term=after] apparaît.
 */
export function useTerminalScript(scope: RefObject<HTMLElement | null>, { delay = 0, onDone }: { delay?: number; onDone?: () => void } = {}) {
  useGSAP(
    () => {
      const root = scope.current
      if (!root) return
      const lines = gsap.utils.toArray<HTMLElement>('[data-term]', root)
      if (prefersReducedMotion()) return onDone?.()
      gsap.set(lines, { autoAlpha: 0 })
      const tl = gsap.timeline({ delay, onComplete: onDone })
      lines.forEach((line) => {
        const kind = line.dataset.term
        if (kind === 'cmd') {
          const target = line.querySelector<HTMLElement>('[data-typed]')!
          const text = line.dataset.text ?? target.textContent ?? ''
          tl.set(line, { autoAlpha: 1 }).call(() => void (target.textContent = ''))
          const o = { i: 0 }
          tl.to(o, {
            i: text.length,
            duration: Math.max(0.2, text.length * 0.045),
            ease: 'none',
            onUpdate: () => void (target.textContent = text.slice(0, Math.round(o.i))),
          }).to({}, { duration: 0.18 }) // ⏎
        } else if (kind === 'out') {
          tl.set(line, { autoAlpha: 1 }).to({}, { duration: 0.06 })
        } else {
          tl.fromTo(line, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out' }, '+=0.1')
        }
      })
    },
    { scope },
  )
}
