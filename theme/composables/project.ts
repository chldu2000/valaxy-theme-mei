/**
 * Projects: the Matter zone lays them out as elements of a periodic table.
 * Each project is one Markdown page under the Matter link; its element number,
 * symbol and state of matter come from its frontmatter.
 * Pure helpers without imports, so they can be tested without a Vue app and
 * loaded by the theme's Node side.
 */

/** Same as `normalizePath` in zone.ts, repeated to keep this module import-free. */
function normalizePath(path: string) {
  return path
    .replace(/[?#].*$/, '')
    .replace(/\.html$/, '')
    .replace(/\/index$/, '')
    .replace(/\/+$/, '')
}

/** What the author writes in `status`. */
export type ProjectStatus = 'stable' | 'active' | 'experimental' | 'archived'
/** How the theme draws it. */
export type ProjectState = 'solid' | 'liquid' | 'gas' | 'plasma'

export const PROJECT_STATES: Record<ProjectStatus, ProjectState> = {
  stable: 'solid',
  active: 'liquid',
  experimental: 'gas',
  archived: 'plasma',
}

export const PROJECT_STATUSES = Object.keys(PROJECT_STATES) as ProjectStatus[]

/** Unknown or missing `status` counts as stable. */
export function projectStatus(value: unknown): ProjectStatus {
  return typeof value === 'string' && value in PROJECT_STATES ? value as ProjectStatus : 'stable'
}

/**
 * Which project layout a route gets from its path: `projects` for the Matter
 * link itself, `project` for pages under it, null otherwise (or when the link
 * is external or the homepage).
 */
export function projectLayoutOf(path: string, base: string | undefined): 'projects' | 'project' | null {
  if (!base || /^(?:[a-z][a-z\d+.-]*:)?\/\//i.test(base))
    return null
  const root = normalizePath(base)
  if (!root)
    return null
  const here = normalizePath(path)
  if (here === root)
    return 'projects'
  return here.startsWith(`${root}/`) ? 'project' : null
}

/** Whether a Markdown body has anything to show besides comments and whitespace. */
export function hasBody(content: string) {
  return content.replace(/<!--[\s\S]*?-->/g, '').trim().length > 0
}

export interface NumberedSource {
  path?: string
  date?: string | number | Date
  number?: unknown
}

function timeOf(item: NumberedSource) {
  const time = +new Date(item.date ?? '')
  return Number.isNaN(time) ? Infinity : time
}

function explicitNumber(value: unknown) {
  const n = typeof value === 'string' ? Number(value) : value
  return typeof n === 'number' && Number.isInteger(n) && n > 0 ? n : null
}

/**
 * Element numbers, oldest project first. A frontmatter `number` keeps its
 * place; the rest fill the free numbers in date order (then by path), so an
 * old project added later can be pinned without renumbering the others.
 * Returned in number order.
 */
export function numberProjects<T extends NumberedSource>(items: T[]): (T & { n: number })[] {
  const pinned = items.flatMap((item) => {
    const n = explicitNumber(item.number)
    return n ? [{ ...item, n }] : []
  })
  const taken = new Set(pinned.map(item => item.n))
  const rest = items
    .filter(item => !explicitNumber(item.number))
    .sort((a, b) => (timeOf(a) - timeOf(b)) || (a.path || '').localeCompare(b.path || ''))

  let next = 1
  const filled = rest.map((item) => {
    while (taken.has(next))
      next++
    taken.add(next)
    return { ...item, n: next }
  })

  return [...pinned, ...filled].sort((a, b) => (a.n - b.n) || (a.path || '').localeCompare(b.path || ''))
}

/** `vX` → `Vx`: capital first, the rest lower case, as chemical symbols are written. */
export function formatSymbol(symbol: string) {
  const chars = [...symbol.trim()].slice(0, 3)
  return chars.map((ch, i) => i ? ch.toLowerCase() : ch.toUpperCase()).join('')
}

/**
 * Candidate symbols for a title, best first: the initials of its first two
 * words (`Valaxy Theme MEI` → `Vt`), then its first letter with each later
 * letter (`Va`, `Vl`, …). Titles without Latin letters fall back to their
 * first character.
 */
export function symbolCandidates(title: string) {
  const words = title.split(/[^a-z\d]+/i).filter(word => /[a-z]/i.test(word))
  if (!words.length) {
    const first = [...title.trim()][0]
    return first ? [first] : []
  }
  const letters = words.join('').replace(/[^a-z]/gi, '')
  const lead = letters[0]
  const candidates: string[] = []
  if (words.length > 1)
    candidates.push(lead + words[1].replace(/[^a-z]/gi, '')[0])
  for (const ch of letters.slice(1))
    candidates.push(lead + ch)
  candidates.push(lead)
  return [...new Set(candidates.filter(Boolean).map(formatSymbol))]
}

export interface SymbolSource {
  title: string
  symbol?: unknown
}

/**
 * Symbols for projects in element order. A frontmatter `symbol` is used as
 * written (formatted); others take their first candidate that is still free,
 * or their first candidate when every one is taken.
 */
export function assignSymbols<T extends SymbolSource>(items: T[]): string[] {
  const own = items.map(item => typeof item.symbol === 'string' && item.symbol.trim() ? formatSymbol(item.symbol) : null)
  const taken = new Set(own.filter(Boolean))
  return items.map((item, i) => {
    if (own[i])
      return own[i]!
    const candidates = symbolCandidates(item.title)
    const symbol = candidates.find(c => !taken.has(c)) ?? candidates[0] ?? '?'
    taken.add(symbol)
    return symbol
  })
}

/** Mass as shown in a tile: numbers shortened (`1234` → `1.2k`), text as written. */
export function formatMass(value: unknown) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    if (Math.abs(value) >= 1e6)
      return `${+(value / 1e6).toFixed(1)}M`
    if (Math.abs(value) >= 1e3)
      return `${+(value / 1e3).toFixed(1)}k`
    return String(value)
  }
  return typeof value === 'string' ? value.trim() : ''
}

/** Element numbers are written with at least two digits, as in `01`. */
export function formatNumber(n: number) {
  return String(n).padStart(2, '0')
}
