/** préférences d'accessibilité — appliquées sur <html> (data-*) et gardées dans localStorage */
export type A11y = { hand: 'right' | 'left'; motion: 'full' | 'reduce'; text: 'normal' | 'large'; cursor: 'custom' | 'native' }

const KEY = 'jk-a11y'
export const DEFAULTS: A11y = { hand: 'right', motion: 'full', text: 'normal', cursor: 'custom' }

export function readA11y(): A11y {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return DEFAULTS
  }
}

export function applyA11y(a: A11y) {
  const d = document.documentElement.dataset
  d.hand = a.hand
  d.motion = a.motion
  d.text = a.text
  d.cursorMode = a.cursor
  localStorage.setItem(KEY, JSON.stringify(a))
  window.dispatchEvent(new CustomEvent('a11y-change', { detail: a }))
}
