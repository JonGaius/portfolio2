import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowSquareOutIcon, BroomIcon, GithubLogoIcon, PlayIcon, StopIcon } from '@phosphor-icons/react'
import { Page } from '@/features/navigation/Page'
import { DualBack } from '@/features/app-window/DualBack'
import { MacWindow } from '@/features/app-window/MacWindow'
import { useEnterLock } from '@/features/navigation/lock'
import { useAppWindow, windowIn } from '@/features/app-window/useAppWindow'
import { highlight } from '@/features/paragraph/highlight'
import { useRunner } from '@/features/paragraph/useRunner'
import { examples, paragraph } from '@/content/paragraph'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { go } from '@/features/navigation/nav'
import s from './WorkParagraph.module.scss'

/**
 * ~/my-works/paragraph — my programming language, and a playground to try it.
 * The program is checked by the real lexer, parser and checker of the compiler (the same error
 * messages), then run in the browser by an interpreter of the checked tree (the compiler itself writes
 * x86-64 assembly, which a browser cannot run). ⌘/ctrl + ⏎ runs, esc leaves.
 */
export default function WorkParagraph() {
  useEnterLock('work-paragraph', 1.2)
  const { win, zoomed, toggleZoom, close, minimize, onExit } = useAppWindow()
  const [current, setCurrent] = useState(examples[0].slug)
  const [codes, setCodes] = useState<Record<string, string>>(() => Object.fromEntries(examples.map((e) => [e.slug, e.code])))
  const example = examples.find((e) => e.slug === current)!
  const code = codes[current]
  const runner = useRunner()
  const field = useRef<HTMLTextAreaElement>(null)

  const run = useCallback(() => runner.run(codes[current], example.title), [runner, codes, current, example.title])

  // the first example runs on its own, once the window is open
  useEffect(() => {
    const t = window.setTimeout(() => runner.run(examples[0].code, examples[0].title), prefersReducedMotion() ? 0 : 700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pick = (slug: string) => {
    setCurrent(slug)
    const next = examples.find((e) => e.slug === slug)!
    runner.run(codes[slug], next.title)
  }

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !win.current) return
    const ctx = gsap.context(() => {
      windowIn(win.current)
      gsap.from('[data-reveal]', { opacity: 0, y: 14, duration: 0.6, ease: 'expo.out', stagger: 0.05, delay: 0.35 })
    }, win)
    return () => ctx.revert()
  }, [win])

  // esc leaves (from the editor: the first esc only leaves the editor)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || 'locked' in document.documentElement.dataset) return
      if (document.activeElement === field.current) return field.current?.blur()
      go('/my-works')
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  const { state } = runner
  const status = state.running
    ? 'running…'
    : state.status === null
      ? 'ready'
      : state.status === 2
        ? 'not in the playground'
        : `${state.status === 0 ? 'done' : `exit ${state.status}`} · ${state.ms! < 1 ? '<1' : Math.round(state.ms!)} ms in your browser`

  return (
    <Page className={s.page} terminal onExit={onExit}>
      <DualBack app="paragraph" />
      <MacWindow ref={win} title="paragraph — ~/my-works/paragraph · playground" zoomed={zoomed} onZoom={toggleZoom} onClose={close} onMinimize={minimize}>
        <div className={s.app} data-lenis-prevent>
          <aside className={s.side}>
            <div className={s.brand} data-reveal>
              <img className={s.logoLight} src="/img/paragraph/logo-wordmark.svg" alt="Paragraph" />
              <img className={s.logoDark} src="/img/paragraph/logo-wordmark-dark.svg" alt="" aria-hidden />
              <p className={s.tagline}>{paragraph.tagline}</p>
            </div>
            <div className={s.about} data-reveal>
              {paragraph.about.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <dl className={s.facts} data-reveal>
              {paragraph.facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <a className={s.repo} href={paragraph.repo} target="_blank" rel="noreferrer" data-reveal>
              <GithubLogoIcon weight="fill" /> JonGaius/paragraph <ArrowSquareOutIcon />
            </a>
            <p className={s.sideTitle} data-reveal>
              examples
            </p>
            <ul className={s.examples} data-reveal>
              {examples.map((e) => (
                <li key={e.slug}>
                  <button data-selected={e.slug === current || undefined} onClick={() => pick(e.slug)}>
                    <span className={s.exTitle}>{e.title}</span>
                    <span className={s.exNote}>{e.note}</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <section className={s.main}>
            <div className={s.tabs}>
              <span className={s.tab}>
                <i className={s.dot} data-edited={code !== example.code || undefined} />
                {example.title}
              </span>
              {code !== example.code && (
                <button className={s.reset} onClick={() => setCodes((c) => ({ ...c, [current]: example.code }))}>
                  reset
                </button>
              )}
              <span className={s.grow} />
              {state.running ? (
                <button className={s.run} onClick={() => runner.stop('stopped')}>
                  <StopIcon weight="fill" /> stop
                </button>
              ) : (
                <button className={s.run} onClick={run} title="run (⌘/ctrl + ⏎)">
                  <PlayIcon weight="fill" /> run <kbd>⌘⏎</kbd>
                </button>
              )}
            </div>

            <Editor ref={field} value={code} onChange={(v) => setCodes((c) => ({ ...c, [current]: v }))} onRun={run} />

            <div className={s.console}>
              <div className={s.consoleBar}>
                <span>output</span>
                <span className={s.status} data-state={state.running ? 'running' : state.status === 0 ? 'ok' : state.status === null ? undefined : 'error'}>
                  {status}
                </span>
                <span className={s.grow} />
                <button aria-label="Clear the output" title="clear" onClick={runner.clear}>
                  <BroomIcon />
                </button>
              </div>
              <Output lines={runner.lines} />
            </div>
          </section>
        </div>
      </MacWindow>
    </Page>
  )
}

function Output({ lines }: { lines: ReturnType<typeof useRunner>['lines'] }) {
  const box = useRef<HTMLPreElement>(null)
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight })
  }, [lines])
  return (
    <pre ref={box} className={s.output} aria-live="polite">
      {lines.map((l, i) => (
        <span key={i} className={s[l.stream]}>
          {l.text || ' '}
          {'\n'}
        </span>
      ))}
    </pre>
  )
}

type EditorProps = { value: string; onChange: (v: string) => void; onRun: () => void }

/** a textarea over the coloured text (same font, same size): the browser does the editing */
const Editor = ({ ref, value, onChange, onRun }: EditorProps & { ref: React.Ref<HTMLTextAreaElement> }) => {
  const shown = useRef<HTMLPreElement>(null)
  const gutter = useRef<HTMLDivElement>(null)
  const pieces = useMemo(() => highlight(value), [value])
  const count = value.split('\n').length

  const sync = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const t = e.currentTarget
    if (shown.current) shown.current.style.transform = `translate(${-t.scrollLeft}px, ${-t.scrollTop}px)`
    if (gutter.current) gutter.current.style.transform = `translateY(${-t.scrollTop}px)`
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const t = e.currentTarget
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      onRun()
      return
    }
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault()
      const { selectionStart: a, selectionEnd: b } = t
      onChange(value.slice(0, a) + '  ' + value.slice(b))
      requestAnimationFrame(() => t.setSelectionRange(a + 2, a + 2))
      return
    }
    if (e.key === 'Enter') {
      // keep the indentation of the line, one step more after "do", "to_do" or ":"
      e.preventDefault()
      const a = t.selectionStart
      const lineStart = value.lastIndexOf('\n', a - 1) + 1
      const line = value.slice(lineStart, a)
      const indent = /^ */.exec(line)![0] + (/(\bdo|\bto_do|\bfaire|\bà_faire|with :|avec :)\s*$/.test(line) ? '  ' : '')
      onChange(value.slice(0, a) + '\n' + indent + value.slice(t.selectionEnd))
      requestAnimationFrame(() => t.setSelectionRange(a + 1 + indent.length, a + 1 + indent.length))
    }
  }

  return (
    <div className={s.editor}>
      <div className={s.gutter} aria-hidden>
        <div ref={gutter}>
          {Array.from({ length: count }, (_, i) => (
            <span key={i}>{i + 1}</span>
          ))}
        </div>
      </div>
      <div className={s.code}>
        <pre ref={shown} className={s.shown} aria-hidden>
          {pieces.map((p, i) =>
            p.kind ? (
              <span key={i} className={s[p.kind]}>
                {p.text}
              </span>
            ) : (
              p.text
            ),
          )}
          {'\n'}
        </pre>
        <textarea
          ref={ref}
          className={s.field}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={sync}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="Paragraph program"
          data-cursor="text"
        />
      </div>
    </div>
  )
}
