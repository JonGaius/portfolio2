import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Page } from '../components/Page'
import { TermBar } from '../components/TermBar'
import { TermTree } from '../components/TermTree'
import { useEnterLock } from '../lib/lock'
import { categories, type WorkCategory } from '../data/works'
import { papers } from '../data/papers'
import { collapseToPoint, IDENTITY_ROUTES, isTerminal } from '../lib/terminal'
import { navState } from '../lib/nav'
import { logoAscii, logoFullAscii } from '../lib/ascii'
import { prefersReducedMotion } from '../lib/gsap'
import s from './Works.module.scss'

// ───────── utilitaires
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
/** écran tactile : on ne donne jamais le focus au champ de soi-même, sinon le clavier surgit et cache le terminal */
const isTouch = () => matchMedia('(hover: none), (pointer: coarse)').matches
const focusField = (el: HTMLInputElement | null) => {
  if (!isTouch()) el?.focus({ preventScroll: true })
}
const loadedAt = Date.now()

/** navigue en passant par l'orchestrateur de liens (sortie → transition → entrée) */
function go(to: string) {
  const a = document.createElement('a')
  a.href = to
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  a.remove()
}

const findDir = (arg = '') => {
  const name = arg.replace(/^\.?\/?(my-works\/)?/, '').replace(/\/$/, '').toLowerCase()
  return categories.find((c) => c.slug === name)
}

const COMMANDS = ['help', 'ls', 'tree', 'jvim', 'jigma', 'jiro', 'cd', 'open', 'cat', 'logo', 'whoami', 'neofetch', 'clear', 'pwd', 'date', 'echo', 'history', 'exit']

type Entry = { id: number; node: ReactNode; className?: string }

// ───────── fragments d'affichage
const Prompt = ({ dir = 'my-works' }: { dir?: string }) => (
  <>
    <span className={s.host}>jonathan@gaius</span> <span className={s.dir}>{dir}</span> <span className={s.sigil}>%</span>{' '}
  </>
)

/**
 * my-works — un vrai terminal.
 * Démarrage façon BIOS + logo .Ꝁ en ASCII, puis un shell où l'on tape :
 * help, ls, cd <dossier>, cat README.md, whoami, neofetch, clear, exit…
 * Tab complète, ↑↓ parcourt l'historique, esc sort. Les dossiers restent cliquables.
 */
export default function Works() {
  const [fromOutside] = useState(() => !isTerminal())
  const [fromSub] = useState(() => (navState.prev ?? '').startsWith('/my-works/'))
  useEnterLock('works', fromOutside ? 2.8 : 0.9)

  const [entries, setEntries] = useState<Entry[]>([])
  const [input, setInput] = useState('')
  const [ready, setReady] = useState(false)
  const [history, setHistory] = useState<string[]>([])
  const hIndex = useRef(-1)
  const seq = useRef(0)
  const out = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const alive = useRef(true)
  const typing = useRef(false)
  const readyRef = useRef(false)
  // les nœuds imprimés (dossiers cliquables…) appellent toujours la version courante
  const runTypedRef = useRef<(cmd: string) => void>(() => {})

  const printLine = useCallback((node: ReactNode, className?: string) => {
    if (!alive.current) return
    setEntries((e) => [...e, { id: ++seq.current, node, className }])
  }, [])
  const print = printLine

  // défilement automatique vers la dernière ligne
  useLayoutEffect(() => {
    const el = out.current
    if (el) el.scrollTop = el.scrollHeight
  }, [entries, ready])

  // ───────── sorties réutilisables
  const lsOut = (long = false) =>
    long ? (
      <>
        <span className={s.dimText}>total {categories.length}</span>
        {categories.map((c) => (
          <span key={c.slug} className={s.lsLong}>
            <span className={s.dimText}>drwxr-xr-x  jonathan  staff </span>
            <DirLink cat={c} onRun={(cmd) => runTypedRef.current(cmd)} />
            <span className={s.dimText}>  {c.title}</span>
          </span>
        ))}
      </>
    ) : (
      <span className={s.lsRow}>
        {categories.map((c) => (
          <DirLink key={c.slug} cat={c} onRun={(cmd) => runTypedRef.current(cmd)} />
        ))}
      </span>
    )

  const help = () => (
    <span className={s.help}>
      {[
        ['ls [-la]', 'list the folders'],
        ['tree', 'show the folder tree'],
        ['jvim ./web-app', 'open the web & app projects in the editor'],
        ['jigma ./ui-ux', 'open the UI/UX & graphic work in the design tool'],
        ['jiro ./draft', 'open the whiteboard — side projects & open source'],
        ['cd <folder>', 'open a folder — ai, web-app, ui-ux, draft'],
        ['cat <folder>/README.md', 'read about a folder'],
        ['logo [size]', 'draw the .Ꝁ monogram in ASCII'],
        ['logo --full', 'draw the full logo (.Ꝁ Jonathan Gaius)'],
        ['whoami', 'who is behind this'],
        ['neofetch', 'system information'],
        ['clear', 'clear the screen (ctrl+l)'],
        ['exit', 'leave the terminal (esc)'],
      ].map(([c, d]) => (
        <span key={c} className={s.helpRow}>
          <span className={s.helpCmd}>{c}</span>
          <span className={s.dimText}>{d}</span>
        </span>
      ))}
      <span className={s.dimText}>tab completes · ↑↓ history · or just click a folder</span>
    </span>
  )

  const neofetch = () => {
    const art = logoAscii(22)
    const up = Math.max(1, Math.round((Date.now() - loadedAt) / 60000))
    const theme = document.documentElement.dataset.theme
    const info: [string, string][] = [
      ['OS', 'JK-OS 1.0 (paper edition)'],
      ['Host', 'portfolio — React 19 · Vite'],
      ['Shell', 'jksh 0.1'],
      ['Uptime', `${up} min`],
      ['Theme', `${theme}`],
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

  /** imprime un dessin ASCII ligne par ligne, comme une imprimante */
  const drawAscii = useCallback(
    async (lines: string[]) => {
      typing.current = true // pas de saisie pendant le dessin
      for (const l of lines) {
        print(<span>{l || ' '}</span>, s.asciiLine)
        await sleep(prefersReducedMotion() ? 0 : 18)
      }
      typing.current = false
    },
    [print],
  )

  // ───────── interpréteur
  const run = useCallback(
    (raw: string) => {
      const line = raw.trim()
      print(
        <>
          <Prompt />
          <span className={s.cmd}>{raw}</span>
        </>,
      )
      if (!line) return
      setHistory((h) => [...h, line])
      hIndex.current = -1
      const [cmd, ...args] = line.split(/\s+/)
      const arg = args.join(' ')

      switch (cmd.toLowerCase()) {
        case 'help':
        case '?':
          return print(help())
        case 'ls':
        case 'll':
          return print(lsOut(cmd === 'll' || /-\w*l/.test(arg)))
        case 'jiro':
        case 'miro': {
          if (/draft/.test(arg)) {
            print(<span className={s.dimText}>jiro — opening ./draft…</span>)
            return void setTimeout(() => go('/my-works/draft'), 380)
          }
          return print(<span className={s.err}>{cmd}: try `jiro ./draft` 🙂</span>)
        }
        case 'jigma':
        case 'figma': {
          if (/ui-?ux/.test(arg)) {
            print(<span className={s.dimText}>jigma — opening ./ui-ux…</span>)
            return void setTimeout(() => go('/my-works/ui-ux'), 380)
          }
          return print(<span className={s.err}>{cmd}: try `jigma ./ui-ux` 🙂</span>)
        }
        case 'jvim':
        case 'jcode':
        case 'vim':
        case 'nvim':
        case 'vi': {
          if (/web-app/.test(arg)) {
            print(<span className={s.dimText}>jvim — opening ./web-app…</span>)
            return void setTimeout(() => go('/my-works/web-app'), 380)
          }
          return print(<span className={s.err}>{cmd}: try `jvim ./web-app` 🙂</span>)
        }
        case 'tree':
          return print(<TermTree />)
        case 'cd':
        case 'open': {
          if (!arg || ['..', '~', '/', '../'].includes(arg)) {
            print(<span className={s.dimText}>logout — saving session… [process completed]</span>)
            return void setTimeout(() => go('/'), 450)
          }
          const c = findDir(arg)
          if (!c) return print(<span className={s.err}>cd: no such file or directory: {arg}</span>)
          if (c.slug === 'web-app') return void runTypedRef.current('jvim ./web-app')
          if (c.slug === 'ui-ux') return void runTypedRef.current('jigma ./ui-ux')
          if (c.slug === 'draft') return void runTypedRef.current('jiro ./draft')
          print(<span className={s.dimText}>opening {c.dir}…</span>)
          return void setTimeout(() => go(`/my-works/${c.slug}`), 350)
        }
        case 'cat': {
          if (!arg) return print(<span className={s.err}>cat: missing file operand</span>)
          if (/^readme(\.md)?$/i.test(arg)) return print(<span>{'# my-works\nfour folders, four moods. `ls` to see them.'}</span>, s.pre)
          const c = findDir(arg.replace(/\/?readme(\.md)?$/i, ''))
          if (!c) return print(<span className={s.err}>cat: {arg}: No such file or directory</span>)
          return print(
            <span className={s.readme}>
              <span className={s.readmeTitle}># {c.title}</span>
              <span>{c.readme}</span>
              <span className={s.tags}>{c.tags.map((t) => `#${t}`).join('  ')}</span>
            </span>,
          )
        }
        case 'logo':
        case 'banner': {
          const full = cmd === 'banner' || /--full|-f\b/.test(arg)
          const size = parseInt(arg.replace(/--full|-f\b/, ''), 10)
          // colonnes disponibles dans le terminal (cellule ≈ 0.6 × taille de police)
          const avail = out.current ? Math.floor((out.current.clientWidth - 24) / (parseFloat(getComputedStyle(out.current).fontSize) * 0.6)) : 80
          const cols = Math.min(avail, Number.isFinite(size) ? Math.max(10, size) : full ? 110 : 30)
          drawAscii(full ? logoFullAscii(cols) : logoAscii(cols))
          return
        }
        case 'whoami':
          return print(
            <span>
              Jonathan Gaius KAMBIRE — researcher in medical informatics, engineer, designer.{' '}
              <button className={s.inlineLink} onClick={() => go('/who-am-i')}>
                → ./who-am-i
              </button>
            </span>,
          )
        case 'neofetch':
          return print(neofetch())
        case 'clear':
        case 'cls':
          return setEntries([])
        case 'pwd':
          return print(<span>/home/jonathan/my-works</span>)
        case 'date':
          return print(<span>{new Date().toString()}</span>)
        case 'echo':
          return print(<span>{arg}</span>)
        case 'history':
          return print(<span className={s.pre}>{[...history, line].map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join('\n')}</span>)
        case 'exit':
        case 'logout':
        case 'quit':
          print(<span className={s.dimText}>logout — saving session… [process completed]</span>)
          return void setTimeout(() => go('/'), 450)
        case 'sudo':
          return print(<span className={s.err}>nice try. this incident will be reported. 🙂</span>)
        case 'rm':
          return print(<span className={s.err}>rm: permission denied — the portfolio stays.</span>)
        case 'coffee':
        case 'brew':
          return print(<span>☕ brewing… done. back to work.</span>)
        case 'vim':
        case 'nano':
        case 'emacs':
          return print(<span className={s.dimText}>{cmd}: let's not start that debate here.</span>)
        default: {
          // taper directement un nom de dossier l'ouvre
          const c = findDir(line)
          if (c) {
            print(<span className={s.dimText}>opening {c.dir}…</span>)
            return void setTimeout(() => go(`/my-works/${c.slug}`), 350)
          }
          return print(
            <span className={s.err}>
              jksh: command not found: {cmd} <span className={s.dimText}>— try `help`</span>
            </span>,
          )
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [print, history, drawAscii],
  )

  /** tape une commande dans le champ (visible), puis l'exécute — pour les clics */
  const runTyped = useCallback(
    async (cmd: string) => {
      if (typing.current || !readyRef.current) return
      typing.current = true
      focusField(field.current)
      for (let i = 1; i <= cmd.length; i++) {
        setInput(cmd.slice(0, i))
        await sleep(prefersReducedMotion() ? 0 : 38)
      }
      await sleep(140)
      setInput('')
      typing.current = false
      run(cmd)
    },
    [run],
  )
  runTypedRef.current = runTyped

  // ───────── démarrage
  useEffect(() => {
    alive.current = true
    let live = true // propre à CET effet : un 1er passage StrictMode annulé n'imprime plus rien
    const fast = prefersReducedMotion()
    const t = (ms: number) => sleep(fast ? 0 : ms)
    const print = (node: ReactNode, className?: string) => live && printLine(node, className)
    setEntries([]) // un 1er passage StrictMode a pu imprimer avant d'être annulé
    ;(async () => {
      if (fromSub) {
        const from = (navState.prev ?? '').split('/').pop()
        print(
          <>
            <Prompt dir={from} />
            <span className={s.cmd}>cd ..</span>
          </>,
        )
      } else if (fromOutside) {
        const fromHome = navState.prev === '/'
        if (fromHome) {
          // la ligne de shell vient de monter : elle devient la 1re ligne du terminal
          print(
            <>
              <Prompt dir="~" />
              <span className={s.cmd}>cd ./my-works</span>
            </>,
          )
        }
        await t(fromHome ? 950 : 1050) // le terminal monte / l'écran CRT s'allume
        const boot = [
          'JK-OS 1.0 (tty1) — paper edition',
          '[ ok ] mounting /home/jonathan',
          '[ ok ] loading curiosity.ko',
          '[ ok ] loading creativity.ko',
          '[ ok ] brewing coffee',
          '[ ok ] starting portfolio daemon',
        ]
        for (const l of boot) {
          print(<span>{l.startsWith('[ ok ]') ? <><span className={s.ok}>[ ok ]</span>{l.slice(6)}</> : l}</span>, s.boot)
          await t(90)
        }
        await t(180)
        const art = logoAscii(30)
        for (let i = 0; i < art.length; i++) {
          print(<span>{art[i] || ' '}</span>, s.ascii)
          await t(26)
        }
        await t(120)
      }
      print(
        <span>
          <span className={s.accent}>my-works</span> — four folders, four moods. type <span className={s.helpCmd}>help</span>, or
          pick one:
        </span>,
        s.gap,
      )
      print(lsOut(), s.folders)
      if (!live) return
      readyRef.current = true
      setReady(true)
      focusField(field.current)
    })()
    return () => {
      live = false
      alive.current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // esc depuis n'importe où → sortie
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && ready && !('locked' in document.documentElement.dataset)) {
        e.preventDefault()
        run('exit')
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [ready, run])

  // ───────── champ de saisie
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!ready || typing.current) return e.preventDefault()
    if (e.key === 'Enter') {
      run(input)
      setInput('')
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      if (!history.length) return
      const dir = e.key === 'ArrowUp' ? -1 : 1
      let i = hIndex.current === -1 ? history.length : hIndex.current
      i = Math.min(history.length, Math.max(0, i + dir))
      hIndex.current = i === history.length ? -1 : i
      setInput(i === history.length ? '' : history[i])
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const parts = input.split(/\s+/)
      if (parts.length <= 1) {
        const m = COMMANDS.filter((c) => c.startsWith(parts[0] ?? ''))
        if (m.length === 1) setInput(m[0] + ' ')
        else if (m.length > 1) print(<span className={s.dimText}>{m.join('   ')}</span>)
      } else {
        const last = parts[parts.length - 1].replace(/^\.\//, '')
        const m = categories.filter((c) => c.dir.startsWith(last))
        if (m.length === 1) setInput([...parts.slice(0, -1), m[0].dir].join(' '))
        else if (m.length > 1) print(<span className={s.dimText}>{m.map((c) => c.dir).join('   ')}</span>)
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setEntries([])
    }
  }

  return (
    <Page className={s.page} terminal onExit={(el, next) => (next && IDENTITY_ROUTES.includes(next) ? collapseToPoint(el) : undefined)}>
      <div className={s.screen} onClick={() => focusField(field.current)}>
        <div className={s.window}>
        <TermBar title="jonathan@gaius — ~/my-works — jksh" />
        <div ref={out} className={s.output} data-lenis-prevent>
          {entries.map((e) => (
            <div key={e.id} className={`${s.line} ${e.className ?? ''}`} data-exit>
              {e.node}
            </div>
          ))}

          {/* ligne de saisie */}
          <label className={`${s.line} ${s.inputLine}`} data-ready={ready || undefined} data-exit>
            <Prompt />
            <span className={s.typed}>{input}</span>
            <span className={s.block} aria-hidden />
            <input
              ref={field}
              className={s.field}
              value={input}
              onChange={(e) => !typing.current && setInput(e.target.value)}
              onKeyDown={onKeyDown}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              aria-label="terminal input"
            />
          </label>
        </div>
        </div>
      </div>
    </Page>
  )
}

/** dossier cliquable : la commande se tape toute seule dans le shell */
function DirLink({ cat, onRun }: { cat: WorkCategory; onRun: (cmd: string) => void }) {
  return (
    <button
      className={s.dirLink}
      data-cursor="hover"
      onClick={(e) => {
        e.stopPropagation()
        onRun(cat.slug === 'web-app' ? 'jvim ./web-app' : cat.slug === 'ui-ux' ? 'jigma ./ui-ux' : cat.slug === 'draft' ? 'jiro ./draft' : `cd ${cat.dir}`)
      }}
    >
      {cat.dir}
    </button>
  )
}
