import { gsap, prefersReducedMotion } from '@/lib/gsap'

/**
 * Phase de sortie : tous les [data-exit] visibles s'effacent (fondu montant décalé)
 * — sauf ceux qui contiennent `keep` (le lien cliqué, qui voyage vers la page suivante).
 * Résout quand c'est fini : la transition de page peut alors commencer.
 */
export function leave(keep?: Element | null, to?: string): Promise<void> {
  // les éléments persistants (hors <main> : flèche retour, contact fixé…) ne sortent que
  // s'ils vont vraiment disparaître, c.-à-d. en revenant à la home — sinon ils resteraient invisibles
  const all = gsap.utils
    .toArray<HTMLElement>('[data-exit]')
    .filter((el) => !(keep && el.contains(keep)))
    .filter((el) => to === '/' || el.closest('main'))
  if (!all.length || prefersReducedMotion()) return Promise.resolve()

  const visible = all.filter((el) => {
    const r = el.getBoundingClientRect()
    return r.bottom > 0 && r.top < innerHeight && r.width > 0
  })
  // hors écran : on masque sans animer
  const hidden = all.filter((el) => !visible.includes(el))
  if (hidden.length) gsap.set(hidden, { opacity: 0 })
  if (!visible.length) return Promise.resolve()
  visible.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)

  return new Promise((resolve) => {
    gsap.to(visible, {
      opacity: 0,
      y: -14,
      filter: 'blur(3px)',
      duration: 0.45,
      ease: 'power2.in',
      stagger: { amount: Math.min(0.25, visible.length * 0.04) },
      overwrite: 'auto',
      onComplete: () => resolve(),
    })
  })
}
