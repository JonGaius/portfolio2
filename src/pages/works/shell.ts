import { categories, type WorkCategory } from '@/content/works'

/** jksh — the pure parts of the shell: commands, folders, completion. No React, no DOM. */

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** touch screen: never focus the field ourselves, or the keyboard pops up over the terminal */
const isTouch = () => matchMedia('(hover: none), (pointer: coarse)').matches
export const focusField = (el: HTMLInputElement | null) => {
  if (!isTouch()) el?.focus({ preventScroll: true })
}

/** commands offered by Tab completion */
export const COMMANDS = [
  'help',
  'ls',
  'smolbrain',
  'paragraph',
  'tree',
  'jvim',
  'jigma',
  'jiro',
  'cd',
  'open',
  'cat',
  'logo',
  'whoami',
  'neofetch',
  'clear',
  'pwd',
  'date',
  'echo',
  'history',
  'exit',
]

/** "./ai/", "my-works/ai", "AI" → the ai folder */
export const findDir = (arg = '') => {
  const name = arg
    .replace(/^\.?\/?(my-works\/)?/, '')
    .replace(/\/$/, '')
    .toLowerCase()
  return categories.find((c) => c.slug === name)
}

/** folders that open in their own app rather than with `cd` */
export const APP_FOLDERS = new Set(['smolbrain', 'paragraph', 'web-app', 'ui-ux', 'draft'])

/** the command a folder opens with: its app (smolbrain, paragraph, jvim, jigma, jiro), or `cd` */
export const openCommand = (c: WorkCategory) =>
  c.slug === 'smolbrain'
    ? 'python ./smolbrain'
    : c.slug === 'paragraph'
      ? 'paragraph ./paragraph'
      : c.slug === 'web-app'
        ? 'jvim ./web-app'
        : c.slug === 'ui-ux'
          ? 'jigma ./ui-ux'
          : c.slug === 'draft'
            ? 'jiro ./draft'
            : `cd ${c.dir}`

/** Tab: a single match completes the input, several are listed */
export function complete(input: string): { value: string } | { options: string[] } | null {
  const parts = input.split(/\s+/)
  if (parts.length <= 1) {
    const m = COMMANDS.filter((c) => c.startsWith(parts[0] ?? ''))
    return m.length === 1 ? { value: m[0] + ' ' } : m.length > 1 ? { options: m } : null
  }
  const last = parts[parts.length - 1].replace(/^\.\//, '')
  const m = categories.filter((c) => c.dir.startsWith(last))
  return m.length === 1 ? { value: [...parts.slice(0, -1), m[0].dir].join(' ') } : m.length > 1 ? { options: m.map((c) => c.dir) } : null
}
