/**
 * Aspects: one thing seen from the three vertices. A project (Matter), the
 * résumé levels that worked on it (Energy) and the posts written about it
 * (Information) share a key, the project's slug. Pure helpers without
 * imports, so they can be tested without a Vue app.
 */

/** `project: a` or `project: [a, b]` → `['a', 'b']`: trimmed, lower case, no empties or repeats. */
export function asKeys(value: unknown): string[] {
  const list = Array.isArray(value) ? value : [value]
  return [...new Set(list.flatMap(item => typeof item === 'string' ? [item.trim().toLowerCase()] : []).filter(Boolean))]
}

/** `/projects/Valaxy-Theme/` → `valaxy-theme`: the last segment of the page's path. */
export function projectKeyOf(path: string) {
  const clean = path.replace(/[?#].*$/, '').replace(/\.html$/, '').replace(/\/index$/, '').replace(/\/+$/, '')
  return clean.slice(clean.lastIndexOf('/') + 1).toLowerCase()
}
