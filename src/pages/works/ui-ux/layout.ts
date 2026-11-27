/** Where images land on a project's board: a sketchbook composition, not a grid. */

type Slot = { l: number; t: number; w: number; r: number }

/** free positions (in % of the board) by number of images: left, top, width, rotation */
const SLOTS: Record<number, Slot[]> = {
  1: [{ l: 18, t: 6, w: 52, r: -2 }],
  2: [
    { l: 6, t: 10, w: 38, r: -3 },
    { l: 50, t: 0, w: 40, r: 2.5 },
  ],
  3: [
    { l: 2, t: 14, w: 40, r: -2.5 },
    { l: 46, t: 0, w: 22, r: 3 },
    { l: 70, t: 22, w: 26, r: -1.5 },
  ],
  4: [
    { l: 2, t: 8, w: 20, r: -3 },
    { l: 26, t: 0, w: 20, r: 1.5 },
    { l: 52, t: 12, w: 20, r: -1 },
    { l: 77, t: 2, w: 20, r: 2.5 },
  ],
  5: [
    { l: 0, t: 4, w: 30, r: -2.5 },
    { l: 35, t: 0, w: 28, r: 1.5 },
    { l: 68, t: 8, w: 30, r: -1 },
    { l: 12, t: 54, w: 32, r: 2 },
    { l: 54, t: 50, w: 34, r: -2 },
  ],
  6: [
    { l: 0, t: 6, w: 28, r: -2 },
    { l: 34, t: 0, w: 22, r: 2.5 },
    { l: 62, t: 4, w: 22, r: -1.5 },
    { l: 4, t: 54, w: 30, r: 1.5 },
    { l: 40, t: 50, w: 26, r: -2.5 },
    { l: 72, t: 56, w: 26, r: 2 },
  ],
  8: [
    { l: 0, t: 6, w: 23, r: -2 },
    { l: 25.5, t: 0, w: 23, r: 1.5 },
    { l: 51, t: 8, w: 23, r: -1 },
    { l: 76.5, t: 2, w: 23, r: 2 },
    { l: 2, t: 52, w: 23, r: 1.5 },
    { l: 27.5, t: 58, w: 23, r: -2 },
    { l: 53, t: 50, w: 23, r: 2.5 },
    { l: 77, t: 56, w: 23, r: -1.5 },
  ],
}

export const slotsFor = (n: number): Slot[] =>
  SLOTS[n] ?? Array.from({ length: n }, (_, i) => ({ l: (i % 4) * 25 + 1, t: Math.floor(i / 4) * 55 + (i % 2) * 8, w: 22, r: (i % 3) - 1.5 }))

/** many images: columns of prints, alternating tilts */
export const TILTS = [-2.2, 1.6, -0.8, 2.4, -1.6, 0.9]

/** free composition up to 6 images, columns beyond */
export const FREE_MAX = 6
