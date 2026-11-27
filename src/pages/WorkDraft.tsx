import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowsOutCardinalIcon, GithubLogoIcon, MinusIcon, MoonIcon, PlusIcon, SunIcon } from '@phosphor-icons/react'
import { useTheme } from '../lib/theme'
import { Page } from '../components/Page'
import { DualBack } from '../components/DualBack'
import { MacWindow } from '../components/MacWindow'
import { Logo } from '../components/Logo'
import { useEnterLock } from '../lib/lock'
import { draftProjects, repos, stickies } from '../data/draft'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import s from './WorkDraft.module.scss'

function go(to: string) {
  const a = document.createElement('a')
  a.href = to
  a.hidden = true
  document.body.appendChild(a)
  a.click()
  a.remove()
}

// ───────── fond : papier froissé puis lissé (bruit fractal + éclairage rasant, en tuile SVG)
const paperTile = (dark: boolean) => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='700' height='700'>
<filter id='p' x='0' y='0' width='100%' height='100%'>
<feTurbulence type='fractalNoise' baseFrequency='0.006 0.009' numOctaves='5' seed='11' stitchTiles='stitch' result='n'/>
<feDiffuseLighting in='n' surfaceScale='${dark ? 2.4 : 3}' diffuseConstant='1' lighting-color='#fff' result='l'>
<feDistantLight azimuth='230' elevation='${dark ? 58 : 52}'/>
</feDiffuseLighting>
<feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='3' stitchTiles='stitch' result='g'/>
<feColorMatrix in='g' type='saturate' values='0' result='gg'/>
<feComposite in='l' in2='gg' operator='arithmetic' k1='0' k2='1' k3='0.06' k4='-0.03'/>
</filter>
<rect width='100%' height='100%' filter='url(#p)'/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
const TILE = 700

// ───────── contenu du tableau (coordonnées « monde »)
type Kind = 'frame' | 'sticky' | 'repo' | 'image' | 'title'
type Node = { id: string; kind: Kind; x: number; y: number; w: number; r?: number; data?: any }

function layout(): Node[] {
  const n: Node[] = []
  n.push({ id: 'title', kind: 'title', x: 80, y: 40, w: 760 })
  // open source
  // la zone grandit avec le nombre de rangées de dépôts (3 par rangée)
  const rows = Math.max(2, Math.ceil(repos.length / 3))
  n.push({ id: 'f-oss', kind: 'frame', x: 60, y: 440, w: 1060, data: { label: 'open source', desc: 'github.com/JonGaius — MIT & Apache-2.0', h: 130 + rows * 270 } })
  if (!repos.length)
    n.push({ id: 'repo-empty', kind: 'sticky', x: 360, y: 640, w: 360, r: -2, data: { text: 'open source projects —\ncoming soon', color: 'yellow' } })
  repos.forEach((r, i) =>
    n.push({ id: `repo-${r.name}`, kind: 'repo', x: 110 + (i % 3) * 340, y: 540 + Math.floor(i / 3) * 270, w: 300, r: [-1.5, 1, -0.5, 1.5, -1, 0.5][i % 6], data: r }),
  )
  // projets dessinés / affiches
  let fx = 1240
  draftProjects.forEach((p) => {
    // colonnes « masonry » : chaque tirage se pose sous le plus court
    const W = 300
    const colY = [580, 610, 590]
    const imgs = p.images.slice(0, 9).map((im, i) => {
      const c = colY.indexOf(Math.min(...colY))
      const y = colY[c]
      colY[c] += W / (im.ratio || 1) + 14 + 40 + 60 // image + marges du tirage + légende + espace
      return { im, i, x: fx + 50 + c * 335, y }
    })
    const h = Math.max(...colY) - 440 + 20
    n.push({ id: `f-${p.slug}`, kind: 'frame', x: fx, y: 440, w: 1060, data: { label: p.title, desc: p.description, h } })
    imgs.forEach(({ im, i, x, y }) =>
      n.push({ id: `img-${p.slug}-${i}`, kind: 'image', x, y, w: W, r: [-2, 1.5, -1, 2, -1.5, 1][i % 6], data: im }),
    )
    fx += 1180
  })
  // post-it
  const spots = [
    [900, 60],
    [1160, 120],
    [1420, 50],
    [1690, 110],
  ]
  stickies.forEach((st, i) => n.push({ id: `sticky-${i}`, kind: 'sticky', x: spots[i][0], y: spots[i][1], w: 210, r: [-4, 3, -2, 5][i], data: st }))
  return n
}

/**
 * ~/my-works/draft — « jiro » : un tableau blanc infini façon Miro.
 * Glisser le fond pour se déplacer, ⌘/ctrl + molette (ou pincer) pour zoomer, glisser un élément pour le déplacer.
 */
export default function WorkDraft() {
  useEnterLock('work-draft', 1.3)
  const win = useRef<HTMLDivElement>(null)
  const board = useRef<HTMLDivElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const [zoomed, setZoomed] = useState(false)
  const minimized = useRef(false)
  const [nodes, setNodes] = useState<Node[]>(layout)
  const view = useRef({ x: 40, y: 40, k: 0.55 })
  const [zoomPct, setZoomPct] = useState(55)
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  const top = useRef(10)
  const { theme, toggle: toggleTheme } = useTheme()

  // suit le thème (le fond est une image générée)
  useEffect(() => {
    const mo = new MutationObserver(() => setDark(document.documentElement.dataset.theme === 'dark'))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => mo.disconnect()
  }, [])
  const tile = useMemo(() => paperTile(dark), [dark])

  /** applique la vue (translation + échelle) au monde et au fond */
  const apply = useCallback(() => {
    const { x, y, k } = view.current
    if (world.current) world.current.style.transform = `translate(${x}px, ${y}px) scale(${k})`
    if (board.current) {
      board.current.style.backgroundPosition = `${x}px ${y}px`
      board.current.style.backgroundSize = `${TILE * k}px ${TILE * k}px`
      board.current.style.setProperty('--dot', `${28 * k}px`)
    }
    setZoomPct(Math.round(k * 100))
  }, [])

  const zoomAt = useCallback(
    (factor: number, cx: number, cy: number, animate = false) => {
      const v = view.current
      const k = Math.min(2.5, Math.max(0.2, v.k * factor))
      const target = { x: cx - ((cx - v.x) * k) / v.k, y: cy - ((cy - v.y) * k) / v.k, k }
      if (animate && !prefersReducedMotion()) gsap.to(v, { ...target, duration: 0.45, ease: 'power3.out', onUpdate: apply })
      else Object.assign(v, target), apply()
    },
    [apply],
  )

  const fit = useCallback(() => {
    const el = board.current
    if (!el) return
    const maxX = Math.max(...nodes.map((n) => n.x + n.w)) + 80
    const maxY = Math.max(...nodes.map((n) => n.y + (n.data?.h ?? 400))) + 80
    const k = Math.min(el.clientWidth / maxX, el.clientHeight / maxY)
    gsap.to(view.current, { x: 20, y: 20, k, duration: 0.6, ease: 'power3.inOut', onUpdate: apply })
  }, [nodes, apply])

  useLayoutEffect(() => {
    apply()
  }, [apply])

  // entrée : la vue part de loin et s'approche, les éléments se posent
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !win.current) return
    const ctx = gsap.context(() => {
      gsap.from(win.current, { scale: 0.92, y: 24, opacity: 0, duration: 0.6, ease: 'expo.out', delay: 0.1, clearProps: 'transform' })
      gsap.from('[data-node]', { opacity: 0, scale: 0.7, y: 40, duration: 0.7, ease: 'back.out(1.6)', stagger: 0.03, delay: 0.45 })
      const v = view.current
      const end = { ...v }
      Object.assign(v, { k: end.k * 0.6, x: end.x + 200, y: end.y + 120 })
      apply()
      gsap.to(v, { ...end, duration: 1.4, ease: 'expo.out', delay: 0.4, onUpdate: apply })
    }, win)
    return () => ctx.revert()
  }, [apply])

  // déplacement du tableau (glisser le fond) + zoom molette / pincement
  useEffect(() => {
    const el = board.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * 0.0022), e.clientX - r.left, e.clientY - r.top)
      else {
        view.current.x -= e.deltaX
        view.current.y -= e.deltaY
        apply()
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [apply, zoomAt])

  const startPan = (e: React.PointerEvent) => {
    if (e.target !== e.currentTarget && !(e.target as HTMLElement).dataset.pan) return
    const sx = e.clientX
    const sy = e.clientY
    const v0 = { ...view.current }
    board.current!.dataset.grabbing = ''
    const move = (ev: PointerEvent) => {
      view.current.x = v0.x + ev.clientX - sx
      view.current.y = v0.y + ev.clientY - sy
      apply()
    }
    const up = () => {
      delete board.current!.dataset.grabbing
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
    }
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
  }

  // déplacement d'un élément (coordonnées monde = écran / échelle).
  // Une zone (frame) reste au fond et emmène avec elle les éléments posés dessus, comme dans Miro.
  const startDrag = (id: string, e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('a')) return
    e.stopPropagation()
    const node = nodes.find((n) => n.id === id)!
    const isFrame = node.kind === 'frame'
    const inside = (n: Node) =>
      n.id !== id && n.kind !== 'frame' && n.x >= node.x && n.x < node.x + node.w && n.y >= node.y && n.y < node.y + (node.data?.h ?? 0)
    const moving = [node, ...(isFrame ? nodes.filter(inside) : [])]
    const els = moving.map((n) => world.current!.querySelector<HTMLElement>(`[data-id="${CSS.escape(n.id)}"]`)!)
    const sx = e.clientX
    const sy = e.clientY
    if (!isFrame) els[0].style.zIndex = String(++top.current)
    els[0].dataset.dragging = ''
    let dx = 0
    let dy = 0
    const move = (ev: PointerEvent) => {
      dx = (ev.clientX - sx) / view.current.k
      dy = (ev.clientY - sy) / view.current.k
      moving.forEach((n, i) => {
        els[i].style.left = `${n.x + dx}px`
        els[i].style.top = `${n.y + dy}px`
      })
    }
    const up = () => {
      delete els[0].dataset.dragging
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      const ids = new Set(moving.map((n) => n.id))
      setNodes((ns) => ns.map((n) => (ids.has(n.id) ? { ...n, x: n.x + dx, y: n.y + dy } : n)))
    }
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
  }

  // clavier
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ('locked' in document.documentElement.dataset) return
      const el = board.current
      const cx = (el?.clientWidth ?? 0) / 2
      const cy = (el?.clientHeight ?? 0) / 2
      if (e.key === 'Escape') go('/my-works')
      else if (e.key === '+' || e.key === '=') zoomAt(1.25, cx, cy, true)
      else if (e.key === '-') zoomAt(0.8, cx, cy, true)
      else if (e.key === '0' || e.key === 'f') fit()
      else if (e.key === 't') document.querySelector<HTMLButtonElement>('[class*=_zoombar_] [aria-label^="Switch to"]')?.click()
      else return
      e.preventDefault()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [zoomAt, fit])

  const minimize = () => {
    const el = win.current
    if (!el || prefersReducedMotion()) return go('/my-works')
    minimized.current = true
    gsap.to(el, { scaleX: 0.12, scaleY: 0.04, y: innerHeight * 0.45, opacity: 0, duration: 0.55, ease: 'power3.in', transformOrigin: '50% 100%', onComplete: () => go('/my-works') })
  }

  const center = () => {
    const el = board.current!
    return [el.clientWidth / 2, el.clientHeight / 2] as const
  }

  return (
    <Page
      className={s.page}
      terminal
      onExit={() =>
        minimized.current || prefersReducedMotion() || !win.current
          ? undefined
          : new Promise<void>((resolve) => void gsap.to(win.current, { scale: 0.94, opacity: 0, duration: 0.28, ease: 'power2.in', onComplete: resolve }))
      }
    >
      <DualBack app="jiro" />
      <MacWindow
        ref={win}
        title="jiro — ~/my-works/draft · when I’m bored"
        zoomed={zoomed}
        onZoom={() => setZoomed((z) => !z)}
        onClose={() => go('/my-works')}
        onMinimize={minimize}
      >
        <div ref={board} className={s.board} style={{ backgroundImage: tile }} data-dark={dark || undefined} onPointerDown={startPan} data-lenis-prevent>
          <div ref={world} className={s.world} data-pan>
            {nodes.map((n) => (
              <div
                key={n.id}
                className={`${s.node} ${s[n.kind]}`}
                data-node
                data-id={n.id}
                style={{ left: n.x, top: n.y, width: n.w, rotate: n.r ? `${n.r}deg` : undefined }}
                onPointerDown={(e) => startDrag(n.id, e)}
              >
                <NodeBody node={n} />
              </div>
            ))}
          </div>

          {/* barre de zoom façon Miro */}
          <div className={s.zoombar} onPointerDown={(e) => e.stopPropagation()}>
            <button aria-label="Zoom out" onClick={() => zoomAt(0.8, ...center(), true)}>
              <MinusIcon />
            </button>
            <span>{zoomPct}%</span>
            <button aria-label="Zoom in" onClick={() => zoomAt(1.25, ...center(), true)}>
              <PlusIcon />
            </button>
            <i />
            <button aria-label="Fit to screen" title="fit (0)" onClick={fit}>
              <ArrowsOutCardinalIcon />
            </button>
            <i />
            <button
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={theme === 'dark' ? 'paper (T)' : 'night (T)'}
              onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
          <p className={s.hint}>drag to move · ⌘ + scroll to zoom · esc to leave</p>
        </div>
      </MacWindow>
    </Page>
  )
}

function NodeBody({ node }: { node: Node }): ReactNode {
  const d = node.data
  switch (node.kind) {
    case 'title':
      return (
        <div className={s.titleInner}>
          <Logo className={s.titleLogo} />
          <h1>draft/</h1>
          <p>when I’m bored — open source, side projects, drawings and posters. Nothing serious, everything sincere.</p>
        </div>
      )
    case 'frame':
      return (
        <div className={s.frameInner} style={{ height: d.h }}>
          <span className={s.frameLabel}>{d.label}</span>
          {d.desc && <p className={s.frameDesc}>{d.desc}</p>}
        </div>
      )
    case 'sticky':
      return (
        <div className={s.stickyInner} data-color={d.color}>
          {d.text}
        </div>
      )
    case 'repo':
      return (
        <div className={s.repoInner}>
          <GithubLogoIcon className={s.repoIcon} weight="fill" />
          <p className={s.repoName}>{d.name}</p>
          <p className={s.repoNote}>{d.note}</p>
          <div className={s.repoFoot}>
            <span>{d.lang}</span>
            <a href={d.url} target="_blank" rel="noreferrer" onPointerDown={(e) => e.stopPropagation()}>
              open ↗
            </a>
          </div>
        </div>
      )
    case 'image':
      return (
        <figure className={s.imageInner}>
          {/* pas de loading="lazy" : le tableau est déplacé par une transformation CSS, le navigateur
              croit les images hors écran et ne les charge jamais */}
          <img src={d.src} alt={d.label} draggable={false} decoding="async" style={{ aspectRatio: d.ratio }} />
          <figcaption>{d.label}</figcaption>
        </figure>
      )
  }
}
