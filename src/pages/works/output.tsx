import type { ReactNode } from 'react'
import { categories, type WorkCategory } from '@/content/works'
import { papers } from '@/content/papers'
import { logoAscii } from '@/features/terminal/ascii'
import s from '@/features/terminal/Terminal.module.scss'
import { openCommand } from './shell'

/**
 * What jksh prints. The outputs are functions evaluated once, when printed — not components:
 * a printed line must not re-render (and change) every time the user types.
 */

const loadedAt = Date.now()

/** jonathan@gaius my-works % */
export const Prompt = ({ dir = 'my-works' }: { dir?: string }) => (
  <>
    <span className={s.host}>jonathan@gaius</span> <span className={s.dir}>{dir}</span> <span className={s.sigil}>%</span>{' '}
  </>
)

/** a clickable folder: its command types itself into the shell */
export function DirLink({ cat, onRun }: { cat: WorkCategory; onRun: (cmd: string) => void }) {
  return (
    <button
      className={s.dirLink}
      data-cursor="hover"
      onClick={(e) => {
        e.stopPropagation()
        onRun(openCommand(cat))
      }}
    >
      {cat.dir}
      {cat.featured && <span className={s.featured}>{cat.featured}</span>}
    </button>
  )
}

/** `ls` / `ls -la` */
export const ls = (long: boolean, onRun: (cmd: string) => void): ReactNode =>
  long ? (
    <>
      <span className={s.dimText}>total {categories.length}</span>
      {categories.map((c) => (
        <span key={c.slug} className={s.lsLong}>
          <span className={s.dimText}>drwxr-xr-x jonathan staff </span>
          <DirLink cat={c} onRun={onRun} />
          <span className={s.dimText}> {c.title}</span>
        </span>
      ))}
    </>
  ) : (
    <span className={s.lsRow}>
      {categories.map((c) => (
        <DirLink key={c.slug} cat={c} onRun={onRun} />
      ))}
    </span>
  )

const HELP: [string, string][] = [
  ['ls [-la]', 'list the folders'],
  ['tree', 'show the folder tree'],
  ['python ./smolbrain', 'my deep learning library — replays of real runs'],
  ['paragraph ./paragraph', 'my programming language — write and run it here'],
  ['jvim ./web-app', 'open the web & app projects in the editor'],
  ['jigma ./ui-ux', 'open the UI/UX & graphic work in the design tool'],
  ['jiro ./draft', 'open the whiteboard — side projects & open source'],
  ['cd <folder>', 'open a folder — smolbrain, paragraph, ai, web-app, ui-ux, draft'],
  ['cat <folder>/README.md', 'read about a folder'],
  ['logo [size]', 'draw the .Ꝁ monogram in ASCII'],
  ['logo --full', 'draw the full logo (.Ꝁ Jonathan Gaius)'],
  ['whoami', 'who is behind this'],
  ['neofetch', 'system information'],
  ['clear', 'clear the screen (ctrl+l)'],
  ['exit', 'leave the terminal (esc)'],
]

export const help = (): ReactNode => (
  <span className={s.help}>
    {HELP.map(([c, d]) => (
      <span key={c} className={s.helpRow}>
        <span className={s.helpCmd}>{c}</span>
        <span className={s.dimText}>{d}</span>
      </span>
    ))}
    <span className={s.dimText}>tab completes · ↑↓ history · or just click a folder</span>
  </span>
)

export const neofetch = (): ReactNode => {
  const art = logoAscii(22)
  const up = Math.max(1, Math.round((Date.now() - loadedAt) / 60000))
  const info: [string, string][] = [
    ['OS', 'JK-OS 1.0 (paper edition)'],
    ['Host', 'portfolio — React 19 · Vite'],
    ['Shell', 'jksh 0.1'],
    ['Uptime', `${up} min`],
    ['Theme', `${document.documentElement.dataset.theme}`],
    ['Fonts', 'JetBrains Mono, Cormorant'],
    ['Papers', `${papers.length} published`],
    ['Works', `${categories.length} folders`],
  ]
  return (
    <span className={s.neofetch}>
      <pre className={s.asciiSmall}>{art.join('\n')}</pre>
      <span className={s.neoInfo}>
        <span className={s.neoTitle}>jonathan@gaius</span>
        <span className={s.dimText}>--------------</span>
        {info.map(([k, v]) => (
          <span key={k}>
            <span className={s.neoKey}>{k}</span>: {v}
          </span>
        ))}
      </span>
    </span>
  )
}

/** a boot line: "[ ok ]" in green */
export const bootLine = (l: string): ReactNode => (
  <span>
    {l.startsWith('[ ok ]') ? (
      <>
        <span className={s.ok}>[ ok ]</span>
        {l.slice(6)}
      </>
    ) : (
      l
    )}
  </span>
)
