/**
 * Geometry for the homepage M·E·I field.
 * Coordinates live in a fixed 1000 × 770 viewBox shared by the SVG frame and the canvas.
 * The margins leave room for the vertex words: one above the apex, two below the base.
 */

export type MeiKey = 'matter' | 'energy' | 'information'

export interface Point {
  x: number
  y: number
}

export const FIELD_WIDTH = 1000
export const FIELD_HEIGHT = 770

/** Equilateral triangle, side 680: E at the apex, M bottom-left, I bottom-right. */
export const FIELD_VERTICES: Record<MeiKey, Point> = {
  energy: { x: 500, y: 95 },
  matter: { x: 160, y: 684 },
  information: { x: 840, y: 684 },
}

export const FIELD_KEYS: MeiKey[] = ['matter', 'energy', 'information']

/** The word shown at each vertex at rest. */
export const FIELD_WORDS: Record<MeiKey, string> = {
  matter: 'Matter',
  energy: 'Energy',
  information: 'Information',
}

/** What each word turns into on hover, unless `themeConfig.field[key].text` is set. */
export const FIELD_TARGETS: Record<MeiKey, string> = {
  matter: 'Projects',
  energy: 'Résumé',
  information: 'Blog',
}

export const FIELD_CENTROID: Point = {
  x: (FIELD_VERTICES.matter.x + FIELD_VERTICES.energy.x + FIELD_VERTICES.information.x) / 3,
  y: (FIELD_VERTICES.matter.y + FIELD_VERTICES.energy.y + FIELD_VERTICES.information.y) / 3,
}

/** Each edge carries the physical relation between its two vertices. */
export const FIELD_EDGES: { from: MeiKey, to: MeiKey, formula: string }[] = [
  { from: 'matter', to: 'energy', formula: 'E = mc²' },
  { from: 'energy', to: 'information', formula: 'E ≥ kT ln 2' },
  { from: 'information', to: 'matter', formula: 'It from Bit' },
]

/** Barycentric weights of `p` relative to (matter, energy, information). */
export function barycentric(p: Point): [number, number, number] {
  const { matter: a, energy: b, information: c } = FIELD_VERTICES
  const det = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y)
  const wa = ((b.y - c.y) * (p.x - c.x) + (c.x - b.x) * (p.y - c.y)) / det
  const wb = ((c.y - a.y) * (p.x - c.x) + (a.x - c.x) * (p.y - c.y)) / det
  return [wa, wb, 1 - wa - wb]
}

export function isInsideField(p: Point, tolerance = 0) {
  return barycentric(p).every(w => w >= -tolerance)
}

/** Pulls a point back inside the triangle (not an exact projection, but continuous). */
export function clampToField(p: Point): Point {
  const w = barycentric(p).map(v => Math.max(0, v))
  const sum = w[0] + w[1] + w[2]
  const { matter: a, energy: b, information: c } = FIELD_VERTICES
  return {
    x: (w[0] * a.x + w[1] * b.x + w[2] * c.x) / sum,
    y: (w[0] * a.y + w[1] * b.y + w[2] * c.y) / sum,
  }
}

/**
 * Path for text running along an edge, just outside the triangle and always
 * reading left to right. Text whose glyphs would point into the triangle
 * (the base) is pushed further out so it clears the edge.
 */
export function edgeTextPath(a: Point, b: Point, gap = 16, textHeight = 16): string {
  const [from, to] = a.x <= b.x ? [a, b] : [b, a]
  const dx = to.x - from.x
  const dy = to.y - from.y
  const len = Math.hypot(dx, dy)
  // Glyph "up" for a left-to-right baseline is the direction's left-hand normal.
  const up = { x: dy / len, y: -dx / len }
  const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }
  const upIsOutward = up.x * (mid.x - FIELD_CENTROID.x) + up.y * (mid.y - FIELD_CENTROID.y) > 0
  const offset = upIsOutward ? gap : -(gap + textHeight)
  const ox = up.x * offset
  const oy = up.y * offset
  const r = (n: number) => Math.round(n * 10) / 10
  return `M${r(from.x + ox)} ${r(from.y + oy)}L${r(to.x + ox)} ${r(to.y + oy)}`
}

export function distanceToSegment(p: Point, a: Point, b: Point) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)))
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
}

export function lerpPoint(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}

/** Hexagonal dot grid filling the triangle, kept a little away from the edges. */
export function fieldDots(step = 18, inset = 0.012): Point[] {
  const dots: Point[] = []
  const rowHeight = step * Math.sqrt(3) / 2
  let row = 0
  for (let y = FIELD_VERTICES.energy.y; y <= FIELD_VERTICES.matter.y; y += rowHeight, row++) {
    for (let x = FIELD_VERTICES.matter.x + (row % 2) * step / 2; x <= FIELD_VERTICES.information.x; x += step) {
      if (isInsideField({ x, y }) && barycentric({ x, y }).every(w => w >= inset))
        dots.push({ x, y })
    }
  }
  return dots
}
