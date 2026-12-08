/**
 * Zones: every page outside the homepage belongs to one vertex of the M·E·I
 * triangle. Pure helpers only, so they can be tested without a Vue app.
 */
import type { MeiKey } from './field'

export const ZONE_KEYS: readonly MeiKey[] = ['matter', 'energy', 'information']

/** Layouts that belong to the blog, and therefore to Information, by default. */
export const INFORMATION_LAYOUTS = ['post', 'posts', 'archives', 'categories', 'tags', 'links']

/** Layouts that belong to the projects, and therefore to Matter, by default. */
export const MATTER_LAYOUTS = ['project', 'projects']

/** The résumé layout belongs to Energy by default. */
export const ENERGY_LAYOUTS = ['resume']

export interface ZoneMatch {
  key: MeiKey | null
  /** The page is the zone's own landing page (its `themeConfig.field` link). */
  root: boolean
}

export function isExternalLink(link: string) {
  return /^(?:[a-z][a-z\d+.-]*:)?\/\//i.test(link) || link.startsWith('mailto:')
}

/** `/a/b/`, `/a/b.html` and `/a/b/index.html` all become `/a/b`; the homepage becomes ``. */
export function normalizePath(path: string) {
  return path
    .replace(/[?#].*$/, '')
    .replace(/\.html$/, '')
    .replace(/\/index$/, '')
    .replace(/\/+$/, '')
}

/**
 * Resolves the zone for a page. In order:
 * 1. frontmatter `zone` (`false` opts out),
 * 2. the longest `themeConfig.field` link the path sits under,
 * 3. blog layouts (post, posts, archives, categories, tags, links) → information,
 *    project layouts (project, projects) → matter,
 *    the résumé layout → energy.
 */
export function resolveZone(
  path: string,
  { zone, layout, field }: {
    zone?: unknown
    layout?: unknown
    field?: Partial<Record<MeiKey, { link: string }>>
  } = {},
): ZoneMatch {
  const here = normalizePath(path)
  let best: { key: MeiKey, length: number, root: boolean } | null = null
  for (const key of ZONE_KEYS) {
    const link = field?.[key]?.link
    if (!link || isExternalLink(link))
      continue
    const base = normalizePath(link)
    if (!base)
      continue
    const root = here === base
    if ((root || here.startsWith(`${base}/`)) && (!best || base.length > best.length))
      best = { key, length: base.length, root }
  }

  if (zone === false)
    return { key: null, root: false }
  if (typeof zone === 'string' && (ZONE_KEYS as string[]).includes(zone))
    return { key: zone as MeiKey, root: best?.key === zone && best.root }
  if (best)
    return { key: best.key, root: best.root }
  if (typeof layout === 'string' && INFORMATION_LAYOUTS.includes(layout))
    return { key: 'information', root: false }
  if (typeof layout === 'string' && MATTER_LAYOUTS.includes(layout))
    return { key: 'matter', root: false }
  if (typeof layout === 'string' && ENERGY_LAYOUTS.includes(layout))
    return { key: 'energy', root: false }
  return { key: null, root: false }
}
