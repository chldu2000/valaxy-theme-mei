/**
 * Signals: posts on the Information landing page. Each post is a dark line in
 * an absorption spectrum (its place in time) and a row in a year-grouped list
 * (with a dot bar whose density follows its word count).
 * Pure helpers only, so they can be tested without a Vue app.
 */

export interface SignalPost {
  path?: string
  date?: string | number | Date
  updated?: string | number | Date
}

/** Valaxy's `wordCount` is `'834'` or `'1.2k'`; returns the number of words, or null. */
export function parseWordCount(value: unknown): number | null {
  if (typeof value === 'number')
    return Number.isFinite(value) && value > 0 ? value : null
  if (typeof value !== 'string')
    return null
  const match = value.trim().match(/^(\d+(?:\.\d+)?)\s*(k?)$/i)
  if (!match)
    return null
  const words = Number(match[1]) * (match[2] ? 1000 : 1)
  return words > 0 ? words : null
}

export const DENSITY_MIN = 3
export const DENSITY_MAX = 18

/**
 * Dots in a post's density bar: logarithmic in words, so a short note and a long
 * essay both read clearly. Up to 100 words → 3 dots, each doubling adds 3.
 */
export function signalDensity(words: number | null) {
  if (!words)
    return 0
  const dots = Math.round(DENSITY_MIN + 3 * Math.log2(words / 100))
  return Math.min(DENSITY_MAX, Math.max(DENSITY_MIN, dots))
}

export function timeOf(post: SignalPost, orderBy: 'date' | 'updated' = 'date') {
  const time = +new Date(post[orderBy] || post.date || '')
  return Number.isNaN(time) ? null : time
}

export interface SignalYear<T> {
  year: string
  posts: T[]
}

/**
 * Newest first, grouped by year. `yearOf` formats the year in the site's
 * timezone. Pinned posts (`top`) are not special here: this is a timeline.
 */
export function groupByYear<T extends SignalPost>(
  posts: T[],
  yearOf: (post: T) => string,
  orderBy: 'date' | 'updated' = 'date',
): SignalYear<T>[] {
  const sorted = posts
    .filter(post => timeOf(post, orderBy) !== null)
    .sort((a, b) => (timeOf(b, orderBy)! - timeOf(a, orderBy)!) || (a.path || '').localeCompare(b.path || ''))
  const groups: SignalYear<T>[] = []
  for (const post of sorted) {
    const year = yearOf(post)
    const last = groups.at(-1)
    if (last?.year === year)
      last.posts.push(post)
    else
      groups.push({ year, posts: [post] })
  }
  return groups
}

/** Margin kept free at both ends of the spectrum, as a fraction of its width. */
export const SPECTRUM_PAD = 0.03

/**
 * Where a moment sits on the spectrum, 0–1 from oldest to newest.
 * A single moment (or an empty range) sits in the middle.
 */
export function spectrumPosition(time: number, start: number, end: number) {
  if (!(end > start))
    return 0.5
  const t = Math.min(1, Math.max(0, (time - start) / (end - start)))
  return SPECTRUM_PAD + t * (1 - 2 * SPECTRUM_PAD)
}

/** The index of the line nearest to `x` (0–1), or -1 when there are none. */
export function nearestLine(positions: number[], x: number) {
  let best = -1
  let distance = Infinity
  positions.forEach((p, i) => {
    const d = Math.abs(p - x)
    if (d < distance) {
      distance = d
      best = i
    }
  })
  return best
}
