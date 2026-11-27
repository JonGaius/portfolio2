import { useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { PaperDetails } from './PaperDetails'
import { Page } from '@/features/navigation/Page'
import { useEnterLock } from '@/features/navigation/lock'
import { PathLabel } from '@/features/navigation/PathLabel'
import { TypeLine } from '@/components/TypeLine'
import { FadeIn } from './FadeIn'
import { papers, papersByYear, ORCID, type Paper } from '@/content/papers'
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from '@/lib/gsap'
import { navState } from '@/features/navigation/nav'
import inner from '@/styles/inner-page.module.scss'
import s from './Papers.module.scss'

/**
 * my-papers — mise en page « sommaire de livre » :
 * chapitres par année (repère collant en marge), entrées numérotées avec points de conduite,
 * ouverture façon page imprimée (lettrine, colonne de métadonnées, citation à copier).
 */
export default function Papers() {
  const list = useRef<HTMLDivElement>(null)
  const groups = papersByYear()
  const [open, setOpen] = useState<string | null>(null)
  const years = groups.map(([y]) => y)
  // arrivée en tournant la page : le contenu attend que la feuille soit passée
  const fromHome = navState.prev === '/'
  const base = fromHome ? 0.2 : 0.4
  useEnterLock('papers', fromHome ? 2.2 : 1.8) // couvre aussi la page qui se tourne

  useGSAP(
    () => {
      if (prefersReducedMotion()) return

      gsap.utils.toArray<HTMLElement>('[data-year]', list.current).forEach((el) => {
        const target = Number(el.dataset.year)
        // le compteur ne démarre qu'à l'entrée à l'écran (jamais figé sur une valeur intermédiaire)
        ScrollTrigger.create({
          trigger: el,
          start: 'top 90%',
          once: true,
          onEnter: () => {
            const obj = { v: target - 37 }
            gsap.to(obj, {
              v: target,
              duration: 1.4,
              ease: 'expo.out',
              delay: el.getBoundingClientRect().top < innerHeight ? base : 0,
              onUpdate: () => (el.textContent = String(Math.round(obj.v))),
              onComplete: () => (el.textContent = String(target)),
            })
          },
        })
      })

      gsap.utils.toArray<HTMLElement>('[data-entry]', list.current).forEach((el, i) => {
        gsap
          .timeline({
            delay: i < 5 ? base + 0.3 + i * 0.08 : 0,
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          })
          .from(el.querySelector('[data-rule]'), { scaleX: 0, transformOrigin: 'left', duration: 1.1, ease: 'expo.inOut' })
          .from(el.querySelectorAll('[data-in]'), { y: 16, opacity: 0, stagger: 0.06, duration: 0.8, ease: 'expo.out' }, '-=0.7')
      })
    },
    { scope: list },
  )

  let n = 0
  return (
    <Page className={inner.page} holdOnExit>
      <section className={s.wrap}>
        <header className={s.header}>
          <PathLabel to="/my-papers" text="./my-papers" className={inner.path} shared={false} />
          <TypeLine
            data-exit
            className={s.title}
            text="....Published Works..."
            caret="|"
            speed={60}
            delay={base * 1000 + 100}
          />
          <FadeIn delay={base + 0.8} className={s.standfirst} data-exit>
            <span>
              {String(papers.length).padStart(2, '0')} publications · {years.at(-1)}—{years[0]}
            </span>
            <span className={s.sep}>/</span>
            <span>medical informatics · AI · digital health</span>
            <span className={s.sep}>/</span>
            <a href={ORCID} target="_blank" rel="noreferrer" className={s.orcid}>
              ORCID ↗
            </a>
          </FadeIn>
        </header>

        <div ref={list}>
          {groups.map(([year, items]) => (
            <section key={year} className={s.chapter} data-exit>
              <aside className={s.marker}>
                <span className={s.markerLabel}>§</span>
                <span data-year={year} className={s.year}>
                  {year}
                </span>
              </aside>
              <ol className={s.entries}>
                {items.map((p, i) => {
                  const id = `${year}-${i}`
                  n++
                  return (
                    <Entry
                      key={id}
                      index={n}
                      paper={p}
                      open={open === id}
                      onToggle={() => setOpen(open === id ? null : id)}
                    />
                  )
                })}
              </ol>
            </section>
          ))}
        </div>
      </section>
    </Page>
  )
}

function Entry({ paper, index, open, onToggle }: { paper: Paper; index: number; open: boolean; onToggle: () => void }) {
  return (
    <li className={s.entry} data-entry data-open={open || undefined}>
      <span className={s.rule} data-rule />
      <button className={s.row} onClick={onToggle} aria-expanded={open}>
        <span className={s.index} data-in>
          {String(index).padStart(2, '0')}
        </span>
        <span className={s.main}>
          {/* data-in (GSAP) sur le bloc, décalage de survol (CSS) sur l'intérieur : jamais sur le même élément */}
          <span className={s.entryTitle} data-in>
            <span className={s.titleInner}>{paper.title}</span>
          </span>
          <span className={s.line} data-in>
            <span className={s.authors}>
              {paper.authors.map((a, i) => (
                <span key={i}>
                  {/kambire/i.test(a) ? <b>{a}</b> : a}
                  {i < paper.authors.length - 1 && ', '}
                </span>
              ))}
            </span>
            <span className={s.leader} aria-hidden />
            <em className={s.venue}>{paper.venue}</em>
          </span>
        </span>
        <span className={s.toggle} aria-hidden>
          +
        </span>
      </button>

      <AnimatePresence initial={false}>{open && <PaperDetails key="details" paper={paper} />}</AnimatePresence>
    </li>
  )
}
