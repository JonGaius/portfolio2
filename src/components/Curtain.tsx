import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import s from './Curtain.module.scss'

/**
 * Bande « en masque » (papier du thème dark) :
 *  - survol d'une entrée de nav → une bande s'ouvre à sa hauteur
 *  - clic → la bande s'étend à tout l'écran, la route change dessous, puis elle se lève et révèle la page
 */
type Api = {
  show: (y: number) => void
  hide: () => void
  go: (to: string, y: number) => Promise<void>
}

const CurtainContext = createContext<Api | null>(null)
export const useCurtain = () => {
  const ctx = useContext(CurtainContext)
  if (!ctx) throw new Error('useCurtain must be used inside <CurtainProvider>')
  return ctx
}

const BAND = 88 // hauteur de la bande au survol (px)

const inset = (top: number, bottom: number) => `inset(${top}px 0px ${bottom}px 0px)`
const closedAt = (y: number) => inset(y, innerHeight - y)
const bandAt = (y: number) => inset(y - BAND / 2, innerHeight - y - BAND / 2)

export function CurtainProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const root = useRef<HTMLDivElement>(null)
  const y = useRef(innerHeight / 2)
  const busy = useRef(false) // pendant un « go », on ignore survol / sortie

  useEffect(() => {
    gsap.set(root.current, { clipPath: closedAt(y.current) })
  }, [])

  // filet de sécurité : après toute navigation qui ne passe pas par « go », la bande est fermée
  const { pathname } = useLocation()
  useEffect(() => {
    if (busy.current || !root.current) return
    gsap.killTweensOf(root.current)
    root.current.dataset.state = 'closed'
    delete document.documentElement.dataset.band
    gsap.set(root.current, { clipPath: closedAt(innerHeight / 2) })
  }, [pathname])

  const show = useCallback<Api['show']>((at) => {
    if (busy.current || !root.current) return
    // si la bande est fermée, elle s'ouvre depuis la ligne de l'élément
    if (root.current.dataset.state !== 'band') gsap.set(root.current, { clipPath: closedAt(at) })
    root.current.dataset.state = 'band'
    document.documentElement.dataset.band = 'on'
    y.current = at
    gsap.to(root.current, { clipPath: bandAt(at), duration: 0.7, ease: 'expo.out', overwrite: true })
  }, [])

  const hide = useCallback(() => {
    if (busy.current || !root.current) return
    // « closing » le temps de l'animation (reste visible), puis « closed » (caché)
    const el = root.current
    el.dataset.state = 'closing'
    delete document.documentElement.dataset.band
    gsap.to(el, {
      clipPath: closedAt(y.current),
      duration: 0.5,
      ease: 'expo.inOut',
      overwrite: true,
      onComplete: () => {
        if (el.dataset.state === 'closing') el.dataset.state = 'closed'
      },
    })
  }, [])

  const go = useCallback<Api['go']>(
    (to, at) => {
      const el = root.current
      if (!el || prefersReducedMotion()) return Promise.resolve(void navigate(to))
      if (busy.current) return Promise.resolve()
      busy.current = true
      let navigated: () => void = () => {}
      const done = new Promise<void>((r) => (navigated = r))
      if (el.dataset.state !== 'band') gsap.set(el, { clipPath: bandAt(at) })
      el.dataset.state = 'cover'

      gsap
        .timeline({ onComplete: () => void ((busy.current = false), (el.dataset.state = 'closed')) })
        // 1. la bande avale l'écran
        .to(el, { clipPath: inset(0, 0), duration: 0.75, ease: 'expo.inOut', overwrite: true })
        // 2. on change de page dessous
        .add(() => {
          delete document.documentElement.dataset.band
          navigate(to)
          navigated()
        })
        // 3. le rideau se lève et révèle la page
        .to(el, { clipPath: inset(0, innerHeight), duration: 0.9, ease: 'expo.inOut' }, '+=0.12')
        .set(el, { clipPath: closedAt(innerHeight / 2) })
      return done
    },
    [navigate],
  )

  const api = useMemo(() => ({ show, hide, go }), [show, hide, go])

  return (
    <CurtainContext.Provider value={api}>
      {children}
      <div ref={root} className={s.curtain} data-state="closed" aria-hidden />
    </CurtainContext.Provider>
  )
}
