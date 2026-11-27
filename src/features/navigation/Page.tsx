import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { usePresence, usePresenceData } from 'framer-motion'
import { gsap } from '@/lib/gsap'
import { flip, FLIP_DURATION } from './flip'
import { crtOn, enterTerminal, isTerminal, isTerminalRoute, leaveTerminal, pullDown, pushUp, slideIn, slideOut } from '@/features/terminal/terminal'
import { navState } from './nav'
import s from './Page.module.scss'

/** route qui déclenche le « tournage de page » quand on y va depuis la home */
export const BOOK_ROUTE = '/my-papers'

type Props = {
  children: ReactNode
  className?: string
  /** la page revient de la gauche en se re-tournant (retour vers la home) */
  turnIn?: boolean
  /** page qui reste dessous pendant qu'une autre se tourne par-dessus */
  holdOnExit?: boolean
  /** page « terminal » : s'ouvre depuis la ligne de shell, s'y replie en sortant du terminal */
  terminal?: boolean
  /** sortie sur mesure (identité d'une sous-page) — renvoyer une promesse pour la prendre en charge */
  onExit?: (el: HTMLElement, next?: string) => Promise<void> | undefined
}

/**
 * Enveloppe de route — la sortie est pilotée à la main (usePresence) :
 *  - vers my-papers : la page se tourne comme une feuille de livre (lib/flip)
 *  - page tenue dessous : reste en place le temps que la feuille revienne
 *  - sinon : fondu (les éléments partagés layoutId voyagent pendant ce temps)
 */
export function Page({ children, className, turnIn, holdOnExit, terminal, onExit }: Props) {
  const ref = useRef<HTMLElement>(null)
  const [isPresent, safeToRemove] = usePresence()
  const next = usePresenceData() as string | undefined

  useLayoutEffect(() => {
    if (turnIn && ref.current) flip.unturn(ref.current)
  }, [turnIn])

  // retour depuis le terminal : le contenu revient par le haut (miroir du `clear`)
  useLayoutEffect(() => {
    if (terminal || !ref.current || !isTerminalRoute(navState.prev ?? '')) return
    pullDown(ref.current)
  }, [terminal])

  // terminal : si on n'y est pas encore, l'écran CRT s'allume, puis tout le site passe en palette terminal
  useLayoutEffect(() => {
    if (!terminal || !ref.current) return
    const key = `page:${Math.random().toString(36).slice(2)}`
    let live = true // un 1er passage StrictMode annulé ne doit pas s'inscrire après coup
    if (isTerminal()) enterTerminal(key)
    // depuis la home : `clear` — le terminal monte et pousse la home ; sinon (arrivée directe) l'écran CRT s'allume
    else
      (navState.prev === '/'
        ? slideIn(ref.current)
        : // retour d'une sous-page à identité : le terminal se rallume une fois sa sortie jouée
          crtOn(ref.current, navState.prev?.startsWith('/my-works/') ? 0.8 : 0.15)
      ).then(() => live && enterTerminal(key))
    return () => {
      live = false
      leaveTerminal(key)
    }
  }, [terminal])

  // la sortie ne doit être lancée qu'UNE fois : `safeToRemove` change d'identité à chaque
  // rendu, s'en servir comme dépendance relancerait (et repousserait) la sortie sans fin
  const remove = useRef(safeToRemove)
  remove.current = safeToRemove
  const exiting = useRef(false)

  useEffect(() => {
    if (isPresent) {
      exiting.current = false
      return
    }
    if (exiting.current || !ref.current) return
    exiting.current = true
    const el = ref.current
    let done = false
    const finish = () => {
      if (done) return
      done = true
      remove.current?.()
    }
    // filet de sécurité : la page part quoi qu'il arrive
    const guard = window.setTimeout(finish, (FLIP_DURATION + 1) * 1000)

    const custom = onExit?.(el, next)
    if (custom) {
      custom.then(finish)
    } else if (terminal && !isTerminalRoute(next)) {
      // on quitte le terminal : `clear` inversé — il redescend, la page de destination revient par le haut
      leaveTerminal()
      slideOut(el).then(finish)
    } else if (!terminal && isTerminalRoute(next)) {
      // `clear` : le contenu défile vers le haut, poussé par le terminal
      pushUp(el).then(finish)
    } else if (next === BOOK_ROUTE) flip.turn(el).then(finish)
    else if (holdOnExit && next === '/') window.setTimeout(finish, FLIP_DURATION * 1000)
    else gsap.to(el, { opacity: 0, duration: 0.4, ease: 'power2.in', onComplete: finish })

    return () => clearTimeout(guard)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPresent])

  return (
    <main ref={ref} className={`${s.page} ${terminal ? s.terminal : ''} ${className ?? ''}`}>
      {/* feuille de papier opaque : visible seulement pendant que la page se tourne */}
      <div className={s.sheet} aria-hidden />
      {children}
    </main>
  )
}
