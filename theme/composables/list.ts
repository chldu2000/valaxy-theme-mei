/**
 * List pages (`layout: list`): anything worth sharing (books, music, places,
 * tools, …) drawn from data.
 *
 * `list` in the frontmatter is one of
 *   - a list of items (one section, default style and encoding),
 *   - one section: `{ title?, style?, encode?, items }`,
 *   - a list of sections.
 *
 * A section chooses how it is drawn (`style`) and what each visual channel of
 * that style expresses (`encode`): a channel maps to a field, built in
 * (`age`, `recency`, `progress`, `size`) or any number on the items
 * (`rating`, `bpm`, …). Every channel ends up as a value 0–1.
 * Pure helpers only, so they can be tested without a Vue app.
 */

export type ListStyle = 'spectrum' | 'shelf' | 'wave'
export const LIST_STYLES: ListStyle[] = ['spectrum', 'shelf', 'wave']

/**
 * Visual channels, each read as "more" at 1:
 *   position   spectrum: 0 blue end … 1 red end
 *   width      spectrum line / shelf spine width
 *   depth      spectrum: how much of the line is absorbed
 *   density    shelf: how dense the dots are
 *   fill       shelf: how far up the spine is filled
 *   amplitude  wave: how far it swings
 *   frequency  wave: how many cycles
 */
export type Channel = 'position' | 'width' | 'depth' | 'density' | 'fill' | 'amplitude' | 'frequency'

export const STYLE_CHANNELS: Record<ListStyle, Channel[]> = {
  spectrum: ['position', 'width', 'depth'],
  shelf: ['width', 'density', 'fill'],
  wave: ['amplitude', 'frequency'],
}

/**
 * Built-in fields:
 *   age       time since `date`, on a log scale: 0 now … 1 four years or more
 *   recency   exp(-days / 240): 1 now … towards 0
 *   progress  `progress` for items in progress; finished items count as 1
 *   size      `size`, min–max over the section
 */
export const BUILTIN_FIELDS = ['age', 'recency', 'progress', 'size'] as const

export interface Encoding {
  field: string
  /** Value range mapped to 0–1; reversed ([5, 1]) flips the channel. Defaults to the section's min–max. */
  domain?: [number, number]
  /** Shown after the value in the list, e.g. " ★" or " bpm". */
  unit?: string
}

const DEFAULT_ENCODE: Record<ListStyle, Partial<Record<Channel, Encoding>>> = {
  spectrum: { position: { field: 'age' }, width: { field: 'size' }, depth: { field: 'progress' } },
  shelf: { width: { field: 'size' }, density: { field: 'recency' }, fill: { field: 'progress' } },
  wave: { amplitude: { field: 'recency' } },
}

export interface ListItem {
  title: string
  by: string
  /** ms since epoch, or NaN when undated. */
  time: number
  date: string
  now: boolean
  /** 0–1, only for items in progress. */
  progress: number | null
  size: number | null
  link: string
  note: string
  /** Every other number on the item, by key. */
  values: Record<string, number>
}

export interface ListSection {
  title: string
  style: ListStyle
  encode: Partial<Record<Channel, Encoding>>
  items: ListItem[]
}

const DAY = 86_400_000
const ITEM_KEYS = new Set(['title', 'by', 'date', 'now', 'progress', 'size', 'link', 'note'])

function parseDate(value: unknown): { time: number, date: string } {
  if (value instanceof Date)
    return { time: value.getTime(), date: value.toISOString().slice(0, 10) }
  if (typeof value === 'string') {
    const m = value.trim().match(/^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?/)
    if (m) {
      // A month without a day sits mid-month; a bare year mid-year.
      const month = m[2] ? Number(m[2]) : 6
      const day = m[3] ? Number(m[3]) : 15
      return { time: Date.UTC(Number(m[1]), month - 1, day), date: value.trim() }
    }
  }
  return { time: Number.NaN, date: '' }
}

function normalizeItems(raw: unknown): ListItem[] {
  if (!Array.isArray(raw))
    return []
  const items = raw.flatMap((entry) => {
    if (!entry || typeof entry !== 'object')
      return []
    const e = entry as Record<string, unknown>
    if (typeof e.title !== 'string' || !e.title.trim())
      return []
    const { time, date } = parseDate(e.date)
    const now = e.now === true
    const values: Record<string, number> = {}
    for (const [key, value] of Object.entries(e)) {
      if (!ITEM_KEYS.has(key) && typeof value === 'number' && Number.isFinite(value))
        values[key] = value
    }
    return [{
      title: e.title.trim(),
      by: typeof e.by === 'string' ? e.by : '',
      time,
      date,
      now,
      progress: now && typeof e.progress === 'number' ? Math.min(1, Math.max(0, e.progress)) : null,
      size: typeof e.size === 'number' && e.size > 0 ? e.size : null,
      link: typeof e.link === 'string' ? e.link : '',
      note: typeof e.note === 'string' ? e.note : '',
      values,
    }]
  })
  // In progress first, then newest first; undated last.
  return items.sort((a, b) => Number(b.now) - Number(a.now) || (Number.isNaN(a.time) ? 1 : Number.isNaN(b.time) ? -1 : b.time - a.time))
}

function normalizeEncoding(raw: unknown): Encoding | null {
  if (typeof raw === 'string' && raw.trim())
    return { field: raw.trim() }
  if (raw && typeof raw === 'object' && typeof (raw as Encoding).field === 'string') {
    const e = raw as Record<string, unknown>
    const domain = Array.isArray(e.domain) && e.domain.length === 2 && e.domain.every(n => typeof n === 'number') && e.domain[0] !== e.domain[1]
      ? e.domain as [number, number]
      : undefined
    return { field: String(e.field), domain, unit: typeof e.unit === 'string' ? e.unit : undefined }
  }
  return null
}

function normalizeSection(raw: unknown): ListSection | null {
  if (Array.isArray(raw))
    return { title: '', style: 'spectrum', encode: { ...DEFAULT_ENCODE.spectrum }, items: normalizeItems(raw) }
  if (!raw || typeof raw !== 'object')
    return null
  const s = raw as Record<string, unknown>
  const style = LIST_STYLES.find(x => x === s.style) ?? 'spectrum'
  // Channels not written keep the style's default; `channel: false` turns one off.
  const encode: Partial<Record<Channel, Encoding>> = { ...DEFAULT_ENCODE[style] }
  if (s.encode && typeof s.encode === 'object') {
    for (const [channel, value] of Object.entries(s.encode as Record<string, unknown>)) {
      if (!STYLE_CHANNELS[style].includes(channel as Channel))
        continue
      const encoding = normalizeEncoding(value)
      if (encoding)
        encode[channel as Channel] = encoding
      else if (value === false || value === null)
        delete encode[channel as Channel]
    }
  }
  return { title: typeof s.title === 'string' ? s.title : '', style, encode, items: normalizeItems(s.items) }
}

export function normalizeList(raw: unknown): ListSection[] {
  // A list of sections is a list whose entries have `items`.
  if (Array.isArray(raw) && raw.length && raw.every(x => x && typeof x === 'object' && 'items' in x))
    return raw.map(normalizeSection).filter((s): s is ListSection => !!s)
  const one = normalizeSection(raw)
  return one ? [one] : []
}

/** Every item of every section, for the Existence page. */
export function listItems(raw: unknown) {
  return normalizeList(raw).flatMap(section => section.items)
}

/** Days since the item's date, in progress or not. */
export function sinceDays(item: ListItem, now: number) {
  return Number.isNaN(item.time) ? 0 : Math.max(0, (now - item.time) / DAY)
}

/** Beyond this the line has shifted out of the visible range. */
export const VISIBLE_DAYS = 1460

/** Log scale for ages: 0 now … 1 at VISIBLE_DAYS. */
export function ageScale(days: number) {
  return Math.log1p(Math.min(days, VISIBLE_DAYS) / 30) / Math.log1p(VISIBLE_DAYS / 30)
}

/** Redshift position along a spectrum, with margins at both ends. */
export function redshift(days: number) {
  return 0.03 + 0.94 * ageScale(days)
}

/** Marks along an age axis; `label` is a locale key under `mei.`. */
export const AGE_TICKS: { days: number, label: string }[] = [
  { days: 0, label: 'age_now' },
  { days: 30, label: 'age_month' },
  { days: 182, label: 'age_half_year' },
  { days: 365, label: 'age_year' },
  { days: 730, label: 'age_two_years' },
  { days: VISIBLE_DAYS, label: 'age_four_years' },
]

const TAU_DAYS = 240

function rawValue(item: ListItem, field: string, now: number): number | null {
  switch (field) {
    case 'age': return ageScale(sinceDays(item, now))
    case 'recency': return item.now ? 1 : Math.exp(-sinceDays(item, now) / TAU_DAYS)
    case 'progress': return item.progress ?? 1
    case 'size': return item.size
    default: return item.values[field] ?? null
  }
}

/** Fields that already come out 0–1 and need no domain. */
const UNIT_FIELDS = new Set(['age', 'recency', 'progress'])

/**
 * Each item's value 0–1 for one channel, or null where the item has no such
 * field (the style then draws its neutral default).
 */
export function channelValues(section: ListSection, channel: Channel, now: number): (number | null)[] {
  const encoding = section.encode[channel]
  if (!encoding)
    return section.items.map(() => null)
  const raw = section.items.map(item => rawValue(item, encoding.field, now))
  if (UNIT_FIELDS.has(encoding.field) && !encoding.domain)
    return raw
  const present = raw.filter((v): v is number => v !== null)
  if (!present.length && !encoding.domain)
    return raw
  const [lo, hi] = encoding.domain ?? [Math.min(...present), Math.max(...present)]
  return raw.map(v => v === null ? null : hi === lo ? 0.5 : Math.min(1, Math.max(0, (v - lo) / (hi - lo))))
}

/** Custom fields a section encodes, to show their values in the list. */
export function shownFields(section: ListSection) {
  const seen = new Map<string, string>()
  for (const encoding of Object.values(section.encode)) {
    if (encoding && !(BUILTIN_FIELDS as readonly string[]).includes(encoding.field))
      seen.set(encoding.field, encoding.unit ?? '')
  }
  return [...seen].map(([field, unit]) => ({ field, unit }))
}

/** Stable small integer from a string: for shapes only, never for meaning. */
export function hashOf(text: string) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
