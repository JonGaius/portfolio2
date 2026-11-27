import { useEffect } from 'react'

/**
 * Verrou d'interactions : tant qu'une animation d'entrée ou de sortie tourne, les survols
 * (CSS :hover, scramble, bande, coin de page, magnétisme…) sont désactivés.
 * Implémentation : <html data-locked> → body { pointer-events: none } (le curseur custom,
 * écouté sur window, continue de bouger).
 */
const holders = new Set<string>()

function sync() {
  if (holders.size) document.documentElement.dataset.locked = ''
  else delete document.documentElement.dataset.locked
}

export function lock(key: string) {
  holders.add(key)
  sync()
}

export function unlock(key: string) {
  holders.delete(key)
  sync()
}

/** verrouille le temps de l'entrée d'une page (relâché après `seconds`, ou au démontage) */
export function useEnterLock(key: string, seconds: number) {
  useEffect(() => {
    const k = `enter:${key}`
    lock(k)
    const t = window.setTimeout(() => unlock(k), seconds * 1000)
    return () => {
      clearTimeout(t)
      unlock(k)
    }
  }, [key, seconds])
}
