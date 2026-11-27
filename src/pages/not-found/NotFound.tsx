import { useEffect, useRef, useState } from 'react'
import { motion, useAnimationControls } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import { Page } from '@/features/navigation/Page'
import { useEnterLock } from '@/features/navigation/lock'
import s from './NotFound.module.scss'

// les trois pièces du monogramme .Ꝁ, dans leur repère d'origine (viewBox 0 0 40 40)
const PARTS = {
  dot: 'M4.27414 35.7067C2.97638 35.7067 1.93253 35.3241 1.14259 34.559C0.380864 33.7655 0 32.717 0 31.4134C0 30.0815 0.380864 29.0329 1.14259 28.2678C1.93253 27.5027 2.97638 27.1201 4.27414 27.1201C5.60011 27.1201 6.64396 27.5027 7.40569 28.2678C8.16742 29.0329 8.54829 30.0815 8.54829 31.4134C8.54829 32.717 8.16742 33.7655 7.40569 34.559C6.64396 35.3241 5.60011 35.7067 4.27414 35.7067Z',
  slash: 'M6.79671 39.9575L21.3965 0H27.9558L13.356 39.9575H6.79671Z',
  brace:
    'M36.403 40C34.8795 40 33.5112 39.6741 32.2981 39.0223C31.1132 38.3705 30.1963 37.4495 29.5474 36.2593C28.9267 35.0974 28.6728 33.723 28.7857 32.136L29.2088 25.9724C29.2653 25.0655 29.0114 24.3429 28.4471 23.8045C27.8829 23.266 27.1494 22.9968 26.2466 22.9968H20.9568V17.0457H26.2466C27.1494 17.0457 27.8829 16.7765 28.4471 16.238C29.0114 15.6713 29.2653 14.9486 29.2088 14.0701L28.7857 7.65143C28.701 6.09281 28.969 4.74672 29.5897 3.61318C30.2104 2.45129 31.1132 1.55863 32.2981 0.935176C33.483 0.311725 34.8513 0 36.403 0H40V5.95112H37.6725C36.8826 5.95112 36.2478 6.14949 35.7682 6.54623C35.2886 6.94297 35.077 7.59476 35.1334 8.50159L35.5566 14.9203C35.6694 16.4789 35.1193 17.74 33.9062 18.7035C32.7213 19.6387 31.085 19.9896 28.9973 19.9896C31.085 19.9896 32.7213 20.3046 33.9062 21.2965C35.1193 22.26 35.6694 23.5352 35.5566 25.1222L35.1334 31.4984C35.1052 32.2635 35.3309 32.887 35.8105 33.3688C36.2901 33.8222 36.9108 34.0489 37.6725 34.0489H40V40H36.403Z',
}
// logo affiché à 120 px (×3) ; chaque pièce tourne autour de son propre centre (px)
const ORIGIN = { dot: '13px 94px', slash: '52px 60px', brace: '91px 60px' }
// où chaque pièce est « tombée » sur le sol (px, relatif à sa place dans le logo) + rotation
const FALLEN = {
  dot: { x: 190, y: 13, rotate: 0 },
  slash: { x: -120, y: 48, rotate: 74 },
  brace: { x: 70, y: 31, rotate: -100 },
}
const HOME = { x: 0, y: 0, rotate: 0 }

// réactions au survol (appliquées au tracé, indépendantes du glisser) — unités du viewBox
const REACT = {
  // le point saute deux fois et s'écrase en retombant
  dot: {
    y: [0, -14, 0, -6, 0],
    scaleX: [1, 0.9, 1.25, 0.95, 1.1, 1],
    scaleY: [1, 1.1, 0.75, 1.05, 0.9, 1],
    transition: { duration: 0.9, ease: 'easeOut' },
  },
  // la barre bascule comme une balançoire
  slash: { rotate: [0, -14, 10, -6, 3, 0], transition: { duration: 1.1, ease: 'easeInOut' } },
  // l'accolade essaie de se relever… et retombe
  brace: { rotate: [0, 55, 48, 62, 0], y: [0, -6, -6, -8, 0], transition: { duration: 1.2, times: [0, 0.35, 0.5, 0.62, 1], ease: 'easeInOut' } },
} as const

/** page 404 — le shell ne trouve pas le chemin, le logo est tombé en morceaux */
export default function NotFound() {
  useEnterLock('404', 1.4)
  const { pathname } = useLocation()
  const [fixed, setFixed] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const ctrl = { dot: useAnimationControls(), slash: useAnimationControls(), brace: useAnimationControls() }
  const inner = { dot: useAnimationControls(), slash: useAnimationControls(), brace: useAnimationControls() }
  const busy = useRef<Record<string, boolean>>({})
  const react = (k: keyof typeof REACT) => {
    if (fixed || busy.current[k]) return
    busy.current[k] = true
    inner[k].start(REACT[k] as never).then(() => void (busy.current[k] = false))
  }

  // à l'arrivée : les pièces tombent et rebondissent sur le « sol »
  useEffect(() => {
    ;(Object.keys(ctrl) as (keyof typeof ctrl)[]).forEach((k, i) =>
      ctrl[k].start({ ...FALLEN[k], opacity: 1, transition: { type: 'spring', stiffness: 120, damping: 11, delay: 0.4 + i * 0.12 } }),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const assemble = (on: boolean) => {
    setFixed(on)
    ;(Object.keys(ctrl) as (keyof typeof ctrl)[]).forEach((k, i) =>
      ctrl[k].start({ ...(on ? HOME : FALLEN[k]), transition: { type: 'spring', stiffness: 160, damping: 14, delay: on ? i * 0.06 : 0 } }),
    )
  }

  return (
    <Page className={s.page}>
      <div className={s.inner}>
        <p className={s.shell} data-exit>
          <span className={s.host}>jonathan@gaius</span> <span className={s.dim}>~ %</span> cd .{pathname}
          <br />
          <span className={s.err}>zsh: no such file or directory: .{pathname}</span>
        </p>

        <div ref={stage} className={s.stage} data-exit>
          <div className={s.logo} aria-label="the .Ꝁ logo, fallen apart" role="img">
            {(Object.keys(PARTS) as (keyof typeof PARTS)[]).map((k) => (
              <motion.svg
                key={k}
                viewBox="0 0 40 40"
                className={s.piece}
                style={{ transformOrigin: ORIGIN[k] }}
                initial={{ x: FALLEN[k].x, y: -260, rotate: FALLEN[k].rotate * 0.3, opacity: 0 }}
                animate={ctrl[k]}
                drag
                dragConstraints={stage}
                dragElastic={0.15}
                dragMomentum={false}
                whileDrag={{ scale: 1.08 }}
              >
                <motion.path
                  d={PARTS[k]}
                  fill="currentColor"
                  animate={inner[k]}
                  style={{ transformBox: 'fill-box', transformOrigin: k === 'brace' ? '0% 100%' : '50% 100%' }}
                  onHoverStart={() => react(k)}
                />
              </motion.svg>
            ))}
          </div>
        </div>

        <h1 className={s.title} data-exit>
          {fixed ? 'Back in one piece.' : 'Lost in the margins.'}
        </h1>
        <p className={s.text} data-exit>
          This page doesn’t exist — or not anymore. The logo fell apart looking for it.
        </p>

        <div className={s.actions} data-exit>
          <Link
            to="/"
            className={s.home}
            onMouseEnter={() => assemble(true)}
            onMouseLeave={() => assemble(false)}
            onFocus={() => assemble(true)}
            onBlur={() => assemble(false)}
          >
            cd ~
          </Link>
          <Link to="/my-works" className={s.alt}>
            ./my-works
          </Link>
          <Link to="/my-papers" className={s.alt}>
            ./my-papers
          </Link>
        </div>
      </div>
    </Page>
  )
}
