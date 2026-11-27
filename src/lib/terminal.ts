import { gsap, prefersReducedMotion } from './gsap'

/**
 * « Mode terminal » (my-works et ses sous-pages).
 * - html[data-terminal] signale qu'on est « dans » le terminal (la ligne de shell se masque…)
 * - le terminal s'ouvre DEPUIS la petite ligne de shell en bas à gauche, et s'y replie
 */
const holders = new Set<string>()

export const isTerminal = () => 'terminal' in document.documentElement.dataset

export function enterTerminal(key: string) {
  holders.add(key)
  document.documentElement.dataset.terminal = ''
}

export function leaveTerminal(key?: string) {
  if (key) holders.delete(key)
  else holders.clear()
  if (!holders.size) delete document.documentElement.dataset.terminal
}

export const isTerminalRoute = (path = '') => path === '/my-works' || path.startsWith('/my-works/')

/**
 * Allumage CRT : un point au centre → une ligne → l'écran s'ouvre en hauteur,
 * avec une surexposition (brightness) qui retombe et un scintillement.
 */
export function crtOn(el: HTMLElement, delay = 0) {
  if (prefersReducedMotion()) return Promise.resolve()
  gsap.set(el, { scaleX: 0.004, scaleY: 0.004, opacity: 1, filter: 'brightness(8)', transformOrigin: '50% 50vh' })
  return new Promise<void>((resolve) => {
    gsap
      .timeline({ delay, onComplete: () => (gsap.set(el, { clearProps: 'transform,filter,opacity' }), resolve()) })
      .to(el, { scaleX: 1, duration: 0.28, ease: 'power3.out' })
      .to(el, { scaleY: 1, duration: 0.42, ease: 'expo.out' }, '-=0.04')
      .to(el, { filter: 'brightness(1)', duration: 0.7, ease: 'power2.out' }, '<')
      // scintillement de mise sous tension
      .to(el, { keyframes: { opacity: [1, 0.55, 1, 0.8, 1, 0.92, 1] }, duration: 0.45, ease: 'none' }, '<0.1')
  })
}

/** Extinction CRT : l'écran s'écrase en ligne, puis en point, et s'éteint */
export function crtOff(el: HTMLElement) {
  if (prefersReducedMotion()) return Promise.resolve()
  gsap.set(el, { transformOrigin: `50% ${scrollY + innerHeight / 2}px` })
  return new Promise<void>((resolve) => {
    gsap
      .timeline({ onComplete: resolve })
      .to(el, { scaleY: 0.006, filter: 'brightness(5)', duration: 0.3, ease: 'power3.in' })
      .to(el, { scaleX: 0.004, duration: 0.22, ease: 'power3.in' })
      .to(el, { opacity: 0, duration: 0.15 })
  })
}

// ───────── `clear` : la home est poussée vers le haut par le terminal qui arrive par le bas
const CLEAR = { duration: 0.95, ease: 'power3.inOut' }

/** le contenu de la page défile vers le haut, ligne par ligne (du haut vers le bas) */
export function pushUp(el: HTMLElement) {
  if (prefersReducedMotion()) return Promise.resolve()
  const items = Array.from(el.querySelectorAll<HTMLElement>('[data-exit], [data-push]'))
    .filter((n) => !n.parentElement?.closest('[data-exit], [data-push]')) // pas d'imbrication
    .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
  const targets = items.length ? items : [el]
  return new Promise<void>((resolve) => {
    gsap.to(targets, { y: -innerHeight, ...CLEAR, stagger: 0.045, onComplete: resolve })
  })
}

/** le terminal monte depuis le bas, comme une sortie de commande qui pousse le reste */
export function slideIn(el: HTMLElement) {
  if (prefersReducedMotion()) return Promise.resolve()
  return new Promise<void>((resolve) => {
    gsap.fromTo(el, { y: innerHeight }, { y: 0, ...CLEAR, delay: 0.08, clearProps: 'transform', onComplete: resolve })
  })
}

// ───────── `clear` inversé : retour vers la home
/** le terminal redescend et sort par le bas */
export function slideOut(el: HTMLElement) {
  if (prefersReducedMotion()) return Promise.resolve()
  return new Promise<void>((resolve) => {
    gsap.to(el, { y: innerHeight, ...CLEAR, onComplete: resolve })
  })
}

/** le contenu de la page revient par le haut, ligne par ligne (du bas vers le haut, miroir de pushUp) */
export function pullDown(el: HTMLElement) {
  if (prefersReducedMotion()) return Promise.resolve()
  const items = Array.from(el.querySelectorAll<HTMLElement>('[data-exit], [data-push]'))
    .filter((n) => !n.parentElement?.closest('[data-exit], [data-push]'))
    .sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top)
  const targets = items.length ? items : [el]
  return new Promise<void>((resolve) => {
    gsap.fromTo(
      targets,
      { y: -innerHeight },
      { y: 0, ...CLEAR, delay: 0.06, stagger: 0.045, clearProps: 'transform', onComplete: resolve },
    )
  })
}

/** l'écran du terminal s'effondre en un point lumineux au centre (vers une sous-page à identité) */
export function collapseToPoint(el: HTMLElement) {
  if (prefersReducedMotion()) return Promise.resolve()
  gsap.set(el, { transformOrigin: `50% ${scrollY + innerHeight / 2}px` })
  return new Promise<void>((resolve) => {
    gsap
      .timeline({ onComplete: resolve })
      .to(el, { scaleY: 0.01, filter: 'brightness(4)', duration: 0.28, ease: 'power3.in' })
      .to(el, { scaleX: 0.01, duration: 0.22, ease: 'power3.in' })
      .to(el, { opacity: 0, duration: 0.12 })
  })
}

/** sous-pages qui ont leur propre identité (et leur propre transition) */
export const IDENTITY_ROUTES: string[] = []
