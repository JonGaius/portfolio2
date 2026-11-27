import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, type MotionValue } from 'framer-motion'
import {
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  ArrowsOutIcon,
  CaretLeftIcon,
  CaretRightIcon,
  XIcon,
  FrameCornersIcon,
  HandIcon,
  ImageSquareIcon,
  MoonIcon,
  NavigationArrowIcon,
  SunIcon,
  TextTIcon,
} from '@phosphor-icons/react'
import { Page } from '../components/Page'
import { DualBack } from '../components/DualBack'
import { Logo } from '../components/Logo'
import { useEnterLock } from '../lib/lock'
import { useTheme } from '../lib/theme'
import { uiuxProjects } from '../data/uiux'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import s from './WorkUiux.module.scss'

/** navigue en passant par l'orchestrateur de liens */
function go(to: string) {
  const a = document.createElement('a')
  a.href = to
  a.hidden = true
  document.body.appendChild(a)
  a.click()
  a.remove()
}

// ───────── calques : chaque élément de la toile s'enregistre (position, rotation, taille)
type Layer = { id: string; name: string; x: MotionValue<number>; y: MotionValue<number>; rotate: MotionValue<number>; el: HTMLElement | null }
type Ctx = {
  selected: string | null
  select: (id: string | null) => void
  register: (l: Layer) => () => void
  canvas: React.RefObject<HTMLDivElement | null>
  /** mémorise l'état d'un calque avant de le modifier (pour ⌘Z) */
  record: (id: string) => void
  /** ouvre l'image d'un calque en grand */
  open: (id: string) => void
}
const CanvasCtx = createContext<Ctx | null>(null)
const useCanvas = () => useContext(CanvasCtx)!

/** emplacements libres (en % de la zone) selon le nombre d'images — composition de carnet, pas une grille */
const SLOTS: Record<number, { l: number; t: number; w: number; r: number }[]> = {
  1: [{ l: 18, t: 6, w: 52, r: -2 }],
  2: [
    { l: 6, t: 10, w: 38, r: -3 },
    { l: 50, t: 0, w: 40, r: 2.5 },
  ],
  3: [
    { l: 2, t: 14, w: 40, r: -2.5 },
    { l: 46, t: 0, w: 22, r: 3 },
    { l: 70, t: 22, w: 26, r: -1.5 },
  ],
  4: [
    { l: 2, t: 8, w: 20, r: -3 },
    { l: 26, t: 0, w: 20, r: 1.5 },
    { l: 52, t: 12, w: 20, r: -1 },
    { l: 77, t: 2, w: 20, r: 2.5 },
  ],
  5: [
    { l: 0, t: 4, w: 30, r: -2.5 },
    { l: 35, t: 0, w: 28, r: 1.5 },
    { l: 68, t: 8, w: 30, r: -1 },
    { l: 12, t: 54, w: 32, r: 2 },
    { l: 54, t: 50, w: 34, r: -2 },
  ],
  6: [
    { l: 0, t: 6, w: 28, r: -2 },
    { l: 34, t: 0, w: 22, r: 2.5 },
    { l: 62, t: 4, w: 22, r: -1.5 },
    { l: 4, t: 54, w: 30, r: 1.5 },
    { l: 40, t: 50, w: 26, r: -2.5 },
    { l: 72, t: 56, w: 26, r: 2 },
  ],
  8: [
    { l: 0, t: 6, w: 23, r: -2 },
    { l: 25.5, t: 0, w: 23, r: 1.5 },
    { l: 51, t: 8, w: 23, r: -1 },
    { l: 76.5, t: 2, w: 23, r: 2 },
    { l: 2, t: 52, w: 23, r: 1.5 },
    { l: 27.5, t: 58, w: 23, r: -2 },
    { l: 53, t: 50, w: 23, r: 2.5 },
    { l: 77, t: 56, w: 23, r: -1.5 },
  ],
}
const slotsFor = (n: number) =>
  SLOTS[n] ?? Array.from({ length: n }, (_, i) => ({ l: (i % 4) * 25 + 1, t: Math.floor(i / 4) * 55 + (i % 2) * 8, w: 22, r: (i % 3) - 1.5 }))

/**
 * ~/my-works/ui-ux — on a ouvert « jigma ».
 * Fenêtre macOS façon Figma : barre d'outils, calques à gauche, propriétés à droite,
 * toile en carnet (papier blanc / ardoise). Chaque élément se déplace et pivote.
 */
export default function WorkUiux() {
  useEnterLock('work-uiux', 1.3)
  const win = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const [zoomed, setZoomed] = useState(false)
  const minimized = useRef(false)
  const [selected, setSelected] = useState<string | null>(null)
  const layers = useRef(new Map<string, Layer>())
  const [, force] = useState(0)
  const { theme, toggle: toggleTheme } = useTheme()
  // aperçu plein cadre : id de calque « slug:imgN »
  const [preview, setPreview] = useState<string | null>(null)
  const [openPage, setOpenPage] = useState<string | null>(uiuxProjects[0]?.slug ?? null)
  // le projet du calque sélectionné se déplie dans la liste
  useEffect(() => {
    if (selected) setOpenPage(selected.split(':')[0])
  }, [selected])
  const parseImg = (id: string | null) => {
    if (!id || !id.includes(':img')) return null
    const [slug, n] = id.split(':img')
    const project = uiuxProjects.find((p) => p.slug === slug)
    const i = Number(n)
    return project && project.images[i]?.src ? { project, i } : null
  }
  const open = useCallback((id: string) => parseImg(id) && setPreview(id), [])
  const step = (d: number) => {
    const cur = parseImg(preview)
    if (!cur) return
    const imgs = cur.project.images
    let j = cur.i
    for (let k = 0; k < imgs.length; k++) {
      j = (j + d + imgs.length) % imgs.length
      if (imgs[j].src) break
    }
    setPreview(`${cur.project.slug}:img${j}`)
    setSelected(`${cur.project.slug}:img${j}`)
  }

  const register = useCallback((l: Layer) => {
    layers.current.set(l.id, l)
    force((n) => n + 1)
    return () => void layers.current.delete(l.id)
  }, [])

  const quit = useCallback(() => go('/my-works'), [])
  const minimize = useCallback(() => {
    const el = win.current
    if (!el || prefersReducedMotion()) return go('/my-works')
    minimized.current = true
    gsap.to(el, { scaleX: 0.12, scaleY: 0.04, y: innerHeight * 0.45, opacity: 0, duration: 0.55, ease: 'power3.in', transformOrigin: '50% 100%', onComplete: () => go('/my-works') })
  }, [])

  // ouverture de l'app
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !win.current) return
    const ctx = gsap.context(() => {
      gsap.from(win.current, { scale: 0.92, y: 24, opacity: 0, duration: 0.6, ease: 'expo.out', delay: 0.1, clearProps: 'transform' })
      gsap.from('[data-panel]', { opacity: 0, duration: 0.4, stagger: 0.08, delay: 0.45 })
    }, win)
    return () => ctx.revert()
  }, [])

  // clavier : esc → retour, R → remet l'élément sélectionné à sa place
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ('locked' in document.documentElement.dataset) return
      const mod = e.metaKey || e.ctrlKey
      if (preview) {
        if (e.key === 'Escape') setPreview(null)
        else if (e.key === 'ArrowRight') step(1)
        else if (e.key === 'ArrowLeft') step(-1)
        else return
        return e.preventDefault()
      }
      if (e.key === 'Enter' && selected && parseImg(selected)) setPreview(selected)
      else if (mod && (e.key === 'z' || e.key === 'Z')) e.shiftKey ? redo() : undo()
      else if (mod && (e.key === 'y' || e.key === 'Y')) redo()
      else if (e.key === 'Escape') selected ? setSelected(null) : quit()
      else if ((e.key === 'r' || e.key === 'R') && selected) resetLayer(selected)
      else return
      e.preventDefault()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  // ───────── historique : ⌘Z / Ctrl+Z annule, ⌘⇧Z / Ctrl+Y rétablit
  type Snap = { id: string; x: number; y: number; r: number }
  const undoStack = useRef<Snap[]>([])
  const redoStack = useRef<Snap[]>([])
  const snap = (id: string): Snap | null => {
    const l = layers.current.get(id)
    return l ? { id, x: l.x.get(), y: l.y.get(), r: l.rotate.get() } : null
  }
  const record = useCallback((id: string) => {
    const sn = snap(id)
    if (!sn) return
    undoStack.current.push(sn)
    if (undoStack.current.length > 100) undoStack.current.shift()
    // au relâchement : un simple clic (rien n'a bougé) ne laisse pas d'entrée vide dans l'historique
    const settle = () => {
      removeEventListener('pointerup', settle)
      requestAnimationFrame(() => {
        const now = snap(id)
        const top = undoStack.current[undoStack.current.length - 1]
        if (now && top === sn && Math.abs(now.x - sn.x) + Math.abs(now.y - sn.y) + Math.abs(now.r - sn.r) < 0.5) undoStack.current.pop()
        else redoStack.current = []
      })
    }
    addEventListener('pointerup', settle)
  }, [])

  /** anime un calque vers un état donné */
  const animateTo = (id: string, target: { x: number; y: number; r: number }) => {
    const l = layers.current.get(id)
    if (!l) return
    const pairs: [MotionValue<number>, number][] = [
      [l.x, target.x],
      [l.y, target.y],
      [l.rotate, target.r],
    ]
    pairs.forEach(([mv, to]) => {
      const o = { v: mv.get() }
      gsap.to(o, { v: to, duration: 0.55, ease: 'expo.out', overwrite: true, onUpdate: () => mv.set(o.v) })
    })
  }

  const undo = () => {
    const prev = undoStack.current.pop()
    if (!prev) return
    const now = snap(prev.id)
    if (now) redoStack.current.push(now)
    setSelected(prev.id)
    animateTo(prev.id, prev)
  }
  const redo = () => {
    const next = redoStack.current.pop()
    if (!next) return
    const now = snap(next.id)
    if (now) undoStack.current.push(now)
    setSelected(next.id)
    animateTo(next.id, next)
  }

  const resetLayer = (id: string) => {
    const l = layers.current.get(id)
    if (!l) return
    record(id)
    ;[l.x, l.y, l.rotate].forEach((mv) => {
      const o = { v: mv.get() }
      gsap.to(o, { v: 0, duration: 0.6, ease: 'elastic.out(1, 0.6)', onUpdate: () => mv.set(o.v) })
    })
  }

  const scrollTo = (slug: string) => {
    const sec = canvas.current?.querySelector<HTMLElement>(`[data-section="${slug}"]`)
    if (sec && canvas.current) canvas.current.scrollTo({ top: sec.offsetTop - 24, behavior: 'smooth' })
  }

  const sel = selected ? layers.current.get(selected) : undefined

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
      <DualBack app="jigma" />
      <CanvasCtx.Provider value={{ selected, select: setSelected, register, canvas, record, open }}>
        <div ref={win} className={s.window} data-zoomed={zoomed || undefined}>
          {/* barre de titre macOS */}
          <div className={s.titlebar} onDoubleClick={() => setZoomed((z) => !z)}>
            <div className={s.lights}>
              <button className={s.red} aria-label="Close jigma" title="close" onClick={quit} />
              <button className={s.yellow} aria-label="Minimize" title="minimize" onClick={minimize} />
              <button className={s.green} aria-label="Zoom" title="zoom" onClick={() => setZoomed((z) => !z)} />
            </div>
            <p className={s.winTitle}>jigma — ~/my-works/ui-ux</p>
            <button className={s.backBtn} onClick={quit} title="back to the terminal (esc)">
              <ArrowLeftIcon /> cd .. <kbd>esc</kbd>
            </button>
          </div>

          {/* barre d'outils */}
          <div className={s.toolbar} data-panel>
            <div className={s.tools}>
              {/* l'app porte le monogramme .Ꝁ — pas de logo tiers */}
              <Logo className={s.logo} aria-hidden />
              <span className={`${s.tool} ${s.toolOn}`} title="Move (V)">
                <NavigationArrowIcon weight="fill" />
              </span>
              <span className={s.tool} title="Frame (F)">
                <FrameCornersIcon />
              </span>
              <span className={s.tool} title="Text (T)">
                <TextTIcon />
              </span>
              <span className={s.tool} title="Hand (H)">
                <HandIcon />
              </span>
            </div>
            <p className={s.docName}>
              ui-ux <span>/ drafts</span>
            </p>
            <div className={s.toolsRight}>
              <button
                className={s.themeBtn}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
              >
                {theme === 'dark' ? <MoonIcon /> : <SunIcon />} {theme === 'dark' ? 'slate' : 'paper'}
              </button>
              <span className={s.zoom}>100%</span>
            </div>
          </div>

          <div className={s.workspace}>
            {/* calques */}
            <aside className={s.layers} data-panel>
              <p className={s.panelHead}>Pages</p>
              {uiuxProjects.map((p) => (
                <div key={p.slug} className={s.page2}>
                  <button
                    className={s.pageBtn}
                    data-open={openPage === p.slug || undefined}
                    onClick={() => {
                      scrollTo(p.slug)
                      setOpenPage((o) => (o === p.slug ? null : p.slug))
                    }}
                  >
                    <FrameCornersIcon className={s.frameIcon} /> {p.title}
                    <span className={s.pageCount}>{p.images.length}</span>
                  </button>
                  {openPage === p.slug && (
                  <ul>
                    {[`${p.slug}:title`, ...p.images.map((_, i) => `${p.slug}:img${i}`)].map((id) => (
                      <li key={id}>
                        <button
                          className={s.layerBtn}
                          data-on={selected === id || undefined}
                          onClick={() => {
                            scrollTo(p.slug)
                            setSelected(id)
                          }}
                        >
                          {id.endsWith(':title') ? <TextTIcon /> : <ImageSquareIcon />}{' '}
                          {id.endsWith(':title') ? 'title' : p.images[Number(id.split(':img')[1])].label}
                        </button>
                      </li>
                    ))}
                  </ul>
                  )}
                </div>
              ))}
            </aside>

            {/* toile */}
            <div ref={canvas} className={s.canvas} data-lenis-prevent onPointerDown={(e) => e.target === e.currentTarget && setSelected(null)}>
              <div className={s.sheet} onPointerDown={(e) => e.target === e.currentTarget && setSelected(null)}>
                {uiuxProjects.map((p, i) => (
                  <Section key={p.slug} index={i} project={p} />
                ))}
                <p className={s.endNote}>— end of file · drag anything, rotate with the handle · ⌘Z undo · R reset —</p>
              </div>
            </div>

            {/* propriétés */}
            <aside className={s.props} data-panel>
              <p className={s.panelHead}>Design</p>
              {sel ? (
                <>
                  <Props layer={sel} onReset={() => resetLayer(sel.id)} />
                  {parseImg(sel.id) && (
                    <button className={s.viewBtn} onClick={() => setPreview(sel.id)}>
                      <ArrowsOutIcon /> view large <kbd>⏎</kbd>
                    </button>
                  )}
                </>
              ) : <p className={s.empty}>Select a layer on the canvas — then drag it, or rotate it with the handle.</p>}
            </aside>
          </div>
          {/* aperçu en grand */}
          <AnimatePresence>
            {(() => {
              const cur = parseImg(preview)
              if (!cur) return null
              const img = cur.project.images[cur.i]
              const count = cur.project.images.filter((x) => x.src).length
              return (
                <motion.div
                  key="preview"
                  className={s.lightbox}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  onClick={() => setPreview(null)}
                >
                  <motion.figure
                    key={preview}
                    className={s.lbFigure}
                    initial={{ scale: 0.94, opacity: 0, y: 12 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <img src={img.src} alt={img.label} />
                    <figcaption>
                      <span>
                        {cur.project.title} — {img.label}
                      </span>
                      <span className={s.lbCount}>
                        {cur.i + 1} / {cur.project.images.length}
                      </span>
                    </figcaption>
                  </motion.figure>
                  {count > 1 && (
                    <>
                      <button className={`${s.lbNav} ${s.lbPrev}`} aria-label="Previous image" onClick={(e) => (e.stopPropagation(), step(-1))}>
                        <CaretLeftIcon />
                      </button>
                      <button className={`${s.lbNav} ${s.lbNext}`} aria-label="Next image" onClick={(e) => (e.stopPropagation(), step(1))}>
                        <CaretRightIcon />
                      </button>
                    </>
                  )}
                  <button className={s.lbClose} aria-label="Close preview" onClick={() => setPreview(null)}>
                    <XIcon /> <kbd>esc</kbd>
                  </button>
                </motion.div>
              )
            })()}
          </AnimatePresence>
        </div>
      </CanvasCtx.Provider>
    </Page>
  )
}

/** une section = un projet : nom de frame, titre, description, images posées librement */
function Section({ project, index }: { project: (typeof uiuxProjects)[number]; index: number }) {
  const { canvas } = useCanvas()
  const slots = slotsFor(project.images.length)
  const n = project.images.length
  const free = n <= 6 // composition libre jusqu'à 6 images, colonnes au-delà
  const rows = n <= 4 ? 1 : Math.ceil(n / 4)
  // positions verticales en rem (et non en %) : la hauteur du plateau peut ensuite suivre le contenu
  const base = rows * (n <= 4 ? 30 : 26)
  const board = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | null>(null)
  useLayoutEffect(() => {
    const el = board.current
    if (!el || !free) return
    // la hauteur = bas de la carte la plus basse (+ marge) — les écrans de téléphone ne débordent plus
    const measure = () => {
      let max = 0
      el.querySelectorAll<HTMLElement>('[data-slot]').forEach((sl) => (max = Math.max(max, sl.offsetTop + sl.offsetHeight)))
      setHeight(max + 48)
    }
    measure()
    const ro = new ResizeObserver(measure)
    el.querySelectorAll('[data-slot]').forEach((sl) => ro.observe(sl))
    return () => ro.disconnect()
  }, [])
  return (
    <section className={s.section} data-section={project.slug}>
      <p className={s.frameName}>
        <span>#</span> frame {String(index + 1).padStart(2, '0')} — {project.slug}
      </p>
      <Item id={`${project.slug}:title`} name="title" className={s.titleItem}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ root: canvas, once: true, amount: 0.5 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2 className={s.title}>{project.title}</h2>
          <p className={s.desc}>{project.description}</p>
        </motion.div>
      </Item>

      {free ? (
        <div ref={board} className={s.board} style={{ height: height ?? `${base}rem` }}>
          {project.images.map((img, i) => {
            const sl = slots[i]
            return (
              <div key={i} className={s.slot} data-slot style={{ left: `${sl.l}%`, top: `${(sl.t / 100) * base}rem`, width: `${sl.w}%` }}>
                <Card project={project} img={img} i={i} rest={sl.r} delay={i * 0.08} />
              </div>
            )
          })}
        </div>
      ) : (
        // beaucoup d'images : colonnes de tirages, inclinaisons alternées
        <div className={s.flow}>
          {project.images.map((img, i) => (
            <div key={i} className={s.flowItem}>
              <Card project={project} img={img} i={i} rest={TILTS[i % TILTS.length]} delay={(i % 3) * 0.07} />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

const TILTS = [-2.2, 1.6, -0.8, 2.4, -1.6, 0.9]

/** une image de la toile : tombe sur la page au scroll, puis se déplace / pivote */
function Card({ project, img, i, rest, delay }: { project: (typeof uiuxProjects)[number]; img: (typeof uiuxProjects)[number]['images'][number]; i: number; rest: number; delay: number }) {
  const { canvas } = useCanvas()
  return (
    <motion.div
      initial={{ opacity: 0, y: 120, rotate: rest * 5 }}
      whileInView={{ opacity: 1, y: 0, rotate: rest }}
      viewport={{ root: canvas, once: true, amount: 0.2 }}
      transition={{ type: 'spring', stiffness: 90, damping: 14, delay }}
    >
      <Item id={`${project.slug}:img${i}`} name={img.label}>
        <figure className={s.card} data-dark={img.dark || undefined}>
          {img.src ? (
            <img src={img.src} alt={img.label} draggable={false} loading="lazy" style={{ aspectRatio: img.ratio ?? 4 / 3 }} />
          ) : (
            <span className={s.artboard} style={{ aspectRatio: img.ratio ?? 4 / 3 }}>
              {img.label}
            </span>
          )}
          <figcaption>{img.label}</figcaption>
        </figure>
      </Item>
    </motion.div>
  )
}

/** élément de la toile : déplaçable, rotatif via la poignée, sélectionnable */
function Item({ id, name, children, className }: { id: string; name: string; children: ReactNode; className?: string }) {
  const { selected, select, register, record, open } = useCanvas()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotate = useMotionValue(0)
  const ref = useRef<HTMLDivElement>(null)
  const on = selected === id

  useEffect(() => register({ id, name, x, y, rotate, el: ref.current }), [id, name, x, y, rotate, register])

  // rotation : angle entre le centre de l'élément et le pointeur
  const startRotate = (e: React.PointerEvent) => {
    e.stopPropagation()
    e.preventDefault()
    record(id)
    const r = ref.current!.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    const a0 = Math.atan2(e.clientY - cy, e.clientX - cx)
    const r0 = rotate.get()
    const move = (ev: PointerEvent) => {
      let deg = r0 + ((Math.atan2(ev.clientY - cy, ev.clientX - cx) - a0) * 180) / Math.PI
      if (ev.shiftKey) deg = Math.round(deg / 15) * 15 // maj : pas de 15°
      rotate.set(deg)
    }
    const up = () => {
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
    }
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
  }

  return (
    <motion.div
      ref={ref}
      className={`${s.item} ${className ?? ''}`}
      data-selected={on || undefined}
      data-cursor="hover"
      style={{ x, y, rotate }}
      drag
      dragMomentum={false}
      onPointerDown={() => {
        select(id)
        record(id)
      }}
      whileDrag={{ scale: 1.02, zIndex: 20 }}
      onDoubleClick={() => open(id)}
    >
      {children}
      {on && (
        <span className={s.selection} aria-hidden>
          <i className={s.h1} />
          <i className={s.h2} />
          <i className={s.h3} />
          <i className={s.h4} />
          <span className={s.rotHandle} onPointerDown={startRotate} title="rotate (shift: 15°)" />
          <span className={s.nameTag}>{name}</span>
          {id.includes(':img') && (
            <button
              className={s.expand}
              aria-label="View large"
              title="view large (⏎ · double-click)"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation()
                open(id)
              }}
            >
              <ArrowsOutIcon weight="bold" />
            </button>
          )}
        </span>
      )}
    </motion.div>
  )
}

/** panneau Design : valeurs en direct de l'élément sélectionné */
function Props({ layer, onReset }: { layer: Layer; onReset: () => void }) {
  const [v, setV] = useState({ x: layer.x.get(), y: layer.y.get(), r: layer.rotate.get() })
  const [size, setSize] = useState({ w: 0, h: 0 })
  useMotionValueEvent(layer.x, 'change', (x) => setV((o) => ({ ...o, x })))
  useMotionValueEvent(layer.y, 'change', (y) => setV((o) => ({ ...o, y })))
  useMotionValueEvent(layer.rotate, 'change', (r) => setV((o) => ({ ...o, r })))
  useEffect(() => {
    setV({ x: layer.x.get(), y: layer.y.get(), r: layer.rotate.get() })
    const el = layer.el
    if (el) setSize({ w: el.offsetWidth, h: el.offsetHeight })
  }, [layer])
  const f = (n: number) => Math.round(n)
  return (
    <div className={s.propsBody}>
      <p className={s.layerName}>{layer.name}</p>
      <div className={s.grid}>
        <label>
          <span>X</span>
          {f(v.x)}
        </label>
        <label>
          <span>Y</span>
          {f(v.y)}
        </label>
        <label>
          <span>W</span>
          {size.w}
        </label>
        <label>
          <span>H</span>
          {size.h}
        </label>
        <label className={s.wide}>
          <span>↻</span>
          {f(v.r)}°
        </label>
      </div>
      <button className={s.reset} onClick={onReset}>
        <ArrowCounterClockwiseIcon /> reset position <kbd>R</kbd>
      </button>
      <p className={s.undoHint}>
        undo <kbd>⌘Z</kbd> · redo <kbd>⌘⇧Z</kbd>
      </p>
    </div>
  )
}
