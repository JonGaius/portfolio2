import { useCallback, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { go } from '@/features/navigation/nav'

/** le terminal d'où l'on a lancé l'app, et où l'on revient */
const TERMINAL = '/my-works'

/**
 * Comportement commun des fenêtres d'application (jvim, jigma, jiro) — chacune garde sa barre
 * de titre et son style :
 *  - bouton vert : plein écran (`zoomed`)
 *  - bouton jaune : la fenêtre file vers le dock (bas de l'écran), puis retour au terminal
 *  - sortie (fermeture, esc, :q) : la fenêtre se réduit et s'efface — sauf si elle file déjà vers le dock
 */
export function useAppWindow() {
  const win = useRef<HTMLDivElement>(null)
  const minimized = useRef(false)
  const [zoomed, setZoomed] = useState(false)

  const toggleZoom = useCallback(() => setZoomed((z) => !z), [])
  const close = useCallback(() => go(TERMINAL), [])

  const minimize = useCallback(() => {
    const el = win.current
    if (!el || prefersReducedMotion()) return go(TERMINAL)
    minimized.current = true
    gsap.to(el, {
      scaleX: 0.12,
      scaleY: 0.04,
      y: innerHeight * 0.45,
      opacity: 0,
      duration: 0.55,
      ease: 'power3.in',
      transformOrigin: '50% 100%',
      onComplete: () => go(TERMINAL),
    })
  }, [])

  /** à passer à <Page onExit> */
  const onExit = useCallback(
    () =>
      minimized.current || prefersReducedMotion() || !win.current
        ? undefined
        : new Promise<void>((resolve) => void gsap.to(win.current, { scale: 0.94, opacity: 0, duration: 0.28, ease: 'power2.in', onComplete: resolve })),
    [],
  )

  return { win, zoomed, toggleZoom, close, minimize, onExit }
}

/** ouverture commune : la fenêtre arrive en s'agrandissant (à appeler dans le gsap.context de la page) */
export const windowIn = (el: HTMLElement | null) =>
  gsap.from(el, { scale: 0.92, y: 24, opacity: 0, duration: 0.6, ease: 'expo.out', delay: 0.1, clearProps: 'transform' })
