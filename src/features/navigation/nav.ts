/**
 * Mémorise d'où l'on vient, pour orchestrer les transitions partagées
 * (mis à jour pendant le rendu de <Shell>, avant celui des pages).
 */
export const navState = {
  prev: null as string | null,
  current: null as string | null,
  /** l'intro de la home n'est jouée qu'une fois */
  introPlayed: false,
}

export function trackRoute(pathname: string) {
  if (navState.current === pathname) return
  navState.prev = navState.current
  navState.current = pathname
}

/** courbe commune aux éléments partagés qui « voyagent » d'une page à l'autre */
export const travel = { type: 'tween', duration: 1, ease: [0.83, 0, 0.17, 1] } as const

/** Intro de la home (1re visite) : la ligne de commande tape d'abord, puis le logo, puis le reste */
export const INTRO = {
  promptDelay: 0.2, // s avant que « cd ~ » ne se tape
  promptCharTime: 0.06, // s / caractère
  logoStart: 0.75, // le logo commence une fois la commande tapée
}

/**
 * Navigue en passant par l'orchestrateur de liens (sortie animée → transition → entrée),
 * exactement comme un clic sur un <a> : utile depuis le clavier ou une commande tapée.
 */
export function go(to: string) {
  const a = document.createElement('a')
  a.href = to
  a.hidden = true
  document.body.appendChild(a)
  a.click()
  a.remove()
}
