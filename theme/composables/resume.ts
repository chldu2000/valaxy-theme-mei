/**
 * Résumé: the Energy zone draws experience as an energy-level diagram and
 * skills as an emission spectrum. Data comes from the `resume` frontmatter of
 * the Energy link's page.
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

/** `resume` for the Energy link itself, null otherwise (or when the link is external or the homepage). */
export function resumeLayoutOf(path: string, base: string | undefined): 'resume' | null {
  if (!base || /^(?:[a-z][a-z\d+.-]*:)?\/\//i.test(base))
    return null
  const root = normalizePath(base)
  return root && normalizePath(path) === root ? 'resume' : null
}

// ─── Web / print ────────────────────────────────────────────────────────────

/** Where an entry is shown: in the browser, on paper, or both. */
export type ResumeMedium = 'web' | 'print'

export interface Visibility {
  /** `false`: print only. */
  web?: unknown
  /** `false`: web only. */
  print?: unknown
}

export function shownIn(item: Visibility, medium: ResumeMedium) {
  return item[medium] !== false
}

/** Class for an entry shown in only one medium (see `mei-web-only` / `mei-print-only`). */
export function mediumClass(item: Visibility) {
  if (item.web === false && item.print === false)
    return 'hidden'
  if (item.web === false)
    return 'mei-print-only'
  if (item.print === false)
    return 'mei-web-only'
  return undefined
}

// ─── Months ─────────────────────────────────────────────────────────────────

export interface Month {
  year: number
  /** 1–12, or null when only the year is known. */
  month: number | null
}

const PRESENT = /^(?:present|now|current|至今|现在)$/i

/** `2016-09`, `2016.9`, `2016/09`, `2016`, an ISO string or a Date → a month; anything else → null. */
export function parseMonth(value: unknown): Month | null {
  if (value instanceof Date)
    return Number.isNaN(+value) ? null : { year: value.getUTCFullYear(), month: value.getUTCMonth() + 1 }
  if (typeof value === 'number' && Number.isInteger(value) && value > 999 && value < 10000)
    return { year: value, month: null }
  if (typeof value !== 'string')
    return null
  const match = value.trim().match(/^(\d{4})(?:[-./](\d{1,2}))?/)
  if (!match)
    return null
  const month = match[2] ? Number(match[2]) : null
  if (month !== null && (month < 1 || month > 12))
    return null
  return { year: Number(match[1]), month }
}

export function isPresent(value: unknown) {
  return value === undefined || value === null || value === '' || (typeof value === 'string' && PRESENT.test(value.trim()))
}

/** Months since year 0, for ordering. A bare year counts as its January. */
export function monthIndex(month: Month) {
  return month.year * 12 + ((month.month ?? 1) - 1)
}

/** `2016.09`, or `2016` when only the year is known. */
export function formatMonth(month: Month) {
  return month.month ? `${month.year}.${String(month.month).padStart(2, '0')}` : String(month.year)
}

// ─── Levels ─────────────────────────────────────────────────────────────────

/** Tracks become columns, as series do in a Grotrian diagram. More fold into the last. */
export const MAX_TRACKS = 3

export interface RawHighlight extends Visibility {
  text?: unknown
}

export interface RawLevel extends Visibility {
  id?: unknown
  track?: unknown
  title?: unknown
  role?: unknown
  start?: unknown
  end?: unknown
  next?: unknown
  photon?: unknown
  highlights?: unknown
  link?: unknown
  project?: unknown
}

export interface Highlight {
  text: string
  web: boolean
  print: boolean
}

export interface Level {
  /** `id`, or `#<index>` when none is given. */
  key: string
  id: string | null
  track: string
  title: string
  role: string
  start: Month | null
  /** null: still going on (an excited state). */
  end: Month | null
  next: string | null
  photon: string
  highlights: Highlight[]
  link: string
  /** Keys of the projects it worked on (see aspects.ts). */
  project: string[]
  web: boolean
  print: boolean
  /** Position in the frontmatter, the last tie-breaker. */
  index: number
}

/** Same as `asKeys` in aspects.ts, repeated to keep this module import-free. */
function keysOf(value: unknown): string[] {
  const list = Array.isArray(value) ? value : [value]
  return [...new Set(list.flatMap(item => typeof item === 'string' ? [item.trim().toLowerCase()] : []).filter(Boolean))]
}

const text = (value: unknown) => typeof value === 'string' ? value.trim() : typeof value === 'number' ? String(value) : ''

function highlightsOf(value: unknown): Highlight[] {
  const list = Array.isArray(value) ? value : value ? [value] : []
  return list.flatMap((item: unknown) => {
    if (item && typeof item === 'object') {
      const h = item as RawHighlight
      const t = text(h.text)
      return t ? [{ text: t, web: h.web !== false, print: h.print !== false }] : []
    }
    const t = text(item)
    return t ? [{ text: t, web: true, print: true }] : []
  })
}

/** Frontmatter `levels` → levels; entries without a title are skipped. */
export function normalizeLevels(value: unknown): Level[] {
  if (!Array.isArray(value))
    return []
  return value.flatMap((raw: RawLevel, index) => {
    if (!raw || typeof raw !== 'object')
      return []
    const title = text(raw.title)
    if (!title)
      return []
    const id = text(raw.id) || null
    return [{
      key: id ?? `#${index}`,
      id,
      track: text(raw.track),
      title,
      role: text(raw.role),
      start: parseMonth(raw.start),
      end: isPresent(raw.end) ? null : parseMonth(raw.end),
      next: text(raw.next) || null,
      photon: text(raw.photon),
      highlights: highlightsOf(raw.highlights),
      link: text(raw.link),
      project: keysOf(raw.project),
      web: raw.web !== false,
      print: raw.print !== false,
      index,
    }]
  })
}

/** Column order: `tracks` as written (those in use), then the rest in order of appearance. */
export function trackOrder(levels: Level[], tracks?: unknown) {
  const used = [...new Set([...levels].sort((a, b) => a.index - b.index).map(level => level.track))]
  const given = (Array.isArray(tracks) ? tracks : []).map(text).filter(t => used.includes(t))
  return [...new Set([...given, ...used])]
}

const startOf = (level: Level) => level.start ? monthIndex(level.start) : -Infinity
const endOf = (level: Level) => level.end ? monthIndex(level.end) : Infinity

/** Newest first: by start, then the one still going on, then frontmatter order. */
export function byRow(a: Level, b: Level) {
  return (startOf(b) - startOf(a)) || (endOf(b) - endOf(a)) || (a.index - b.index)
}

export const GROUND = 'ground'

export interface Transition {
  /** `<from>→<to>`. */
  key: string
  /** A level key, or `ground`. */
  from: string
  to: string
  /** Row of the upper (target) level and of the lower (source) level; 0 is the newest. */
  top: number
  bottom: number
  /** Column of the vertical stroke (the target's), and of the source. */
  col: number
  fromCol: number
  /** Parallel strokes in one column are spread over lanes, 0 nearest the edge. */
  lane: number
  /** The source level emitted a photon. */
  photon: boolean
}

export interface LevelLayout {
  /** Columns in use (at least 1). */
  columns: number
  /** Track label per column; empty for a single merged column. */
  heads: string[]
  /** Level key → place. Levels missing here are not shown in this mode. */
  places: Map<string, { row: number, col: number }>
  /** Row of the ground state, or null when it is switched off. */
  groundRow: number | null
  transitions: Transition[]
  /** Most lanes any column needs. */
  lanes: number
}

export interface LayoutMode {
  medium: ResumeMedium
  /** One column for everything (narrow screens). */
  single?: boolean
  tracks?: unknown
  ground?: boolean
}

/**
 * Places levels for one mode. Rows are evenly spaced, newest on top; the time
 * between them shows only in their dates. Transitions join consecutive levels
 * of a track, plus any `next`; the earliest level of a track that nothing
 * leads into rises from the ground state. Transitions only go up: a `next`
 * pointing to an older level is ignored.
 */
export function layoutLevels(all: Level[], { medium, single = false, tracks, ground = true }: LayoutMode): LevelLayout {
  const shown = all.filter(level => shownIn(level, medium))
  const order = trackOrder(shown, tracks)
  const levels = [...shown].sort(byRow)
  const colOf = (track: string) => single ? 0 : Math.min(order.indexOf(track), MAX_TRACKS - 1)
  const columns = single ? 1 : Math.max(1, Math.min(order.length, MAX_TRACKS))
  const heads = single
    ? []
    : order.slice(0, MAX_TRACKS - 1).concat(order.length >= MAX_TRACKS ? [order.slice(MAX_TRACKS - 1).join(' · ')] : [])

  const places = new Map<string, { row: number, col: number }>()
  levels.forEach((level, row) => places.set(level.key, { row, col: colOf(level.track) }))
  const groundRow = ground ? levels.length : null

  const links: { from: string, to: string, photon: boolean }[] = []
  const add = (from: Level | null, to: Level) => {
    const key = from ? from.key : GROUND
    if (!links.some(link => link.from === key && link.to === to.key))
      links.push({ from: key, to: to.key, photon: !!from?.photon })
  }

  for (const track of order) {
    const chain = levels.filter(level => level.track === track).reverse()
    for (let i = 1; i < chain.length; i++)
      add(chain[i - 1], chain[i])
  }
  for (const level of levels) {
    const target = level.next ? levels.find(other => other.id === level.next) : null
    if (target && target !== level && places.get(target.key)!.row < places.get(level.key)!.row)
      add(level, target)
  }
  if (ground) {
    for (const track of order) {
      const first = levels.filter(level => level.track === track).at(-1)
      if (first && !links.some(link => link.to === first.key))
        add(null, first)
    }
  }

  const transitions: Transition[] = links.map((link) => {
    const to = places.get(link.to)!
    const from = link.from === GROUND ? { row: groundRow!, col: to.col } : places.get(link.from)!
    return { key: `${link.from}→${link.to}`, from: link.from, to: link.to, top: to.row, bottom: from.row, col: to.col, fromCol: from.col, lane: 0, photon: link.photon }
  })

  // Lanes: strokes in a column that overlap (more than at an end) sit side by side.
  let lanes = transitions.length ? 1 : 0
  const byColumn = new Map<number, Transition[]>()
  for (const t of [...transitions].sort((a, b) => (a.top - b.top) || (a.bottom - b.bottom)))
    byColumn.set(t.col, [...(byColumn.get(t.col) ?? []), t])
  for (const column of byColumn.values()) {
    const placed: Transition[] = []
    for (const t of column) {
      let lane = 0
      while (placed.some(p => p.lane === lane && p.top < t.bottom && t.top < p.bottom))
        lane++
      t.lane = lane
      lanes = Math.max(lanes, lane + 1)
      placed.push(t)
    }
  }

  return { columns, heads, places, groundRow, transitions, lanes }
}

// ─── Skills ─────────────────────────────────────────────────────────────────

export type SkillLevel = 'familiar' | 'proficient' | 'expert'
export const SKILL_LEVELS: SkillLevel[] = ['familiar', 'proficient', 'expert']

/** Unknown or missing `level` counts as proficient. */
export function skillLevel(value: unknown): SkillLevel {
  return typeof value === 'string' && (SKILL_LEVELS as string[]).includes(value) ? value as SkillLevel : 'proficient'
}

export interface Skill {
  name: string
  group: string
  level: SkillLevel
  web: boolean
  print: boolean
  /** Place on the spectrum, 0–1. */
  x: number
}

/** Margin kept free at both ends of the spectrum and of each band, as a fraction of its width. */
const BAND_PAD = 0.12

/** FNV-1a of a name, 0–1: a skill keeps its place as others come and go. */
function hash01(name: string) {
  let hash = 0x811C9DC5
  for (const char of name) {
    hash ^= char.codePointAt(0)!
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return hash / 0x100000000
}

/**
 * Frontmatter `skills` → skills on a spectrum. Each group gets an equal band,
 * in order of appearance; inside it a skill sits at a hash of its name.
 */
export function normalizeSkills(value: unknown): { skills: Skill[], groups: string[] } {
  const list = (Array.isArray(value) ? value : []).flatMap((raw: unknown) => {
    const item = typeof raw === 'string' ? { name: raw } : raw as Visibility & { name?: unknown, group?: unknown, level?: unknown }
    const name = item && text(item.name)
    return name ? [{ name, group: text(item.group), level: skillLevel(item.level), web: item.web !== false, print: item.print !== false }] : []
  })
  const groups = [...new Set(list.map(skill => skill.group))]
  const width = 1 / Math.max(1, groups.length)
  const skills = list.map((skill) => {
    const band = groups.indexOf(skill.group)
    return { ...skill, x: width * (band + BAND_PAD + hash01(skill.name) * (1 - 2 * BAND_PAD)) }
  })
  return { skills, groups }
}

// ─── Contact ────────────────────────────────────────────────────────────────

export interface Contact {
  name: string
  /** Shown instead of the name, e.g. a phone number. */
  text: string
  link: string
  web: boolean
  print: boolean
}

/** `resume.contact`, or the site's social links when it is not given; `false` shows none. */
export function normalizeContacts(value: unknown, social: unknown): Contact[] {
  if (value === false)
    return []
  const list = Array.isArray(value) ? value : Array.isArray(social) ? social : []
  return list.flatMap((raw: unknown) => {
    if (!raw || typeof raw !== 'object')
      return []
    const item = raw as Visibility & { name?: unknown, text?: unknown, link?: unknown }
    const name = text(item.name)
    const t = text(item.text)
    const link = text(item.link)
    return name || t ? [{ name, text: t, link, web: item.web !== false, print: item.print !== false }] : []
  })
}

/** A link as written on paper: `https://github.com/a/` → `github.com/a`, `mailto:a@b.c` → `a@b.c`. */
export function printableLink(link: string) {
  return link.replace(/^mailto:|^tel:/i, '').replace(/^[a-z][a-z\d+.-]*:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '')
}
