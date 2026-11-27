import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Page, BOOK_ROUTE } from '@/features/navigation/Page'
import { flip } from '@/features/navigation/flip'
import { Logo } from '@/components/Logo'
import { ScrambleLink } from './ScrambleLink'
import { Contact } from '@/components/Contact'
import { gsap, useGSAP, SCRAMBLE_CHARS, prefersReducedMotion } from '@/lib/gsap'
import { navState, travel, INTRO } from '@/features/navigation/nav'
import { lock, unlock } from '@/features/navigation/lock'
import { isTerminalRoute } from '@/features/terminal/terminal'
import { useCurtain } from '@/features/navigation/Curtain'
import { useLogoMotion, logoIntro } from './useLogoMotion'
import s from './Home.module.scss'

// band : la bande noire (survol + rideau au clic) — réservée à who-am-i
const NAV = [
  { to: '/who-am-i', label: './who-am-i', band: true },
  { to: '/my-papers', label: './my-papers', band: false },
  { to: '/my-works', label: './my-works', band: false },
]

export default function Home() {
  const root = useRef<HTMLDivElement>(null)
  const logo = useRef<SVGSVGElement>(null)
  // première visite → grande intro ; retour d'une page → les éléments reviennent à leur place
  // figés au montage : navState change pendant la vie de la page (l'intro le met à jour)
  const [{ firstVisit, from }] = useState(() => ({ firstVisit: !navState.introPlayed, from: navState.prev }))
  const curtain = useCurtain()
  // survol de ./my-papers : le coin de la page se soulève
  const setCorner = (on: boolean) => {
    const page = root.current?.closest('main')
    if (!page) return
    on ? flip.peek(page) : flip.unpeek(page)
  }
  const centerY = (el: Element) => {
    const r = el.getBoundingClientRect()
    return r.top + r.height / 2
  }

  const introRunning = useRef(false)
  useLogoMotion(logo, { busy: () => introRunning.current })

  // survols désactivés tant que l'entrée n'est pas finie (intro complète : relâché par la timeline)
  useEffect(() => {
    lock('enter:home')
    if (firstVisit && !prefersReducedMotion()) return () => unlock('enter:home')
    const t = window.setTimeout(() => unlock('enter:home'), from === BOOK_ROUTE ? 1500 : 1300)
    return () => (clearTimeout(t), unlock('enter:home'))
  }, [firstVisit, from])

  /**
   * Intro (1re visite), dans l'ordre :
   *   1. la ligne de commande tape « cd ~ » (Prompt)
   *   2. le logo se trace et s'encre AU CENTRE de l'écran
   *   3. il remonte à sa place
   *   4. les commandes se « compilent », puis le contact apparaît
   */
  useGSAP(
    () => {
      navState.introPlayed = true
      if (!firstVisit || prefersReducedMotion() || !logo.current) return
      const svg = logo.current
      const labels = gsap.utils.toArray<HTMLElement>('[data-label]', root.current)
      const texts = NAV.map((n) => n.label) // source sûre (le DOM peut avoir été vidé par un 1er passage StrictMode)
      const contact = root.current!.querySelector('[data-intro-contact]')

      // état de départ (immédiat, avant la 1re image) : rien d'autre que le logo
      const r = svg.getBoundingClientRect()
      const toCenter = innerHeight / 2 - (r.top + r.height / 2)
      gsap.set(svg, { y: toCenter, opacity: 0 })
      gsap.set(labels, { textContent: '' })
      gsap.set(contact, { opacity: 0, y: 10 })
      introRunning.current = true

      const tl = gsap.timeline({
        delay: INTRO.logoStart,
        onComplete: () => (introRunning.current = false),
      })
      tl.set(svg, { opacity: 1 })
        .add(logoIntro(svg))
        // 3. le logo remonte laisser la place
        .addLabel('rise', '-=0.15')
        .to(svg, { y: 0, duration: 0.9, ease: 'expo.inOut' }, 'rise')
        // 4. les commandes se compilent pendant la fin de la remontée, puis le contact
        .addLabel('rest', 'rise+=0.55')
      labels.forEach((el, i) => {
        tl.to(el, { duration: 0.9, ease: 'none', scrambleText: { text: texts[i], chars: SCRAMBLE_CHARS, speed: 0.8 } }, `rest+=${i * 0.12}`)
      })
      tl.to(contact, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 'rest+=0.6')
        // les survols se réactivent dès que les commandes sont lisibles
        .call(() => unlock('enter:home'), undefined, 'rest+=1')
    },
    { scope: root },
  )

  return (
    <Page className={s.home} turnIn={from === BOOK_ROUTE}>
      <div ref={root} className={s.center}>
        <motion.div layoutId="logo" transition={{ layout: travel }} className={s.logoWrap} data-cursor="hover" data-push>
          <Logo ref={logo} className={s.logo} />
        </motion.div>
        <h1 className="sr-only">Jonathan Gaius KAMBIRE</h1>

        <nav
          className={s.nav}
          aria-label="Main"
          onMouseLeave={() => (curtain.hide(), setCorner(false))}
          onBlur={() => (curtain.hide(), setCorner(false))}
        >
          {NAV.map((n, i) => {
            const returning = from === n.to // l'élément qui revient de sa page
            return (
              <motion.div
                key={n.to}
                // my-papers arrive en tournant la page : pas de vol partagé
                // my-papers (page tournée) et my-works (terminal) ont leur propre transition
                layoutId={n.to === BOOK_ROUTE || n.to === '/my-works' ? undefined : `path-${n.to}`}
                className={s.itemWrap}
                data-exit
                transition={{
                  layout: travel,
                  fontWeight: { duration: 0.6, delay: 0.5 },
                  opacity: { duration: 0.6, delay: 0.55 + i * 0.08 },
                }}
                initial={
                  firstVisit || from === BOOK_ROUTE || isTerminalRoute(from ?? '')
                    ? false
                    : returning
                      ? { fontWeight: 400 }
                      : { opacity: 0 }
                }
                animate={{ fontWeight: 700, opacity: 1 }}
              >
                <ScrambleLink
                  to={n.to}
                  text={n.label}
                  className={s.item}
                  data-magnetic
                  data-band={n.band || undefined}
                  onMouseEnter={(e) => {
                    n.band ? curtain.show(centerY(e.currentTarget)) : curtain.hide()
                    setCorner(n.to === BOOK_ROUTE)
                  }}
                  onFocus={(e) => {
                    n.band ? curtain.show(centerY(e.currentTarget)) : curtain.hide()
                    setCorner(n.to === BOOK_ROUTE)
                  }}
                />
              </motion.div>
            )
          })}
        </nav>

        <motion.div
          data-exit
          data-intro-contact
          // 1re visite : c'est la timeline d'intro (GSAP) qui le fait apparaître
          initial={firstVisit || isTerminalRoute(from ?? '') ? false : { opacity: 0, y: 8 }}
          animate={firstVisit || isTerminalRoute(from ?? '') ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <Contact className={s.contact} />
        </motion.div>
      </div>
    </Page>
  )
}
