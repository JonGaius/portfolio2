import { useEffect } from 'react'
import { AnimatePresence, LayoutGroup } from 'framer-motion'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ThemeProvider } from './lib/theme'
import { SmoothScroll, useScrollTopOnRoute } from './lib/smooth-scroll'
import { ScrollTrigger } from './lib/gsap'
import { trackRoute } from './lib/nav'
import { Background } from './components/Background'
import { ThemeToggle } from './components/ThemeToggle'
import { BackHome } from './components/BackHome'
import { TopScrim } from './components/TopScrim'
import { Prompt } from './components/Prompt'
import { Cursor } from './components/Cursor'
import { A11yMenu } from './components/A11yMenu'
import { CurtainProvider } from './components/Curtain'
import { FixedContact } from './components/FixedContact'
import { LinkOrchestrator } from './components/LinkOrchestrator'
import { isTerminalRoute } from './lib/terminal'
import Home from './pages/Home'
import WhoAmI from './pages/WhoAmI'
import Papers from './pages/Papers'
import Works from './pages/Works'
import WorkAi from './pages/WorkAi'
import WorkWebApp from './pages/WorkWebApp'
import WorkUiux from './pages/WorkUiux'
import WorkDraft from './pages/WorkDraft'
import NotFound from './pages/NotFound'

/** pages plein écran (éditeur…) : pas de contact fixé par-dessus */
const FULLSCREEN = ['/my-works/web-app', '/my-works/ui-ux', '/my-works/draft']

function Shell() {
  const location = useLocation()
  // pages « application » (jvim, jigma, jiro) : signalé sur <html> pour placer le bouton d'accessibilité
  useEffect(() => {
    const d = document.documentElement.dataset
    if (FULLSCREEN.includes(location.pathname)) d.appWindow = ''
    else delete d.appWindow
  }, [location.pathname])
  trackRoute(location.pathname) // avant le rendu des pages : elles savent d'où l'on vient
  useScrollTopOnRoute()

  return (
    <CurtainProvider>
      <LinkOrchestrator />
      <LayoutGroup>
        <Background />
        {!FULLSCREEN.includes(location.pathname) && <ThemeToggle />}
        <Prompt />
        <Cursor />
        <A11yMenu />
        {/* dans le terminal, c'est la croix de la fenêtre (TermBar) qui ramène à la home */}
        <AnimatePresence>
          {location.pathname !== '/' && !isTerminalRoute(location.pathname) && <BackHome key="back" />}
        </AnimatePresence>
        {/* voile sous le bouton retour quand le texte défile dessous */}
        {location.pathname !== '/' && !isTerminalRoute(location.pathname) && !FULLSCREEN.includes(location.pathname) && <TopScrim />}
        <AnimatePresence>{location.pathname !== '/' && !FULLSCREEN.includes(location.pathname) && <FixedContact key="contact" />}</AnimatePresence>

        {/* pas de mode="wait" : l'ancienne et la nouvelle page coexistent (superposées)
            le temps que les éléments partagés (logo, chemin) voyagent de l'une à l'autre */}
        <div className="stage">
          <AnimatePresence custom={location.pathname} onExitComplete={() => ScrollTrigger.refresh()}>
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Home />} />
              <Route path="/who-am-i" element={<WhoAmI />} />
              <Route path="/my-papers" element={<Papers />} />
              <Route path="/my-paper" element={<Navigate to="/my-papers" replace />} />
              <Route path="/my-works" element={<Works />} />
              <Route path="/my-works/ai" element={<WorkAi />} />
              <Route path="/my-works/web-app" element={<WorkWebApp />} />
              <Route path="/my-works/ui-ux" element={<WorkUiux />} />
              <Route path="/my-works/draft" element={<WorkDraft />} />
              <Route path="/my-works/:slug" element={<NotFound />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AnimatePresence>
        </div>
      </LayoutGroup>
    </CurtainProvider>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <SmoothScroll>
        <Shell />
      </SmoothScroll>
    </ThemeProvider>
  )
}
