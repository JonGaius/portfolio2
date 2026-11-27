import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import s from './Cursor.module.scss'

const INTERACTIVE = 'a, button, [data-cursor="hover"]'
const TEXT = 'p, h1, h2, li, [data-cursor="text"]'
const PAD = 10 // espace entre l'élément survolé et les accolades
const BRACE_H = 20 // hauteur de l'accolade au repos (px)
const BRACE_W = BRACE_H * (19.1 / 40) // ratio de l'accolade du logo
const HALF = BRACE_W / 2

// accolade du monogramme .Ꝁ (viewBox recadré sur elle seule)
const BRACE_PATH =
  'M36.403 40C34.8795 40 33.5112 39.6741 32.2981 39.0223C31.1132 38.3705 30.1963 37.4495 29.5474 36.2593C28.9267 35.0974 28.6728 33.723 28.7857 32.136L29.2088 25.9724C29.2653 25.0655 29.0114 24.3429 28.4471 23.8045C27.8829 23.266 27.1494 22.9968 26.2466 22.9968H20.9568V17.0457H26.2466C27.1494 17.0457 27.8829 16.7765 28.4471 16.238C29.0114 15.6713 29.2653 14.9486 29.2088 14.0701L28.7857 7.65143C28.701 6.09281 28.969 4.74672 29.5897 3.61318C30.2104 2.45129 31.1132 1.55863 32.2981 0.935176C33.483 0.311725 34.8513 0 36.403 0H40V5.95112H37.6725C36.8826 5.95112 36.2478 6.14949 35.7682 6.54623C35.2886 6.94297 35.077 7.59476 35.1334 8.50159L35.5566 14.9203C35.6694 16.4789 35.1193 17.74 33.9062 18.7035C32.7213 19.6387 31.085 19.9896 28.9973 19.9896C31.085 19.9896 32.7213 20.3046 33.9062 21.2965C35.1193 22.26 35.6694 23.5352 35.5566 25.1222L35.1334 31.4984C35.1052 32.2635 35.3309 32.887 35.8105 33.3688C36.2901 33.8222 36.9108 34.0489 37.6725 34.0489H40V40H36.403Z'

function Brace({ flip, className, innerRef }: { flip?: boolean; className: string; innerRef: React.Ref<SVGSVGElement> }) {
  return (
    <svg
      ref={innerRef}
      className={className}
      viewBox="20.9 0 19.1 40"
      width={BRACE_W}
      height={BRACE_H}
      fill="currentColor"
      data-flip={flip || undefined}
    >
      <path d={BRACE_PATH} />
    </svg>
  )
}

type Mode = 'idle' | 'hover' | 'text'

/**
 * Curseur { • } — le point suit le pointeur, les accolades suivent avec inertie.
 * Sur un lien : les accolades viennent encadrer l'élément.
 * Sur du texte : le point devient une loupe qui inverse le texte (mix-blend-mode: difference).
 */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null)
  const dot = useRef<HTMLSpanElement>(null)
  const left = useRef<SVGSVGElement>(null)
  const right = useRef<SVGSVGElement>(null)
  const { pathname } = useLocation()
  const target = useRef<HTMLElement | null>(null)

  // une navigation retire l'élément survolé du DOM → on relâche
  useEffect(() => {
    target.current = null
    root.current?.setAttribute('data-mode', 'idle')
  }, [pathname])

  const [native, setNative] = useState(() => document.documentElement.dataset.cursorMode === 'native')
  useEffect(() => {
    const on = () => setNative(document.documentElement.dataset.cursorMode === 'native')
    addEventListener('a11y-change', on)
    return () => removeEventListener('a11y-change', on)
  }, [])

  useEffect(() => {
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
    if (native || !fine || !root.current) return
    document.documentElement.classList.add('has-cursor')

    const reduce = prefersReducedMotion()
    const fast = reduce ? 0.01 : 0.08
    const slow = reduce ? 0.01 : 0.38
    const mk = (el: Element | null, prop: string, d: number) =>
      gsap.quickTo(el, prop, { duration: d, ease: 'power3.out' })

    // centrage + miroir via GSAP : il neutralise les propriétés CSS translate/scale
    gsap.set([left.current, right.current], { xPercent: -50, yPercent: -50, transformOrigin: '50% 50%' })
    gsap.set(right.current, { scaleX: -1 })

    const dotX = mk(dot.current, 'x', fast)
    const dotY = mk(dot.current, 'y', fast)
    const lX = mk(left.current, 'x', slow)
    const lY = mk(left.current, 'y', slow)
    const rX = mk(right.current, 'x', slow)
    const rY = mk(right.current, 'y', slow)
    const lS = mk(left.current, 'scaleY', slow)
    const rS = mk(right.current, 'scaleY', slow)

    const p = { x: innerWidth / 2, y: innerHeight / 2 }
    let mode: Mode = 'idle'
    let magnet: HTMLElement | null = null

    const setMode = (m: Mode) => {
      if (m === mode) return
      mode = m
      root.current!.dataset.mode = m
    }

    const releaseMagnet = () => {
      if (magnet) gsap.to(magnet, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' })
      magnet = null
    }

    const onMove = (e: PointerEvent) => {
      p.x = e.clientX
      p.y = e.clientY
      root.current!.dataset.visible = 'true'

      const el = e.target as Element
      const hit = el.closest<HTMLElement>(INTERACTIVE)
      if (hit) {
        target.current = hit
        setMode('hover')
      } else {
        target.current = null
        const txt = el.closest<HTMLElement>(TEXT)
        if (txt) {
          // le caret prend la taille du texte survolé (grand sur un chapeau, petit sur une note)
          // la loupe prend la taille du texte survolé (grande sur un chapeau, petite sur une note)
          const size = parseFloat(getComputedStyle(txt).fontSize) || 16
          root.current!.style.setProperty('--lens', `${Math.round(gsap.utils.clamp(34, 96, size * 2.2))}px`)
        }
        setMode(txt ? 'text' : 'idle')
      }

      // liens magnétiques : attirés vers le pointeur
      const m = el.closest<HTMLElement>('[data-magnetic]')
      if (m !== magnet) releaseMagnet()
      if (m && !reduce) {
        magnet = m
        const r = m.getBoundingClientRect()
        gsap.to(m, {
          x: (p.x - (r.left + r.width / 2)) * 0.28,
          y: (p.y - (r.top + r.height / 2)) * 0.35,
          duration: 0.5,
          ease: 'power3.out',
        })
      }
    }

    // boucle : les accolades visent soit le pointeur, soit le cadre de l'élément
    const tick = () => {
      dotX(p.x)
      dotY(p.y)
      const t = target.current
      if (t && t.isConnected) {
        const r = t.getBoundingClientRect()
        // le transform magnétique est déjà inclus dans le rect
        const cy = r.top + r.height / 2
        const sc = gsap.utils.clamp(1, 3, r.height / BRACE_H)
        lX(r.left - PAD - HALF)
        rX(r.right + PAD + HALF)
        lY(cy)
        rY(cy)
        lS(sc)
        rS(sc)
      } else {
        const gap = 7 + HALF
        lX(p.x - gap)
        rX(p.x + gap)
        lY(p.y)
        rY(p.y)
        lS(1)
        rS(1)
      }
    }
    gsap.ticker.add(tick)

    const onDown = () => root.current!.setAttribute('data-down', 'true')
    const onUp = () => root.current!.removeAttribute('data-down')
    const onLeave = () => (root.current!.dataset.visible = 'false')

    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('pointerdown', onDown)
    addEventListener('pointerup', onUp)
    document.addEventListener('pointerleave', onLeave)

    return () => {
      gsap.ticker.remove(tick)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerdown', onDown)
      removeEventListener('pointerup', onUp)
      document.removeEventListener('pointerleave', onLeave)
      document.documentElement.classList.remove('has-cursor')
      releaseMagnet()
    }
  }, [native])

  return (
    <div ref={root} hidden={native} className={s.cursor} data-mode="idle" data-visible="false" aria-hidden>
      <Brace innerRef={left} className={s.brace} />
      <span ref={dot} className={s.dot}>
        <span className={s.dotInner} />
      </span>
      <Brace innerRef={right} className={s.brace} flip />
    </div>
  )
}
