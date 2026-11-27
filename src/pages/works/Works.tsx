import { useEffect, useState, type ReactNode } from 'react'
import { Page } from '@/features/navigation/Page'
import { TermBar } from '@/features/terminal/TermBar'
import { useEnterLock } from '@/features/navigation/lock'
import { isTerminal } from '@/features/terminal/terminal'
import { navState } from '@/features/navigation/nav'
import { prefersReducedMotion } from '@/lib/gsap'
import s from '@/features/terminal/Terminal.module.scss'
import { playBoot } from './boot'
import { Prompt } from './output'
import { focusField, sleep } from './shell'
import { useShell } from './useShell'

/**
 * ~/my-works — a real terminal, jksh.
 * BIOS-like boot and the .Ꝁ logo in ASCII, then a shell: help, ls, cd <folder>, cat README.md,
 * whoami, neofetch, clear, exit… Tab completes, ↑↓ walks the history, esc leaves.
 * The folders stay clickable: their command types itself.
 *
 *   shell.ts     commands, folders, completion (pure)
 *   commands.tsx what each command does
 *   output.tsx   what gets printed
 *   boot.tsx     the opening sequence
 *   useShell.tsx state, input, keyboard
 */
export default function Works() {
  const [fromOutside] = useState(() => !isTerminal())
  const [fromSub] = useState(() => (navState.prev ?? '').startsWith('/my-works/'))
  useEnterLock('works', fromOutside ? 2.8 : 0.9)
  const sh = useShell()

  // opening
  useEffect(() => {
    const alive = sh.alive
    alive.current = true
    let live = true // this effect's own flag: a StrictMode first pass, once cancelled, prints nothing
    const fast = prefersReducedMotion()
    const print = (node: ReactNode, className?: string) => live && sh.print(node, className)
    sh.clear() // a cancelled StrictMode first pass may have printed already
    void playBoot({
      print,
      wait: (ms) => sleep(fast ? 0 : ms),
      from: {
        sub: fromSub ? ((navState.prev ?? '').split('/').pop() ?? null) : null,
        outside: fromOutside,
        home: navState.prev === '/',
      },
      onRun: sh.runTyped,
    }).then(() => live && sh.markReady())
    return () => {
      live = false
      alive.current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // esc from anywhere → leave
  const { ready, run } = sh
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

  return (
    <Page className={s.page} terminal>
      <div className={s.screen} onClick={() => focusField(sh.field.current)}>
        <div className={s.window}>
          <TermBar title="jonathan@gaius — ~/my-works — jksh" />
          <div ref={sh.out} className={s.output} data-lenis-prevent>
            {sh.entries.map((e) => (
              <div key={e.id} className={`${s.line} ${e.className ?? ''}`} data-exit>
                {e.node}
              </div>
            ))}

            {/* the input line: a real, invisible <input> under a block caret */}
            <label className={`${s.line} ${s.inputLine}`} data-ready={sh.ready || undefined} data-exit>
              <Prompt />
              <span className={s.typed}>{sh.input}</span>
              <span className={s.block} aria-hidden />
              <input
                ref={sh.field}
                className={s.field}
                value={sh.input}
                onChange={(e) => sh.onInput(e.target.value)}
                onKeyDown={sh.onKeyDown}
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
