/**
 * What the navigation shell (MeiShell) lists.
 *
 * - The top level: the three vertices, the Existence page (the triangle's
 *   centroid, any page with `layout: now`) and home.
 * - Each zone's own pages: its main pages first (the vertex's page; for
 *   Information also tags, categories and `posts.links`), then every other
 *   page whose frontmatter says `zone: <key>`, except pages nested under a
 *   main page (posts, project pages). Those extra pages are sorted by
 *   frontmatter `order`, then by title.
 */
import type { MeiKey } from './field'
import { useValaxyI18n } from 'valaxy'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { useThemeConfig } from './config'
import { useBlogPages } from './use-blog'
import { isExternalLink, normalizePath, ZONE_KEYS } from './zone'

export interface MeiNavItem {
  link: string
  text: string
  /** `main`: the zone's own pages; `extra`: pages that joined it by frontmatter. */
  kind: 'main' | 'extra'
  external: boolean
  /** This page. */
  current: boolean
  /** A page under this one (a post under the post list). */
  within: boolean
}

export type MeiNavKey = MeiKey | 'now' | 'home'

export interface MeiNavTop {
  key: MeiNavKey
  link: string
  text: string
  external: boolean
  current: boolean
}

/** The Existence page (`layout: now`), if the blog has one. */
export function useExistencePath() {
  const router = useRouter()
  return computed(() => router.getRoutes().find(r => !r.aliasOf && r.meta?.layout === 'now')?.path ?? null)
}

export function useMeiNav() {
  const route = useRoute()
  const router = useRouter()
  const themeConfig = useThemeConfig()
  const blog = useBlogPages()
  const { t } = useI18n()
  const { $tO } = useValaxyI18n()

  const here = computed(() => normalizePath(route.path))
  const nowPath = useExistencePath()
  /** On the Existence page: every vertex is lit and the centre leads home. */
  const atNow = computed(() => !!nowPath.value && here.value === normalizePath(nowPath.value))

  function itemsOf(zone: MeiKey): MeiNavItem[] {
    const main: { link: string, text: string }[] = []
    if (zone === 'information') {
      const b = blog.value
      main.push({ link: b.posts, text: t('mei.nav_posts') })
      if (b.tags)
        main.push({ link: b.tags, text: t('mei.nav_tags') })
      if (b.categories)
        main.push({ link: b.categories, text: t('mei.nav_categories') })
      for (const l of themeConfig.value.posts?.links ?? [])
        main.push({ link: l.link, text: l.text })
    }
    else {
      const entry = themeConfig.value.field?.[zone]
      main.push({ link: entry?.link ?? '/', text: entry?.text || t(`mei.${zone}_page`) })
    }

    const mainPaths = main.filter(m => !isExternalLink(m.link)).map(m => normalizePath(m.link))
    const extra = router.getRoutes()
      .filter((r) => {
        const fm = r.meta?.frontmatter as { zone?: unknown } | undefined
        const path = normalizePath(r.path)
        return !r.aliasOf && fm?.zone === zone
          && !mainPaths.some(m => path === m || (m !== '' && path.startsWith(`${m}/`)))
      })
      .map((r) => {
        const fm = r.meta.frontmatter as { title?: string, order?: unknown }
        return {
          link: r.path,
          text: $tO(fm.title) || r.path,
          order: typeof fm.order === 'number' ? fm.order : Number.POSITIVE_INFINITY,
        }
      })
      .sort((a, b) => a.order - b.order || a.text.localeCompare(b.text))
      .map(({ link, text }) => ({ link, text }))

    const mark = (kind: MeiNavItem['kind']) => (i: { link: string, text: string }): MeiNavItem => {
      const external = isExternalLink(i.link)
      const base = external ? null : normalizePath(i.link)
      return {
        ...i,
        kind,
        external,
        current: here.value === base,
        within: base !== null && base !== '' && here.value.startsWith(`${base}/`),
      }
    }
    return [...main.map(mark('main')), ...extra.map(mark('extra'))]
  }

  const tops = computed<MeiNavTop[]>(() => {
    const list: MeiNavTop[] = ZONE_KEYS.map((key) => {
      const entry = themeConfig.value.field?.[key] ?? { link: '/' }
      const external = isExternalLink(entry.link)
      return {
        key,
        link: entry.link,
        text: entry.text || t(`mei.${key}_page`),
        external,
        current: !external && here.value === normalizePath(entry.link),
      }
    })
    if (nowPath.value)
      list.push({ key: 'now', link: nowPath.value, text: t('mei.existence_page'), external: false, current: atNow.value })
    list.push({ key: 'home', link: '/', text: t('mei.home'), external: false, current: here.value === '' })
    return list
  })

  return { itemsOf, tops, atNow, nowPath }
}
