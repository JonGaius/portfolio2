import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useInView, useScroll, useTransform } from 'framer-motion'
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, XIcon } from '@phosphor-icons/react'
import type { WebApp } from '@/content/webApps'
import { resetScroll } from '@/lib/smooth-scroll'
import s from './CaseStudy.module.scss'

const STATUS = { online: '● online', soon: '◐ coming soon', prototype: '◇ prototype', research: '◆ PhD research' } as const
const ease = [0.22, 1, 0.36, 1] as const

type Props = {
  w: WebApp
  root: React.RefObject<HTMLDivElement | null>
  prev?: WebApp
  next?: WebApp
  onOpen: (slug: string) => void
  onProgress?: (p: number) => void
}

/** fiche projet, affichée comme un fichier markdown ouvert dans jvim */
export function CaseStudy({ w, root, prev, next, onOpen, onProgress }: Props) {
  const [lightbox, setLightbox] = useState<number | null>(null)
  const { scrollYProgress } = useScroll({ container: root })
  const progress = useRef(onProgress)
  progress.current = onProgress
  useEffect(() => scrollYProgress.on('change', (v) => progress.current?.(v)), [scrollYProgress])
  // chaque fiche s'ouvre en haut (resetScroll tient aussi pendant l'inertie d'un glissement sur iOS)
  useLayoutEffect(() => {
    resetScroll(root.current)
  }, [w.slug, root])

  // lightbox : ← → esc
  useEffect(() => {
    if (lightbox === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null)
      else if (e.key === 'ArrowRight') setLightbox((i) => ((i ?? 0) + 1) % w.images.length)
      else if (e.key === 'ArrowLeft') setLightbox((i) => ((i ?? 0) - 1 + w.images.length) % w.images.length)
      else return
      e.preventDefault()
      e.stopPropagation()
    }
    addEventListener('keydown', onKey, true)
    return () => removeEventListener('keydown', onKey, true)
  }, [lightbox, w.images.length])

  const [hero, second, third] = w.images

  return (
    <article className={s.case} key={w.slug}>
      <Reveal root={root}>
        <p className={s.path}>
          <span>~/my-works/web-app/</span>
          {w.slug}.md
        </p>
        <h1 className={s.title}>
          <span className={s.hash}>#</span> {w.title}
        </h1>
        <p className={s.meta}>
          <span>{w.type}</span>
          <span>{w.year}</span>
          <span className={s.status} data-status={w.status}>
            {STATUS[w.status]}
          </span>
          {w.link && (
            <a href={w.link} target="_blank" rel="noreferrer" className={s.live}>
              visit <ArrowUpRightIcon weight="bold" />
            </a>
          )}
        </p>
      </Reveal>

      {hero && <Shot src={hero} alt={`${w.title} — screen 1`} root={root} onClick={() => setLightbox(0)} big />}

      <Section n="01" title="context" root={root}>
        <p className={s.lead}>{w.context}</p>
      </Section>

      <div className={s.cols}>
        <Section n="02" title="my role" root={root}>
          <p className={s.text}>{w.role}</p>
        </Section>
        <Section n="03" title="stack" root={root}>
          <p className={s.chips}>
            {w.stack.map((x) => (
              <span key={x}>{x}</span>
            ))}
          </p>
        </Section>
      </div>

      <Section n="04" title="key features" root={root}>
        <ol className={s.list}>
          {w.features.map((f, i) => (
            <motion.li
              key={f}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ root, once: true, amount: 0.6 }}
              transition={{ duration: 0.6, ease, delay: i * 0.06 }}
            >
              <span className={s.num}>{String(i + 1).padStart(2, '0')}</span>
              {f}
            </motion.li>
          ))}
        </ol>
      </Section>

      {second && <Shot src={second} alt={`${w.title} — screen 2`} root={root} onClick={() => setLightbox(1)} />}


      {third && <Shot src={third} alt={`${w.title} — screen 3`} root={root} onClick={() => setLightbox(2)} />}

      <Section n="05" title="outcome" root={root}>
        <p className={s.lead}>{w.outcome}</p>
        {w.link && (
          <a href={w.link} target="_blank" rel="noreferrer" className={s.cta}>
            open {w.link.replace(/^https?:\/\//, '')} <ArrowUpRightIcon weight="bold" />
          </a>
        )}
      </Section>

      {/* navigation entre buffers */}
      <nav className={s.nav}>
        {prev ? (
          <button onClick={() => onOpen(prev.slug)}>
            <ArrowLeftIcon /> <small>:bp</small> {prev.title}
          </button>
        ) : (
          <span />
        )}
        {next && (
          <button onClick={() => onOpen(next.slug)} className={s.navNext}>
            {next.title} <small>:bn</small> <ArrowRightIcon />
          </button>
        )}
      </nav>

      <AnimatePresence>
        {lightbox !== null && (
          <motion.div className={s.lightbox} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLightbox(null)}>
            <motion.img
              key={lightbox}
              src={w.images[lightbox]}
              alt=""
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
            />
            <p className={s.lbCaption}>
              {w.title} — {lightbox + 1} / {w.images.length} <span>← → · esc</span>
            </p>
            <button className={s.lbClose} aria-label="Close" onClick={() => setLightbox(null)}>
              <XIcon />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  )
}

function Reveal({ children, root }: { children: ReactNode; root: Props['root'] }) {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} viewport={{ root }}>
      {children}
    </motion.div>
  )
}

function Section({ n, title, children, root }: { n: string; title: string; children: ReactNode; root: Props['root'] }) {
  return (
    <motion.section
      className={s.section}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ root, once: true, amount: 0.25 }}
      transition={{ duration: 0.8, ease }}
    >
      <h2 className={s.h2}>
        <span>{n}</span> ## {title}
      </h2>
      {children}
    </motion.section>
  )
}

/** capture en grand : se dévoile en balayage, léger parallaxe, clic → plein écran
 *  (on observe le cadre, et on ne rogne que son contenu : un élément entièrement rogné n'est jamais « visible ») */
function Shot({ src, alt, root, onClick, big }: { src: string; alt: string; root: Props['root']; onClick: () => void; big?: boolean }) {
  const ref = useRef<HTMLButtonElement>(null)
  const inView = useInView(ref, { root, once: true, amount: 0.15 })
  const { scrollYProgress } = useScroll({ container: root, target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%'])
  return (
    <button ref={ref} className={`${s.shot} ${big ? s.shotBig : ''}`} onClick={onClick} data-cursor="hover">
      <motion.span
        className={s.reveal}
        initial={{ clipPath: 'inset(0 0 100% 0)' }}
        animate={inView ? { clipPath: 'inset(0 0 0% 0)' } : undefined}
        transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
      >
        <motion.img src={src} alt={alt} style={{ y }} draggable={false} />
      </motion.span>
      <span className={s.zoom}>view large</span>
    </button>
  )
}
