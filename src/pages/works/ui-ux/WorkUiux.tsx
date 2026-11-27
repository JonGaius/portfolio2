import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeftIcon } from '@phosphor-icons/react'
import { Page } from '@/features/navigation/Page'
import { DualBack } from '@/features/app-window/DualBack'
import { useAppWindow, windowIn } from '@/features/app-window/useAppWindow'
import { useEnterLock } from '@/features/navigation/lock'
import { uiuxProjects } from '@/content/uiux'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { CanvasCtx, imageId, parseImg, type Layer } from './canvas'
import { useLayerHistory } from './useLayerHistory'
import { Toolbar } from './Toolbar'
import { LayersPanel } from './LayersPanel'
import { Section } from './Section'
import { PropsPanel } from './PropsPanel'
import { Lightbox } from './Lightbox'
import s from './WorkUiux.module.scss'

/**
 * ~/my-works/ui-ux — "jigma" is open.
 * A Figma-like macOS window: tool bar, layers on the left, properties on the right,
 * a sketchbook canvas (white paper / slate). Every element moves and rotates.
 *
 *   canvas.ts          layers, the canvas context, layer ids
 *   layout.ts          where images land on a board
 *   useLayerHistory.ts undo / redo / reset
 *   Section, Card, Item         the canvas
 *   Toolbar, LayersPanel, PropsPanel, Lightbox   the interface
 */
export default function WorkUiux() {
  useEnterLock('work-uiux', 1.3)
  const { win, zoomed, toggleZoom, close, minimize, onExit } = useAppWindow()
  const canvas = useRef<HTMLDivElement>(null)
  const layers = useRef(new Map<string, Layer>())
  const [, forceRender] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  /** full-size preview: a layer id "slug:imgN" */
  const [preview, setPreview] = useState<string | null>(null)
  const [openPage, setOpenPage] = useState<string | null>(uiuxProjects[0]?.slug ?? null)
  const history = useLayerHistory(layers, setSelected)

  // the selected layer's project unfolds in the list
  useEffect(() => {
    if (selected) setOpenPage(selected.split(':')[0])
  }, [selected])

  const register = useCallback((l: Layer) => {
    layers.current.set(l.id, l)
    forceRender((n) => n + 1)
    return () => void layers.current.delete(l.id)
  }, [])
  const open = useCallback((id: string) => parseImg(id) && setPreview(id), [])

  /** previous / next image of the previewed project (images without a file are skipped) */
  const step = (d: number) => {
    const cur = parseImg(preview)
    if (!cur) return
    const imgs = cur.project.images
    let j = cur.i
    for (let k = 0; k < imgs.length; k++) {
      j = (j + d + imgs.length) % imgs.length
      if (imgs[j].src) break
    }
    const id = imageId(cur.project.slug, j)
    setPreview(id)
    setSelected(id)
  }

  const scrollToProject = (slug: string) => {
    const sec = canvas.current?.querySelector<HTMLElement>(`[data-section="${slug}"]`)
    if (sec && canvas.current) canvas.current.scrollTo({ top: sec.offsetTop - 24, behavior: 'smooth' })
  }

  // opening
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !win.current) return
    const ctx = gsap.context(() => {
      windowIn(win.current)
      gsap.from('[data-panel]', { opacity: 0, duration: 0.4, stagger: 0.08, delay: 0.45 })
    }, win)
    return () => ctx.revert()
  }, [win])

  // keyboard: esc back, ⏎ preview, ← → in the preview, ⌘Z / ⌘⇧Z / ctrl+Y, R reset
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
      else if (mod && (e.key === 'z' || e.key === 'Z')) e.shiftKey ? history.redo() : history.undo()
      else if (mod && (e.key === 'y' || e.key === 'Y')) history.redo()
      else if (e.key === 'Escape') selected ? setSelected(null) : close()
      else if ((e.key === 'r' || e.key === 'R') && selected) history.reset(selected)
      else return
      e.preventDefault()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const deselect = (e: React.PointerEvent) => e.target === e.currentTarget && setSelected(null)

  return (
    <Page className={s.page} terminal onExit={onExit}>
      <DualBack app="jigma" />
      <CanvasCtx.Provider value={{ selected, select: setSelected, register, canvas, record: history.record, open }}>
        <div ref={win} className={s.window} data-zoomed={zoomed || undefined}>
          {/* macOS title bar */}
          <div className={s.titlebar} onDoubleClick={toggleZoom}>
            <div className={s.lights}>
              <button className={s.red} aria-label="Close jigma" title="close" onClick={close} />
              <button className={s.yellow} aria-label="Minimize" title="minimize" onClick={minimize} />
              <button className={s.green} aria-label="Zoom" title="zoom" onClick={toggleZoom} />
            </div>
            <p className={s.winTitle}>jigma — ~/my-works/ui-ux</p>
            <button className={s.backBtn} onClick={close} title="back to the terminal (esc)">
              <ArrowLeftIcon /> cd .. <kbd>esc</kbd>
            </button>
          </div>

          <Toolbar />

          <div className={s.workspace}>
            <LayersPanel
              selected={selected}
              openPage={openPage}
              onTogglePage={(slug) => {
                scrollToProject(slug)
                setOpenPage((o) => (o === slug ? null : slug))
              }}
              onSelectLayer={(slug, id) => {
                scrollToProject(slug)
                setSelected(id)
              }}
            />

            {/* the canvas */}
            <div ref={canvas} className={s.canvas} data-lenis-prevent onPointerDown={deselect}>
              <div className={s.sheet} onPointerDown={deselect}>
                {uiuxProjects.map((p, i) => (
                  <Section key={p.slug} index={i} project={p} />
                ))}
                <p className={s.endNote}>— end of file · drag anything, rotate with the handle · ⌘Z undo · R reset —</p>
              </div>
            </div>

            <PropsPanel layer={selected ? layers.current.get(selected) : undefined} onReset={history.reset} onView={setPreview} />
          </div>

          <Lightbox preview={preview} onClose={() => setPreview(null)} onStep={step} />
        </div>
      </CanvasCtx.Provider>
    </Page>
  )
}
