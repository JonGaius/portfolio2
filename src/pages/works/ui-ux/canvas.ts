import { createContext, useContext, type RefObject } from 'react'
import type { MotionValue } from 'framer-motion'
import { uiuxProjects } from '@/content/uiux'

export type Project = (typeof uiuxProjects)[number]
export type ProjectImage = Project['images'][number]

/** an element of the canvas: it registers its position, rotation and node */
export type Layer = {
  id: string
  name: string
  x: MotionValue<number>
  y: MotionValue<number>
  rotate: MotionValue<number>
  el: HTMLElement | null
}

/** what canvas elements share with the app */
export type CanvasApi = {
  selected: string | null
  select: (id: string | null) => void
  register: (l: Layer) => () => void
  canvas: RefObject<HTMLDivElement | null>
  /** remembers a layer's state before it changes (for ⌘Z) */
  record: (id: string) => void
  /** opens a layer's image full size */
  open: (id: string) => void
}

export const CanvasCtx = createContext<CanvasApi | null>(null)

export function useCanvas() {
  const ctx = useContext(CanvasCtx)
  if (!ctx) throw new Error('useCanvas must be used inside <CanvasCtx.Provider>')
  return ctx
}

/** layer ids: "slug:title" and "slug:imgN" */
export const titleId = (slug: string) => `${slug}:title`
export const imageId = (slug: string, i: number) => `${slug}:img${i}`

/** "slug:imgN" → its project and image index (null for a title or an image without a file) */
export function parseImg(id: string | null) {
  if (!id || !id.includes(':img')) return null
  const [slug, n] = id.split(':img')
  const project = uiuxProjects.find((p) => p.slug === slug)
  const i = Number(n)
  return project && project.images[i]?.src ? { project, i } : null
}
