import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { usePresence } from 'framer-motion'
import { gsap, SplitText, ScrollTrigger, prefersReducedMotion } from '@/lib/gsap'
import type { Paper } from '@/content/papers'
import s from './PaperDetails.module.scss'

const LEAD_MAX = 220 // au-delà, un chapeau devient un pavé

/**
 * Première phrase en « chapeau », le reste en colonnes.
 * Si la première phrase est trop longue (abstract d'une seule phrase…), le chapeau
 * s'arrête à une virgule naturelle et se termine par « … », la suite reprend en colonnes.
 */
function splitAbstract(text = '') {
  const m = text.match(/^(.+?[.!?])\s+(.*)$/s)
  const first = m ? m[1] : text
  const after = m ? m[2] : ''
  if (first.length <= LEAD_MAX) return { lead: first, rest: after }

  // dernière virgule entre 90 et LEAD_MAX caractères, sinon dernier espace
  const window = first.slice(0, LEAD_MAX)
  let cut = window.lastIndexOf(', ')
  if (cut < 90) cut = window.lastIndexOf(' ')
  const lead = first.slice(0, cut).replace(/[,;:]$/, '') + '…'
  const rest =
    '…' +
    first
      .slice(cut)
      .replace(/^[,\s]+/, ' ')
      .trimStart() +
    (after ? ' ' + after : '')
  return { lead, rest }
}

const cite = (p: Paper) => `${p.authors.join(', ')} (${p.year}). ${p.title}. In ${p.venue}. ${p.series}. https://doi.org/${p.doi}`

/**
 * Détails d'une publication — accordéon (inspiré d'olivierlarose.com) :
 * la hauteur s'ouvre, le chapeau monte ligne par ligne derrière un masque,
 * puis métadonnées et colonnes apparaissent. À utiliser dans <AnimatePresence>.
 */
export function PaperDetails({ paper }: { paper: Paper }) {
  const wrap = useRef<HTMLDivElement>(null)
  const lead = useRef<HTMLParagraphElement>(null)
  const split = useRef<SplitText | null>(null)
  const [isPresent, safeToRemove] = usePresence()
  const remove = useRef(safeToRemove)
  remove.current = safeToRemove
  const [copied, setCopied] = useState(false)
  const { lead: leadText, rest } = splitAbstract(paper.abstract)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const w = wrap.current!
    // context + revert (et non kill) : en StrictMode l'effet tourne deux fois — un « from »
    // seulement tué laisserait les éléments à opacity 0, repris ensuite comme valeur finale
    const ctx = gsap.context(() => {
      split.current = SplitText.create(lead.current!, { type: 'lines', mask: 'lines', linesClass: s.line })
      gsap
        .timeline({ onComplete: () => void ((w.style.height = 'auto'), ScrollTrigger.refresh()) })
        .fromTo(w, { height: 0 }, { height: 'auto', duration: 0.85, ease: 'power3.inOut' })
        .from(split.current.lines, { yPercent: 110, duration: 0.9, ease: 'expo.out', stagger: 0.07 }, 0.3)
        .from(w.querySelectorAll('[data-reveal]'), { opacity: 0, y: 14, duration: 0.7, ease: 'power3.out', stagger: 0.06 }, 0.55)
    }, w)
    return () => ctx.revert()
  }, [])

  // fermeture : le chapeau remonte hors du masque, puis l'accordéon se referme
  const closing = useRef(false)
  useEffect(() => {
    if (isPresent || closing.current) return
    closing.current = true
    const w = wrap.current!
    if (prefersReducedMotion()) return void remove.current?.()
    gsap
      .timeline({ onComplete: () => (remove.current?.(), ScrollTrigger.refresh()) })
      .to(split.current?.lines ?? [], { yPercent: -110, duration: 0.4, ease: 'power3.in', stagger: 0.03 }, 0)
      .to(w.querySelectorAll('[data-reveal]'), { opacity: 0, duration: 0.25 }, 0)
      .to(w, { height: 0, duration: 0.6, ease: 'power3.inOut' }, 0.2)
  }, [isPresent])

  return (
    <div ref={wrap} className={s.wrap}>
      <div className={s.details}>
        <p ref={lead} className={s.lead}>
          {leadText}
        </p>

        <div className={s.grid}>
          <dl className={s.meta} data-reveal>
            <dt>year</dt>
            <dd>{paper.year}</dd>
            <dt>volume</dt>
            <dd>
              <em>{paper.venue}</em>
            </dd>
            <dt>series</dt>
            <dd>
              <em>{paper.series}</em>
            </dd>
            <dt>doi</dt>
            <dd>{paper.doi}</dd>
            <dt>authors</dt>
            <dd>{paper.authors.join(', ')}</dd>
          </dl>
          {rest && (
            <p className={s.rest} data-reveal>
              {rest}
            </p>
          )}
        </div>

        <div className={s.actions} data-reveal>
          <a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noreferrer" className={s.link}>
            Read the paper ↗
          </a>
          <button
            className={s.link}
            onClick={() => {
              navigator.clipboard?.writeText(cite(paper))
              setCopied(true)
              setTimeout(() => setCopied(false), 1600)
            }}
          >
            {copied ? 'Citation copied ✓' : 'Copy citation'}
          </button>
        </div>
      </div>
    </div>
  )
}
