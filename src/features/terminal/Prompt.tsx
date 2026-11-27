import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { INTRO } from '@/features/navigation/nav'
import { isTerminalRoute } from './terminal'
import s from './Prompt.module.scss'

const commandFor = (path: string) => (path === '/' ? 'cd ~' : `cd .${path}`)

// la ligne de shell peut être pilotée de l'extérieur (ex. taper `clear` avant d'entrer dans le terminal)
let typer: ((text: string) => Promise<void>) | null = null
export const typeInPrompt = (text: string) => (typer ? typer(text) : Promise.resolve())

/** Ligne de shell en bas à gauche : retape la commande à chaque navigation. */
export function Prompt() {
  const { pathname } = useLocation()
  const root = useRef<HTMLDivElement>(null)
  const cmd = useRef<HTMLSpanElement>(null)
  const prev = useRef<string | null>(null)

  /** efface la commande affichée puis tape `text` */
  const write = (text: string, { delay = 0, charTime = 0.045 } = {}) => {
    const el = cmd.current!
    const from = el.textContent ?? ''
    if (prefersReducedMotion()) {
      el.textContent = text
      return gsap.timeline()
    }
    const a = { i: from.length }
    const b = { i: 0 }
    return gsap
      .timeline({ delay })
      .to(a, { i: 0, duration: from.length * 0.015, ease: 'none', onUpdate: () => void (el.textContent = from.slice(0, Math.round(a.i))) })
      .to(b, { i: text.length, duration: text.length * charTime, ease: 'none', onUpdate: () => void (el.textContent = text.slice(0, Math.round(b.i))) })
  }

  useEffect(() => {
    typer = (text) => new Promise((resolve) => void write(text).then(() => resolve()))
    return () => void (typer = null)
  }, [])

  useEffect(() => {
    const el = cmd.current
    const box = root.current
    if (!el || !box) return
    const from = prev.current
    prev.current = pathname

    // home → terminal (`clear`) : la ligne monte avec le contenu poussé et devient
    // la 1re ligne du terminal — elle ne retape rien
    if (isTerminalRoute(pathname) && from === '/' && !prefersReducedMotion()) {
      const tw = gsap.to(box, { y: -innerHeight * 0.8, opacity: 0, duration: 0.95, ease: 'power3.inOut' })
      return () => void tw.kill()
    }
    // terminal → home : la ligne redescend du haut jusqu'à sa place, puis tape `cd ~`
    if (pathname === '/' && from && isTerminalRoute(from) && !prefersReducedMotion()) {
      const tl = gsap
        .timeline()
        .fromTo(box, { y: -innerHeight * 0.8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.95, ease: 'power3.inOut', clearProps: 'transform,opacity' })
        .add(write(commandFor(pathname)))
      return () => void tl.kill()
    }
    gsap.set(box, { clearProps: 'transform,opacity' })

    const first = !el.textContent // tout premier affichage : c'est l'ouverture de l'intro
    const tl = write(commandFor(pathname), {
      delay: first ? INTRO.promptDelay : 0,
      charTime: first ? INTRO.promptCharTime : 0.045,
    })
    return () => void tl.kill()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  return (
    <div ref={root} className={s.prompt} data-prompt aria-hidden>
      <span className={s.host}>jonathan@gaius</span>
      <span className={s.dim}>:~$ </span>
      <span ref={cmd} />
      <span className={`caret ${s.caret}`}>▍</span>
    </div>
  )
}
