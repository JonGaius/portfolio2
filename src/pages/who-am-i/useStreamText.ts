import type { RefObject } from 'react'
import { gsap, useGSAP, SplitText, prefersReducedMotion } from '@/lib/gsap'

type Options = {
  /** délai avant le premier mot (s) */
  delay?: number
  /** intervalle moyen entre deux mots (s) */
  pace?: number
}

/**
 * Écriture « réponse d'IA » : les mots des blocs [data-stream] arrivent un par un,
 * paragraphe après paragraphe, avec un caret qui avance en tête.
 * Rythme régulier avec de légères variations et une courte pause sur la ponctuation.
 * Perf : opacité seule (pas de filtre) et caret hors du flux → aucun reflow pendant la frappe.
 */
export function useStreamText(scope: RefObject<HTMLElement | null>, { delay = 0, pace = 0.03 }: Options = {}) {
  useGSAP(
    () => {
      if (prefersReducedMotion() || !scope.current) return
      const blocks = gsap.utils.toArray<HTMLElement>('[data-stream]', scope.current)
      const splits = blocks.map((b) => SplitText.create(b, { type: 'words', wordsClass: 'stream-word' }))

      const caret = document.createElement('span')
      caret.className = 'stream-caret'
      caret.setAttribute('aria-hidden', 'true')

      gsap.set(
        splits.flatMap((s) => s.words),
        { opacity: 0 },
      )

      const tl = gsap.timeline({ delay })
      let t = 0
      splits.forEach((split, bi) => {
        if (bi > 0) t += 0.25 // respiration entre deux paragraphes
        split.words.forEach((word) => {
          tl.call(() => word.after(caret), undefined, t)
          // fondus qui se chevauchent → une vague continue plutôt que des à-coups
          tl.to(word, { opacity: 1, duration: 0.18, ease: 'none' }, t)
          const text = word.textContent ?? ''
          let step = pace * gsap.utils.random(0.8, 1.2)
          if (/[.!?:;—]$/.test(text)) step += pace * 2.5
          else if (text.endsWith(',')) step += pace * 1
          t += step
        })
      })
      // fin : le caret clignote un peu puis s'efface
      tl.call(() => caret.classList.add('is-done'), undefined, t + 0.1)
      tl.to(caret, { opacity: 0, duration: 0.4 }, t + 2.4)
      tl.call(() => caret.remove(), undefined, t + 2.8)

      return () => {
        caret.remove()
        splits.forEach((s) => s.revert())
      }
    },
    { scope },
  )
}
