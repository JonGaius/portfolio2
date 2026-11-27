import { gsap } from '@/lib/gsap'

/**
 * Tournage de page « livre » (technique de turn.js / StPageFlip, sans dépendance).
 *
 * On saisit le coin bas-droit C de la page et on l'amène en P :
 *  - la ligne de pli est la médiatrice de [C, P]
 *  - la page reste à plat du côté de P (clip-path sur la page elle-même)
 *  - la partie soulevée (côté C) est reflétée par rapport au pli → le rabat (verso du papier)
 *  - la zone découverte reçoit l'ombre du pli, le rabat porte une ombre sur la page
 */

type Pt = { x: number; y: number }

export const FLIP_DURATION = 1.45 // s

let flapWrap: HTMLDivElement | null = null
let flap: HTMLDivElement | null = null
let under: HTMLDivElement | null = null

function layers() {
  if (!flap) {
    under = document.createElement('div')
    under.className = 'flip-under'
    flapWrap = document.createElement('div')
    flapWrap.className = 'flip-flap-wrap'
    flap = document.createElement('div')
    flap.className = 'flip-flap'
    flapWrap.appendChild(flap)
    document.body.append(under, flapWrap)
  }
  return { flap: flap!, flapWrap: flapWrap!, under: under! }
}

const dot = (a: Pt, b: Pt) => a.x * b.x + a.y * b.y
const sub = (a: Pt, b: Pt) => ({ x: a.x - b.x, y: a.y - b.y })

/** Sutherland–Hodgman : garde la partie du polygone où f(X) >= 0 */
function clipHalf(poly: Pt[], f: (p: Pt) => number): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]
    const b = poly[(i + 1) % poly.length]
    const fa = f(a)
    const fb = f(b)
    if (fa >= 0) out.push(a)
    if (fa >= 0 !== fb >= 0) {
      const t = fa / (fa - fb)
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
    }
  }
  return out
}

const poly = (pts: Pt[], dx = 0, dy = 0) =>
  pts.length < 3 ? 'polygon(0 0, 0 0, 0 0)' : `polygon(${pts.map((p) => `${(p.x - dx).toFixed(1)}px ${(p.y - dy).toFixed(1)}px`).join(',')})`

/** dessine l'état « coin C amené en P » sur la page `el` */
function render(el: HTMLElement, P: Pt) {
  const W = innerWidth
  const H = innerHeight
  const C = { x: W, y: H }
  const { flap, flapWrap, under } = layers()
  const v = sub(P, C)
  const len = Math.hypot(v.x, v.y)

  if (len < 0.5) return clear(el)

  const n = { x: v.x / len, y: v.y / len } // de C vers P
  const M = { x: (C.x + P.x) / 2, y: (C.y + P.y) / 2 } // sur le pli
  const f = (p: Pt) => dot(sub(p, M), n)
  const page = [
    { x: 0, y: 0 },
    { x: W, y: 0 },
    { x: W, y: H },
    { x: 0, y: H },
  ]
  const flat = clipHalf(page, f)
  const lifted = clipHalf(page, (p) => -f(p))
  const reflect = (p: Pt) => {
    const d = 2 * f(p)
    return { x: p.x - d * n.x, y: p.y - d * n.y }
  }
  const flapPts = lifted.map(reflect)

  // page : seule la partie à plat reste visible
  const r = el.getBoundingClientRect()
  el.style.clipPath = poly(flat, r.left, r.top)
  el.dataset.flipping = 'true'

  // dégradés orientés perpendiculairement au pli (calculés en px dans le repère viewport)
  const angle = (dirX: number, dirY: number) => (Math.atan2(dirX, -dirY) * 180) / Math.PI
  const L = Math.abs(W * n.x) + Math.abs(H * n.y)
  const O = { x: W / 2, y: H / 2 }
  const foldS = dot(sub(M, O), n) + L / 2 // position du pli le long du dégradé +n
  const depth = len / 2 // largeur du rabat
  const strength = Math.min(1, len / (W * 0.6))

  // rabat : pli sombre → reflet → léger assombrissement vers le bord
  flap.style.clipPath = poly(flapPts)
  flap.style.setProperty(
    '--shade',
    `linear-gradient(${angle(n.x, n.y)}deg,
      rgba(0,0,0,${0.45 * strength + 0.15}) ${foldS}px,
      rgba(0,0,0,0.06) ${foldS + Math.min(30, depth * 0.25)}px,
      rgba(255,244,230,0.10) ${foldS + Math.min(70, depth * 0.45)}px,
      rgba(0,0,0,${0.1 + 0.2 * strength}) ${foldS + depth}px)`,
  )
  flapWrap.style.opacity = '1'

  // page découverte : ombre du pli qui s'estompe
  const foldU = dot(sub(M, O), { x: -n.x, y: -n.y }) + L / 2
  under.style.clipPath = poly(lifted)
  under.style.background = `linear-gradient(${angle(-n.x, -n.y)}deg,
    rgba(0,0,0,${0.55 * strength + 0.2}) ${foldU}px,
    rgba(0,0,0,0) ${foldU + Math.min(220, depth * 1.2)}px)`
  under.style.opacity = '1'
}

function clear(el?: HTMLElement | null) {
  if (el) {
    el.style.clipPath = ''
    delete el.dataset.flipping
  }
  if (flapWrap) flapWrap.style.opacity = '0'
  if (under) under.style.opacity = '0'
}

// ───────── contrôleur
const state = {
  x: 0,
  y: 0,
  el: null as HTMLElement | null,
  tween: null as gsap.core.Animation | null,
  /** tournage complet en cours : le survol ne doit plus rien toucher */
  busy: false,
}

const corner = () => ({ x: innerWidth, y: innerHeight })
const draw = () => state.el && render(state.el, state)

function bind(el: HTMLElement) {
  if (state.el !== el) {
    state.el = el
    Object.assign(state, corner())
  }
}

export const flip = {
  /** le coin se soulève (survol) */
  peek(el: HTMLElement) {
    if (state.busy) return
    bind(el)
    state.tween?.kill()
    const C = corner()
    state.tween = gsap.to(state, {
      x: C.x - Math.min(260, innerWidth * 0.18),
      y: C.y - Math.min(120, innerHeight * 0.12),
      duration: 0.9,
      ease: 'elastic.out(1, 0.6)',
      onUpdate: draw,
    })
  },

  /** le coin retombe */
  unpeek(el: HTMLElement) {
    if (state.busy || state.el !== el) return
    state.tween?.kill()
    state.tween = gsap.to(state, {
      ...corner(),
      duration: 0.45,
      ease: 'power3.inOut',
      onUpdate: draw,
      onComplete: () => clear(el),
    })
  },

  /** la page se tourne entièrement vers la gauche, en partant d'où est le coin */
  turn(el: HTMLElement) {
    bind(el)
    state.tween?.kill()
    state.busy = true
    const W = innerWidth
    const H = innerHeight
    const from = { x: state.x, y: state.y }
    const p = { t: 0 }
    return new Promise<void>((resolve) => {
      state.tween = gsap.to(p, {
        t: 1,
        duration: FLIP_DURATION,
        ease: 'power2.inOut',
        onUpdate() {
          const t = p.t
          // le coin décrit un arc : il monte en traversant la page puis redescend
          state.x = from.x + (-W - from.x) * t
          state.y = from.y + (H - from.y) * t - Math.sin(Math.PI * t) * H * 0.32
          draw()
        },
        onComplete() {
          clear(null)
          state.el = null
          state.busy = false
          resolve()
        },
      })
    })
  },

  /** retour : la page revient de la gauche et se repose à plat */
  unturn(el: HTMLElement) {
    state.tween?.kill()
    state.busy = true
    state.el = el
    const W = innerWidth
    const H = innerHeight
    const p = { t: 1 }
    render(el, { x: -W, y: H })
    state.tween = gsap.to(p, {
      t: 0,
      duration: FLIP_DURATION,
      ease: 'power2.inOut',
      onUpdate() {
        const t = p.t
        state.x = W + (-W - W) * t
        state.y = H - Math.sin(Math.PI * t) * H * 0.32
        draw()
      },
      onComplete() {
        clear(el)
        state.el = null
        state.busy = false
      },
    })
  },

  reset() {
    state.tween?.kill()
    state.busy = false
    clear(state.el)
    state.el = null
  },
}
