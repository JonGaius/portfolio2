import type { ReactNode } from 'react'
import { TermTree } from '@/features/terminal/TermTree'
import { logoAscii, logoFullAscii } from '@/features/terminal/ascii'
import { go } from '@/features/navigation/nav'
import s from '@/features/terminal/Terminal.module.scss'
import { APP_FOLDERS, findDir, openCommand } from './shell'
import { help, ls, neofetch } from './output'

/** what a command can do to the shell */
export type ShellApi = {
  print: (node: ReactNode, className?: string) => void
  clear: () => void
  /** commands typed before this one */
  history: string[]
  /** navigate after a short pause, so the printed line is read */
  open: (path: string, delay: number) => void
  /** type a command into the prompt, then run it */
  runTyped: (cmd: string) => void
  /** print ASCII art line by line */
  drawAscii: (lines: string[]) => void
  /** columns available in the terminal */
  columns: () => number
}

const logout = (api: ShellApi) => {
  api.print(<span className={s.dimText}>logout — saving session… [process completed]</span>)
  api.open('/', 450)
}

/** runs one command line (already echoed and recorded in the history) */
export function execute(line: string, api: ShellApi): void {
  const { print } = api
  const [cmd, ...args] = line.split(/\s+/)
  const arg = args.join(' ')

  switch (cmd.toLowerCase()) {
    case 'help':
    case '?':
      return print(help())
    case 'ls':
    case 'll':
      return print(ls(cmd === 'll' || /-\w*l/.test(arg), api.runTyped))

    // the apps
    case 'smolbrain':
    case 'python':
    case 'python3':
    case 'pip': {
      if (cmd === 'pip' && !/install\s+smolbrain/.test(arg)) return print(<span className={s.err}>pip: try `pip install smolbrain` 🙂</span>)
      if (cmd !== 'pip' && arg && !/smolbrain|replays/.test(arg)) return print(<span className={s.err}>{cmd}: try `python ./smolbrain` 🙂</span>)
      print(<span className={s.dimText}>{cmd === 'pip' ? 'Successfully installed smolbrain — opening it…' : 'smolbrain — opening the replays…'}</span>)
      return api.open('/my-works/smolbrain', 380)
    }
    case 'paragraph':
    case 'parag': {
      if (arg && !/paragraph|playground/.test(arg)) return print(<span className={s.err}>{cmd}: try `paragraph ./paragraph` 🙂</span>)
      print(<span className={s.dimText}>paragraph — opening the playground…</span>)
      return api.open('/my-works/paragraph', 380)
    }
    case 'jiro':
    case 'miro': {
      if (!/draft/.test(arg)) return print(<span className={s.err}>{cmd}: try `jiro ./draft` 🙂</span>)
      print(<span className={s.dimText}>jiro — opening ./draft…</span>)
      return api.open('/my-works/draft', 380)
    }
    case 'jigma':
    case 'figma': {
      if (!/ui-?ux/.test(arg)) return print(<span className={s.err}>{cmd}: try `jigma ./ui-ux` 🙂</span>)
      print(<span className={s.dimText}>jigma — opening ./ui-ux…</span>)
      return api.open('/my-works/ui-ux', 380)
    }
    case 'jvim':
    case 'jcode':
    case 'vim':
    case 'nvim':
    case 'vi': {
      if (!/web-app/.test(arg)) return print(<span className={s.err}>{cmd}: try `jvim ./web-app` 🙂</span>)
      print(<span className={s.dimText}>jvim — opening ./web-app…</span>)
      return api.open('/my-works/web-app', 380)
    }

    // folders
    case 'tree':
      return print(<TermTree />)
    case 'cd':
    case 'open': {
      if (!arg || ['..', '~', '/', '../'].includes(arg)) return logout(api)
      const c = findDir(arg)
      if (!c) return print(<span className={s.err}>cd: no such file or directory: {arg}</span>)
      if (APP_FOLDERS.has(c.slug)) return api.runTyped(openCommand(c))
      print(<span className={s.dimText}>opening {c.dir}…</span>)
      return api.open(`/my-works/${c.slug}`, 350)
    }
    case 'cat': {
      if (!arg) return print(<span className={s.err}>cat: missing file operand</span>)
      if (/^readme(\.md)?$/i.test(arg)) return print(<span>{'# my-works\nsix folders, six moods. `ls` to see them.'}</span>, s.pre)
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

    // about
    case 'logo':
    case 'banner': {
      const full = cmd === 'banner' || /--full|-f\b/.test(arg)
      const size = parseInt(arg.replace(/--full|-f\b/, ''), 10)
      const cols = Math.min(api.columns(), Number.isFinite(size) ? Math.max(10, size) : full ? 110 : 30)
      return api.drawAscii(full ? logoFullAscii(cols) : logoAscii(cols))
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

    // shell
    case 'clear':
    case 'cls':
      return api.clear()
    case 'pwd':
      return print(<span>/home/jonathan/my-works</span>)
    case 'date':
      return print(<span>{new Date().toString()}</span>)
    case 'echo':
      return print(<span>{arg}</span>)
    case 'history':
      return print(<span className={s.pre}>{[...api.history, line].map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join('\n')}</span>)
    case 'exit':
    case 'logout':
    case 'quit':
      return logout(api)

    // easter eggs
    case 'sudo':
      return print(<span className={s.err}>nice try. this incident will be reported. 🙂</span>)
    case 'rm':
      return print(<span className={s.err}>rm: permission denied — the portfolio stays.</span>)
    case 'coffee':
    case 'brew':
      return print(<span>☕ brewing… done. back to work.</span>)
    case 'nano':
    case 'emacs':
      return print(<span className={s.dimText}>{cmd}: let's not start that debate here.</span>)

    default: {
      // typing a folder name opens it
      const c = findDir(line)
      if (c) {
        print(<span className={s.dimText}>opening {c.dir}…</span>)
        return api.open(`/my-works/${c.slug}`, 350)
      }
      return print(
        <span className={s.err}>
          jksh: command not found: {cmd} <span className={s.dimText}>— try `help`</span>
        </span>,
      )
    }
  }
}
