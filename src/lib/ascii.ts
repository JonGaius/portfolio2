import { LOGO_FULL } from './logoFull'

/**
 * ASCII art calculé à partir du vrai monogramme .Ꝁ (chemins SVG → canvas → caractères).
 * Les glyphes de bloc rendent bien en JetBrains Mono.
 */
const LOGO_PATHS = [
  'M4.27414 35.7067C2.97638 35.7067 1.93253 35.3241 1.14259 34.559C0.380864 33.7655 0 32.717 0 31.4134C0 30.0815 0.380864 29.0329 1.14259 28.2678C1.93253 27.5027 2.97638 27.1201 4.27414 27.1201C5.60011 27.1201 6.64396 27.5027 7.40569 28.2678C8.16742 29.0329 8.54829 30.0815 8.54829 31.4134C8.54829 32.717 8.16742 33.7655 7.40569 34.559C6.64396 35.3241 5.60011 35.7067 4.27414 35.7067Z',
  'M6.79671 39.9575L21.3965 0H27.9558L13.356 39.9575H6.79671Z',
  'M36.403 40C34.8795 40 33.5112 39.6741 32.2981 39.0223C31.1132 38.3705 30.1963 37.4495 29.5474 36.2593C28.9267 35.0974 28.6728 33.723 28.7857 32.136L29.2088 25.9724C29.2653 25.0655 29.0114 24.3429 28.4471 23.8045C27.8829 23.266 27.1494 22.9968 26.2466 22.9968H20.9568V17.0457H26.2466C27.1494 17.0457 27.8829 16.7765 28.4471 16.238C29.0114 15.6713 29.2653 14.9486 29.2088 14.0701L28.7857 7.65143C28.701 6.09281 28.969 4.74672 29.5897 3.61318C30.2104 2.45129 31.1132 1.55863 32.2981 0.935176C33.483 0.311725 34.8513 0 36.403 0H40V5.95112H37.6725C36.8826 5.95112 36.2478 6.14949 35.7682 6.54623C35.2886 6.94297 35.077 7.59476 35.1334 8.50159L35.5566 14.9203C35.6694 16.4789 35.1193 17.74 33.9062 18.7035C32.7213 19.6387 31.085 19.9896 28.9973 19.9896C31.085 19.9896 32.7213 20.3046 33.9062 21.2965C35.1193 22.26 35.6694 23.5352 35.5566 25.1222L35.1334 31.4984C35.1052 32.2635 35.3309 32.887 35.8105 33.3688C36.2901 33.8222 36.9108 34.0489 37.6725 34.0489H40V40H36.403Z',
]

const RAMP = ' ░▒▓█'

/**
 * Rasterise des chemins SVG en ASCII. Une cellule mono fait ~0.6 (largeur) × 1 (hauteur,
 * line-height 1) : on dessine étiré horizontalement pour garder les proportions à l'écran.
 */
export function asciiFromPaths(paths: string[], vbW: number, vbH: number, cols: number, cellW = 0.6): string[] {
  const ratio = vbH / vbW
  const rows = Math.max(4, Math.round(cols * cellW * ratio * 1.08))
  const S = 8 // sur-échantillonnage par cellule
  const c = document.createElement('canvas')
  c.width = cols * S
  c.height = rows * S
  const ctx = c.getContext('2d', { willReadFrequently: true })
  if (!ctx) return []
  // largeur du dessin en « unités visuelles » (1 unité = hauteur d'une cellule)
  const Wv = Math.min(cols * cellW, rows / ratio) * 0.94
  const sx = (Wv / vbW) * (S / cellW)
  const sy = (Wv / vbW) * S
  ctx.translate((c.width - vbW * sx) / 2, (c.height - vbH * sy) / 2)
  ctx.scale(sx, sy)
  ctx.fillStyle = '#fff'
  paths.forEach((d) => ctx.fill(new Path2D(d)))

  const data = ctx.getImageData(0, 0, c.width, c.height).data
  const lines: string[] = []
  for (let y = 0; y < rows; y++) {
    let line = ''
    for (let x = 0; x < cols; x++) {
      let sum = 0
      for (let yy = 0; yy < S; yy++)
        for (let xx = 0; xx < S; xx++) sum += data[((y * S + yy) * c.width + (x * S + xx)) * 4 + 3]
      const v = sum / (S * S * 255)
      line += RAMP[Math.min(RAMP.length - 1, Math.round(v * (RAMP.length - 1) + 0.15))]
    }
    lines.push(line.replace(/\s+$/, ''))
  }
  while (lines.length && !lines[0].trim()) lines.shift()
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop()
  return lines
}

/** monogramme .Ꝁ */
export const logoAscii = (cols = 30) => asciiFromPaths(LOGO_PATHS, 40, 40, cols)

/** logo complet : .Ꝁ + « Jonathan Gaius » */
export const logoFullAscii = (cols = 96) => asciiFromPaths(LOGO_FULL.paths, LOGO_FULL.width, LOGO_FULL.height, cols)
