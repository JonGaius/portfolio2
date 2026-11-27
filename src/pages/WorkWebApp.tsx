import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Page } from '../components/Page'
import { CaseStudy } from '../components/CaseStudy'
import { DualBack } from '../components/DualBack'
import { TermTree } from '../components/TermTree'
import { useEnterLock } from '../lib/lock'
import { useTheme } from '../lib/theme'
import { webApps } from '../data/webApps'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import s from './WorkWebApp.module.scss'

const FILE = 'web-app/projects.md'

/** navigue en passant par l'orchestrateur de liens (sortie → transition → entrée) */
function go(to: string) {
  const a = document.createElement('a')
  a.href = to
  a.hidden = true
  document.body.appendChild(a)
  a.click()
  a.remove()
}

/**
 * ~/my-works/web-app — on a ouvert vim.
 * Thème Dracula (sombre) / Alucard (clair), NERDTree à gauche, ligne de statut en bas.
 * La liste des projets reprend l'effet de olivierlarose.com : la ligne survolée s'encre,
 * un clic (ou ⏎ / za) déplie le projet comme un pli vim — description, écrans, lien.
 * j/k ou ↑↓ bougent le curseur, `:q` (ou esc) ferme l'éditeur.
 */
export default function WorkWebApp() {
  useEnterLock('work-webapp', 1.2)
  const [cursor, setCursor] = useState(0)
  const [open, setOpen] = useState<string | null>(null)
  const [cmd, setCmd] = useState<string | null>(null) // ligne de commande `:` (null = fermée)
  const [message, setMessage] = useState(`"${FILE}" ${webApps.length + 6}L, ${webApps.reduce((n, w) => n + w.description.length, 0)}B`)
  const buffer = useRef<HTMLDivElement>(null)
  const win = useRef<HTMLDivElement>(null)
  const [zoomed, setZoomed] = useState(false) // bouton vert : plein écran
  const { theme, toggle: toggleTheme } = useTheme()
  const cmdField = useRef<HTMLInputElement>(null)
  // buffers ouverts (onglets) : chaque projet s'ouvre comme un fichier .md
  const [tabs, setTabs] = useState<string[]>([])
  const [buf, setBuf] = useState<string | null>(null)
  const [pct, setPct] = useState(0)
  const openBuf = useCallback((slug: string) => {
    setTabs((t) => (t.includes(slug) ? t : [...t, slug]))
    setBuf(slug)
    setPct(0)
    setMessage(`"${slug}.md" opened · :bn next · :bp previous · esc back`)
  }, [])
  const closeBuf = useCallback((slug: string) => {
    setTabs((t) => t.filter((x) => x !== slug))
    setBuf((b) => (b === slug ? null : b))
  }, [])
  const step = useCallback(
    (d: number) => {
      const i = webApps.findIndex((w) => w.slug === buf)
      const n = webApps.length
      openBuf(webApps[((i < 0 ? 0 : i) + d + n) % n].slug)
    },
    [buf, openBuf],
  )

  const toggle = useCallback((slug: string) => setOpen((o) => (o === slug ? null : slug)), [])

  const quit = useCallback(() => {
    setCmd(':q')
    setTimeout(() => go('/my-works'), 260)
  }, [])

  // bouton jaune : la fenêtre file vers le dock (bas de l'écran) puis on revient au terminal
  const minimize = useCallback(() => {
    const el = win.current
    if (!el || prefersReducedMotion()) return go('/my-works')
    minimized.current = true
    gsap.to(el, {
      scaleX: 0.12,
      scaleY: 0.04,
      y: innerHeight * 0.45,
      opacity: 0,
      duration: 0.55,
      ease: 'power3.in',
      transformOrigin: '50% 100%',
      onComplete: () => go('/my-works'),
    })
  }, [])
  const minimized = useRef(false)

  // ouverture de vim : les lignes du buffer « se chargent » de haut en bas
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !buffer.current) return
    const lines = buffer.current.querySelectorAll('[data-ln]')
    // context + revert : en StrictMode l'effet tourne deux fois, un `from` seulement tué laisserait les lignes invisibles
    const ctx = gsap.context(() => {
      gsap.from(win.current, { scale: 0.92, y: 24, opacity: 0, duration: 0.6, ease: 'expo.out', delay: 0.1, clearProps: 'transform' })
      gsap.from(lines, { autoAlpha: 0, duration: 0.01, stagger: 0.022, delay: 0.45 })
    })
    return () => ctx.revert()
  }, [])

  // ligne de commande `:`
  const runCmd = (raw: string) => {
    const c = raw.replace(/^:/, '').trim()
    setCmd(null)
    if (['q', 'q!', 'wq', 'x', 'qa', 'quit'].includes(c)) return quit()
    if (c === 'help' || c === 'h') return setMessage('j/k move · ⏎ open · o fold · :bn / :bp switch · :e <n> open · :q quit')
    if (c === 'bn' || c === 'bnext') return step(1)
    if (c === 'bp' || c === 'bprev' || c === 'bprevious') return step(-1)
    if (c === 'bd' || c === 'bdelete') return buf ? closeBuf(buf) : undefined
    if (/^e\s*\d+$/.test(c)) {
      const i = Number(c.replace(/\D/g, '')) - 1
      if (webApps[i]) {
        setCursor(i)
        return openBuf(webApps[i].slug)
      }
    }
    // :set bg=dark · :set background=light · :set bg (bascule)
    const bg = c.match(/^set\s+(?:bg|background)(?:\s*=\s*(light|dark))?!?$/)
    if (bg) {
      const cur = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
      const want = (bg[1] as 'light' | 'dark' | undefined) ?? (cur === 'dark' ? 'light' : 'dark')
      if (document.documentElement.dataset.theme !== want) document.querySelector<HTMLButtonElement>('[aria-label^="Switch to"]')?.click()
      return setMessage(`background=${want}`)
    }
    setMessage(`E492: Not an editor command: ${c}`)
  }

  // clavier global (mode normal)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ('locked' in document.documentElement.dataset || cmd !== null) return
      const n = webApps.length
      // dans une fiche : j/k font défiler, ] / [ changent de projet, esc revient à la liste
      if (buf) {
        const el = buffer.current
        if (e.key === 'j' || e.key === 'ArrowDown') el?.scrollBy({ top: 80, behavior: 'smooth' })
        else if (e.key === 'k' || e.key === 'ArrowUp') el?.scrollBy({ top: -80, behavior: 'smooth' })
        else if (e.key === 'G') el?.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
        else if (e.key === 'g') el?.scrollTo({ top: 0, behavior: 'smooth' })
        else if (e.key === ']') step(1)
        else if (e.key === '[') step(-1)
        else if (e.key === 'Escape') setBuf(null)
        else if (e.key === ':') {
          setCmd(':')
          setTimeout(() => cmdField.current?.focus(), 0)
        } else return
        return e.preventDefault()
      }
      if (e.key === 'j' || e.key === 'ArrowDown') setCursor((i) => Math.min(n - 1, i + 1))
      else if (e.key === 'k' || e.key === 'ArrowUp') setCursor((i) => Math.max(0, i - 1))
      else if (e.key === 'g') setCursor(0)
      else if (e.key === 'G') setCursor(n - 1)
      else if (e.key === 'Enter') openBuf(webApps[cursor].slug)
      else if (e.key === 'o' || e.key === 'a') toggle(webApps[cursor].slug)
      else if (e.key === ':') {
        setCmd(':')
        setTimeout(() => cmdField.current?.focus(), 0)
      } else if (e.key === 'Escape') quit()
      else return
      e.preventDefault()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [cursor, cmd, toggle, quit, buf, step, openBuf])

  // ───────── construction des lignes du buffer (numérotées)
  const lines: { key: string; node: ReactNode; className?: string; row?: number }[] = []
  const push = (key: string, node: ReactNode, className?: string, row?: number) => lines.push({ key, node, className, row })

  push('h1', <span className={s.h1}># web-app/</span>)
  push('b1', '')
  push('q', <span className={s.comment}>{'> Web & app design / development — products for the web and mobile, from the first sketch to production.'}</span>)
  push('b2', '')
  push(
    'thead',
    <span className={s.thead}>
      <span />
      <span>project</span>
      <span>type</span>
      <span>year</span>
    </span>,
  )
  webApps.forEach((w, i) => {
    const isOpen = open === w.slug
    push(
      `row-${w.slug}`,
      <button
        className={s.row}
        data-cursor="hover"
        data-active={i === cursor || undefined}
        data-open={isOpen || undefined}
        onMouseEnter={() => setCursor(i)}
        onClick={() => openBuf(w.slug)}
        aria-expanded={isOpen}
      >
        <span
          className={s.fold}
          role="button"
          aria-label={isOpen ? 'Fold' : 'Unfold preview'}
          title="quick preview (o)"
          onClick={(e) => {
            e.stopPropagation()
            toggle(w.slug)
          }}
        >
          {isOpen ? '▾' : '▸'}
        </span>
        <span className={s.title}>{w.title}</span>
        <span className={s.type}>{w.type}</span>
        <span className={s.year}>
          {w.year}
          <span className={s.openHint}>open ↵</span>
        </span>
      </button>,
      s.rowLine,
      i,
    )
    if (isOpen) push(`body-${w.slug}`, <Details key={w.slug} slug={w.slug} />, s.bodyLine)
  })

  const active = webApps[cursor]

  return (
    <Page
      className={s.page}
      terminal
      // fermeture : la fenêtre se réduit et s'efface (sauf si elle file déjà vers le dock)
      onExit={() =>
        minimized.current || prefersReducedMotion() || !win.current
          ? undefined
          : new Promise<void>((resolve) =>
              void gsap.to(win.current, { scale: 0.94, opacity: 0, duration: 0.28, ease: 'power2.in', onComplete: resolve }),
            )
      }
    >
      <DualBack app="jvim" />
      <div ref={win} className={s.window} data-zoomed={zoomed || undefined}>
        {/* barre de titre macOS */}
        <div className={s.titlebar} onDoubleClick={() => setZoomed((z) => !z)}>
          <div className={s.lights}>
            <button className={s.red} aria-label="Close the editor" title="close (:q)" onClick={quit} />
            <button className={s.yellow} aria-label="Minimize" title="minimize" onClick={minimize} />
            <button className={s.green} aria-label="Zoom" title="zoom" onClick={() => setZoomed((z) => !z)} />
          </div>
          <p className={s.winTitle}>jvim — ~/my-works/web-app/projects.md</p>
          <button className={s.backBtn} onClick={quit} title="back to the terminal (:q / esc)">
            ← cd .. <kbd>:q</kbd>
          </button>
        </div>
      <div className={s.vim}>
        {/* tabline */}
        <header className={s.tabline} data-exit>
          <button className={buf ? s.tab : s.tabActive} onClick={() => setBuf(null)}>
            {FILE}
          </button>
          {tabs.map((t) => (
            <span key={t} className={buf === t ? s.tabActive : s.tab}>
              <button className={s.tabName} onClick={() => setBuf(t)}>
                {t}.md
              </button>
              <button className={s.tabClose} aria-label={`Close ${t}.md`} onClick={() => closeBuf(t)}>
                ×
              </button>
            </span>
          ))}
          <span className={s.tabFill} />
          {/* bascule de thème intégrée à l'éditeur (la bascule globale est masquée ici) */}
          <button
            className={s.tabRight}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
          >
            :set bg=<b>{theme}</b>
          </button>
        </header>

        <div className={s.body}>
          {/* NERDTree */}
          <aside className={s.nerd} data-exit>
            <p className={s.nerdHead}>NERDTree</p>
            <TermTree current="web-app" />
          </aside>

          {/* buffer */}
          <div ref={buffer} className={s.buffer} data-lenis-prevent data-exit>
            {buf ? (
              (() => {
                const i = webApps.findIndex((w) => w.slug === buf)
                const n = webApps.length
                return (
                  <CaseStudy
                    key={buf}
                    w={webApps[i]}
                    root={buffer}
                    prev={webApps[(i - 1 + n) % n]}
                    next={webApps[(i + 1) % n]}
                    onOpen={openBuf}
                    onProgress={(v) => setPct(Math.round(v * 100))}
                  />
                )
              })()
            ) : (
            <>
            {lines.map((l, i) => (
              <div key={l.key} className={`${s.line} ${l.className ?? ''}`} data-ln data-cursorline={l.row === cursor || undefined}>
                <span className={s.gutter}>{i + 1}</span>
                <div className={s.code}>{l.node}</div>
              </div>
            ))}
            {/* comme vim : les ~ ne remplissent que la place restante sous un fichier court */}
            <div className={s.tildes} aria-hidden>
              {Array.from({ length: 60 }, (_, i) => (
                <div key={`t${i}`} className={`${s.line} ${s.tilde}`}>
                  <span className={s.gutter}>~</span>
                </div>
              ))}
            </div>
            </>
            )}
          </div>
        </div>

        {/* statusline + ligne de commande */}
        <footer className={s.status} data-exit>
          <span className={s.mode}>{cmd !== null ? 'COMMAND' : 'NORMAL'}</span>
          <span className={s.branch}> main</span>
          <span className={s.file}>{buf ? `web-app/${buf}.md` : FILE}</span>
          <span className={s.fill} />
          <span className={s.meta}>markdown</span>
          <span className={s.meta}>utf-8</span>
          <span className={s.pos}>{buf ? (pct <= 1 ? 'Top' : pct >= 99 ? 'Bot' : `${pct}%`) : `${active.slug} · ${cursor + 1}:1`}</span>
        </footer>
        <div className={s.cmdline} data-exit>
          {cmd !== null ? (
            <input
              ref={cmdField}
              className={s.cmdInput}
              value={cmd}
              spellCheck={false}
              onChange={(e) => setCmd(e.target.value.startsWith(':') ? e.target.value : ':' + e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') runCmd(cmd)
                else if (e.key === 'Escape' || (e.key === 'Backspace' && cmd === ':')) setCmd(null)
                e.stopPropagation()
              }}
              onBlur={() => setCmd(null)}
            />
          ) : (
            <span className={s.message}>
              {message}
              <span className={s.hint}>{buf ? 'j/k scroll · ] [ project · esc list · :q quit' : 'j/k · ⏎ open · o preview · :q quit'}</span>
            </span>
          )}
        </div>
      </div>
      </div>
    </Page>
  )
}

/** pli déplié : description, écrans (1 à 3), lien — s'ouvre comme sur olivierlarose.com */
function Details({ slug }: { slug: string }) {
  const w = webApps.find((x) => x.slug === slug)!
  return (
    <AnimatePresence>
      <motion.div
        className={s.details}
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: 'auto', opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
      >
        <p className={s.desc}>{w.description}</p>
        <p className={s.metaLine}>
          <span className={s.status} data-status={w.status}>
            {{ online: '● online', soon: '◐ coming soon', prototype: '◇ prototype', research: '◆ PhD research' }[w.status]}
          </span>
          <span className={s.stackList}>{w.stack.join(' · ')}</span>
          {w.link ? (
            <a className={s.link} href={w.link} target="_blank" rel="noreferrer">
              see website ↗
            </a>
          ) : (
            <span className={s.noLink}>{'// no public link yet'}</span>
          )}
        </p>
        <div className={s.shots} data-count={w.images.length}>
          {w.images.slice(0, 3).map((src, i) => (
            <Fragment key={i}>
              {src ? (
                <img className={s.shot} src={src} alt={`${w.title} — screen ${i + 1}`} loading="lazy" />
              ) : (
                <span className={`${s.shot} ${s.placeholder}`}>screen {String(i + 1).padStart(2, '0')}</span>
              )}
            </Fragment>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
