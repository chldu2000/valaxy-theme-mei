/**
 * Links: the friends page lists other sites as sources. The data is an array
 * in the page's frontmatter or the URL of a JSON file holding one. Pure
 * helpers without imports, so they can be tested without a Vue app.
 */

/** What the author writes: every field but `url` is optional. */
export interface LinkInput {
  url: string
  /** Name of the person; falls back to the site's host. */
  name?: string
  /** Name of the site; falls back to `name`. */
  blog?: string
  /** One line about them. */
  desc?: string
  avatar?: string
  /** Accepted for compatibility with other themes' data; this theme keeps to its own palette. */
  color?: string
}

export interface LinkEntry {
  url: string
  host: string
  /** The row's title. */
  title: string
  /** The person, when it differs from the title. */
  name: string
  desc: string
  avatar: string
}

/** `https://www.example.com/a` → `example.com`; null for anything that is not an http(s) URL. */
export function hostOf(url: string) {
  try {
    const { protocol, hostname } = new URL(url)
    return protocol === 'http:' || protocol === 'https:' ? hostname.replace(/^www\./, '') : null
  }
  catch {
    return null
  }
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

/** Entries without a usable http(s) `url` are dropped; unknown fields are ignored. */
export function normalizeLinks(raw: unknown): LinkEntry[] {
  if (!Array.isArray(raw))
    return []
  return raw.flatMap((item): LinkEntry[] => {
    if (!item || typeof item !== 'object')
      return []
    const input = item as Record<string, unknown>
    const url = text(input.url)
    const host = hostOf(url)
    if (!host)
      return []
    const name = text(input.name)
    const title = text(input.blog) || name || host
    return [{ url, host, title, name: name && name !== title ? name : '', desc: text(input.desc), avatar: text(input.avatar) }]
  })
}

/** A shuffled copy (Fisher–Yates); pass `random` to make it repeatable. */
export function shuffled<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
