import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowClockwiseIcon,
  ArrowRightIcon,
  ArrowSquareOutIcon,
  BookOpenTextIcon,
  CheckIcon,
  CopyIcon,
  GithubLogoIcon,
  PackageIcon,
} from '@phosphor-icons/react'
import { Page } from '@/features/navigation/Page'
import { DualBack } from '@/features/app-window/DualBack'
import { MacWindow } from '@/features/app-window/MacWindow'
import { useEnterLock } from '@/features/navigation/lock'
import { useAppWindow, windowIn } from '@/features/app-window/useAppWindow'
import { highlight } from '@/features/smolbrain/highlight'
import { useReplay } from '@/features/smolbrain/useReplay'
import { demos, smolbrain, type Demo } from '@/content/smolbrain'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { go } from '@/features/navigation/nav'
import s from './WorkSmolbrain.module.scss'

/**
 * ~/my-works/smolbrain — my deep learning library, and replays of real runs.
 * smolbrain is Python: the browser doesn't run it, it replays what it printed (the same outputs as
 * in the book). esc leaves.
 */
export default function WorkSmolbrain() {
  useEnterLock('work-smolbrain', 1.2)
  const { win, zoomed, toggleZoom, close, minimize, onExit } = useAppWindow()
  // ?run=dream opens a given demo (a link to share)
  const [first] = useState(() => demos.find((d) => d.slug === new URLSearchParams(location.search).get('run')) ?? demos[0])
  const [current, setCurrent] = useState(first.slug)
  const demo = demos.find((d) => d.slug === current)!
  const replay = useReplay()

  // the first demo plays on its own, once the window is open
  useEffect(() => {
    const t = window.setTimeout(() => replay.play(first), prefersReducedMotion() ? 0 : 700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pick = (d: Demo) => {
    setCurrent(d.slug)
    replay.play(d)
  }

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !win.current) return
    const ctx = gsap.context(() => {
      windowIn(win.current)
      gsap.from('[data-reveal]', { opacity: 0, y: 14, duration: 0.6, ease: 'expo.out', stagger: 0.05, delay: 0.35 })
    }, win)
    return () => ctx.revert()
  }, [win])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || 'locked' in document.documentElement.dataset) return
      go('/my-works')
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  return (
    <Page className={s.page} terminal onExit={onExit}>
      <DualBack app="smolbrain" />
      <MacWindow ref={win} title="smolbrain — ~/my-works/smolbrain · replays" zoomed={zoomed} onZoom={toggleZoom} onClose={close} onMinimize={minimize}>
        <div className={s.app} data-lenis-prevent>
          <aside className={s.side}>
            <div className={s.brand} data-reveal>
              <img className={s.logoLight} src="/img/smolbrain/logo-wordmark.svg" alt="smolbrain" />
              <img className={s.logoDark} src="/img/smolbrain/logo-wordmark-dark.svg" alt="" aria-hidden />
              <p className={s.tagline}>{smolbrain.tagline}</p>
            </div>
            <Install />
            <div className={s.links} data-reveal>
              <a className={s.primary} href={smolbrain.book} target="_blank" rel="noreferrer">
                <BookOpenTextIcon weight="fill" /> read the book <ArrowSquareOutIcon />
              </a>
              <a href={smolbrain.repo} target="_blank" rel="noreferrer">
                <GithubLogoIcon weight="fill" /> GitHub
              </a>
              <a href={smolbrain.pypi} target="_blank" rel="noreferrer">
                <PackageIcon weight="fill" /> PyPI {smolbrain.version}
              </a>
              <a href={smolbrain.pytorch} target="_blank" rel="noreferrer">
                <ArrowRightIcon weight="bold" /> then, PyTorch
              </a>
            </div>
            <p className={s.sideTitle} data-reveal>
              real runs
            </p>
            <ul className={s.demos} data-reveal>
              {demos.map((d) => (
                <li key={d.slug}>
                  <button data-selected={d.slug === current || undefined} onClick={() => pick(d)}>
                    <span className={s.demoTitle}>
                      {d.title} <span className={s.chapter}>{d.chapter}</span>
                    </span>
                    <span className={s.demoNote}>{d.note}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className={s.about} data-reveal>
              {smolbrain.about.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <dl className={s.facts} data-reveal>
              {smolbrain.facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </aside>

          <section className={s.main}>
            <div className={s.tabs}>
              <span className={s.tab}>
                <i className={s.dot} />
                {demo.title}
              </span>
              <span className={s.grow} />
              <button className={s.replay} onClick={() => replay.play(demo)} title="replay">
                <ArrowClockwiseIcon weight="bold" /> replay
              </button>
            </div>

            <Code code={demo.code} />

            <div className={s.console}>
              <div className={s.consoleBar}>
                <span>output</span>
                <span className={s.status} data-state={replay.running ? 'running' : 'ok'}>
                  {replay.running ? 'replaying…' : 'recorded on a real run · replayed in your browser'}
                </span>
              </div>
              <Output lines={replay.lines} demo={demo} frame={replay.frame} />
            </div>
          </section>
        </div>
      </MacWindow>
    </Page>
  )
}

/** `pip install smolbrain`, with a copy button */
function Install() {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(smolbrain.install).then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1400)
    })
  }
  return (
    <button className={s.install} onClick={copy} title="copy" data-reveal>
      <span className={s.prompt}>$</span> {smolbrain.install}
      {copied ? <CheckIcon className={s.copyIcon} /> : <CopyIcon className={s.copyIcon} />}
    </button>
  )
}

function Code({ code }: { code: string }) {
  const pieces = useMemo(() => highlight(code), [code])
  const count = code.replace(/\n$/, '').split('\n').length
  return (
    <div className={s.code}>
      <div className={s.gutter} aria-hidden>
        {Array.from({ length: count }, (_, i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>
      <pre className={s.source}>
        {pieces.map((p, i) =>
          p.kind ? (
            <span key={i} className={s[p.kind]}>
              {p.text}
            </span>
          ) : (
            p.text
          ),
        )}
      </pre>
    </div>
  )
}

function Output({ lines, demo, frame }: { lines: ReturnType<typeof useReplay>['lines']; demo: Demo; frame: number | null }) {
  const box = useRef<HTMLPreElement>(null)
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight })
  }, [lines, frame])
  const frames = demo.frames
  return (
    <pre ref={box} className={s.output} aria-live="polite">
      <span className={s.prompt}>$ python {demo.title}</span>
      {'\n'}
      {lines.map((l, i) => (
        <span key={i} className={l.kind === 'dim' ? s.dim : undefined}>
          {l.text || ' '}
          {'\n'}
        </span>
      ))}
      {frames && frame !== null && (
        <span className={s.picture}>
          {'\n'}
          {frames.frames[frame].join('\n')}
          {'\n'}
          <span className={s.frameLabel}>
            {'        -> '}
            {frames.labels[frame]}
          </span>
          {'\n'}
        </span>
      )}
    </pre>
  )
}
