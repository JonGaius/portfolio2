import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page } from '@/features/navigation/Page'
import { TermBar } from '@/features/terminal/TermBar'
import { TermTree } from '@/features/terminal/TermTree'
import { useEnterLock } from '@/features/navigation/lock'
import { aiWorks } from '@/content/aiWorks'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { useScrollToElement } from '@/lib/smooth-scroll'
import t from '@/features/terminal/Terminal.module.scss'
import s from './WorkAi.module.scss'

/**
 * ~/my-works/ai — mes travaux IA (issus de la thèse).
 * Fenêtre de terminal : l'arbre à gauche liste les projets, le README du projet choisi
 * s'imprime à droite (texte, étapes, stack, figures). ↑↓ / j k pour changer, esc pour remonter.
 */
export default function WorkAi() {
  useEnterLock('work-ai', 1.4)
  const [index, setIndex] = useState(0)
  const work = aiWorks[index]
  const pane = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  const scrollToEl = useScrollToElement()

  // à chaque changement de projet (arbre, « next », j/k), le README s'affiche depuis son début
  const shownIndex = useRef(index)
  useEffect(() => {
    if (shownIndex.current === index) return
    shownIndex.current = index
    scrollToEl(pane.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])

  // impression du README : chaque bloc arrive à la suite, comme une sortie de `cat`
  useLayoutEffect(() => {
    const el = pane.current
    if (!el || prefersReducedMotion()) return
    const blocks = el.querySelectorAll('[data-print]')
    const tl = gsap.timeline({ delay: first.current ? 0.5 : 0 })
    first.current = false
    tl.fromTo(blocks, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out', stagger: 0.07 })
    // la commande se tape
    const cmd = el.querySelector<HTMLElement>('[data-cmd]')
    if (cmd) {
      const text = cmd.dataset.cmd ?? ''
      const o = { i: 0 }
      tl.fromTo(
        o,
        { i: 0 },
        { i: text.length, duration: text.length * 0.018, ease: 'none', onUpdate: () => void (cmd.textContent = text.slice(0, Math.round(o.i))) },
        0,
      )
    }
    return () => void tl.kill()
  }, [index])

  // clavier : ↑↓ / j k changent de projet, esc remonte d'un dossier
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ('locked' in document.documentElement.dataset) return
      const n = aiWorks.length
      if (e.key === 'ArrowDown' || e.key === 'j') setIndex((i) => (i + 1) % n)
      else if (e.key === 'ArrowUp' || e.key === 'k') setIndex((i) => (i - 1 + n) % n)
      else if (e.key === 'Escape') document.querySelector<HTMLAnchorElement>('a[data-up]')?.click()
      else return
      e.preventDefault()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  const select = (slug: string) => {
    const i = aiWorks.findIndex((w) => w.slug === slug)
    if (i >= 0) setIndex(i)
  }

  return (
    <Page className={s.page} terminal>
      <div className={t.session}>
        <TermBar title="jonathan@gaius — ~/my-works/ai — jksh" up="/my-works" />
        <div className={t.split}>
          <aside className={t.sidebar} data-exit>
            <TermTree current="ai" selected={work.slug} onSelect={select} />
            <p className={s.keys}>↑↓ switch · esc cd ..</p>
          </aside>

          <div ref={pane} className={s.pane} key={work.slug} data-exit>
            <p className={t.line} data-print>
              <span className={t.host}>jonathan@gaius</span> <span className={t.dir}>ai</span> <span className={t.sigil}>%</span>{' '}
              <span className={t.cmd} data-cmd={`cat ${work.slug}/README.md`}>
                cat {work.slug}/README.md
              </span>
            </p>

            <p className={s.index} data-print>
              {String(index + 1).padStart(2, '0')} / {String(aiWorks.length).padStart(2, '0')} · proof of concept · PhD work
            </p>
            <h1 className={s.title} data-print>
              <span className={s.hash}>#</span> {work.title}
            </h1>
            <p className={s.summary} data-print>
              {work.summary}
            </p>

            {work.example && (
              <div className={s.example} data-print>
                <p>
                  <small>fr</small>« {work.example.fr} »
                </p>
                <p className={s.dy}>
                  <small>dyu</small>« {work.example.dy} »
                </p>
              </div>
            )}

            <p className={s.h2} data-print>
              ## how it works
            </p>
            <ol className={s.steps}>
              {work.steps.map((step, i) => (
                <li key={i} data-print>
                  <span className={s.stepNum}>{String(i + 1).padStart(2, '0')}</span>
                  {step}
                </li>
              ))}
            </ol>

            <p className={s.h2} data-print>
              ## stack
            </p>
            <p className={s.stack} data-print>
              {work.stack.map((x) => (
                <span key={x}>{x}</span>
              ))}
            </p>

            {work.figures.length > 0 && (
              <p className={s.h2} data-print>
                ## figures
              </p>
            )}
            <div className={s.figures} data-count={work.figures.length}>
              {work.figures.map((f) => (
                <figure key={f.src} className={s.figure} data-print>
                  <img src={f.src} alt={f.caption} loading="lazy" />
                  <figcaption>{f.caption}</figcaption>
                </figure>
              ))}
            </div>

            <div className={s.next} data-print>
              {index < aiWorks.length - 1 ? (
                <button className={s.nextBtn} onClick={() => select(aiWorks[index + 1].slug)}>
                  next → {aiWorks[index + 1].slug}/
                </button>
              ) : (
                <Link to="/my-works" className={s.nextBtn} data-up>
                  ← cd ..
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* lien caché pour esc (le « cd .. » de la barre) */}
      <Link to="/my-works" data-up hidden aria-hidden tabIndex={-1} />
    </Page>
  )
}
