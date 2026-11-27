import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { leave } from '../lib/leave'
import { lock, unlock } from '../lib/lock'
import { useCurtain } from './Curtain'
import { typeInPrompt } from './Prompt'
import { IDENTITY_ROUTES, isTerminalRoute } from '../lib/terminal'

/**
 * Intercepte tous les liens internes du site (avant React Router) :
 *   1. sortie de la page courante (leave) — on attend qu'elle soit finie
 *   2. puis transition + navigation (rideau pour les liens [data-band], sinon navigate)
 *   3. l'entrée de la nouvelle page est gérée par la page elle-même
 */
export function LinkOrchestrator() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const curtain = useCurtain()
  const busy = useRef(false)
  const current = useRef(pathname)
  current.current = pathname

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]')
      if (!a || a.target === '_blank') return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin) return // mailto, liens externes…
      e.preventDefault() // React Router ne navigue pas si l'évènement est déjà « prevented »
      const to = url.pathname
      if (busy.current || to === current.current) return
      busy.current = true
      lock('exit') // plus de survol pendant la sortie / la transition

      // home → terminal : pas de fondu de sortie, la ligne de shell tape `clear`
      // (puis la page tout entière est poussée vers le haut, cf. Page / pushUp)
      const exit =
        current.current === '/' && isTerminalRoute(to)
          ? typeInPrompt('clear')
          : (isTerminalRoute(current.current) && to === '/') ||
              IDENTITY_ROUTES.includes(to) ||
              IDENTITY_ROUTES.includes(current.current)
            ? Promise.resolve() // la page de départ/arrivée joue sa propre transition
            : leave(a, to)
      exit
        .then(() => {
          if (a.hasAttribute('data-band')) {
            const r = a.getBoundingClientRect()
            return curtain.go(to, r.top + r.height / 2)
          }
          navigate(to)
        })
        .finally(() => {
          busy.current = false
          // la nouvelle page a posé son propre verrou d'entrée : on peut lâcher celui de sortie
          requestAnimationFrame(() => unlock('exit'))
        })
    }
    document.addEventListener('click', onClick, true) // capture : avant le listener de React
    return () => document.removeEventListener('click', onClick, true)
  }, [navigate, curtain])

  return null
}
