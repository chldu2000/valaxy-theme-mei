import type { ProjectFrontMatter } from '../types'
import type { ProjectState, ProjectStatus } from './project'
import { formatDate, useSiteConfig, useValaxyI18n } from 'valaxy'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { assignSymbols, numberProjects, PROJECT_STATES, projectStatus } from './project'
import { isExternalLink, normalizePath } from './zone'

export interface Project {
  path: string
  /** Element number, 1 for the oldest. */
  n: number
  symbol: string
  title: string
  description: string
  year: string
  status: ProjectStatus
  state: ProjectState
  mass: ProjectFrontMatter['mass']
  link?: string
  docs?: string
  repo?: string
  tags: string[]
  /** Where the element leads: its own page, or `link` when the page has no text. */
  href: string
  external: boolean
}

/**
 * Every project page (`layout: project`), in element order. Drafts show only
 * in development, as with posts.
 */
export function useProjects() {
  const router = useRouter()
  const siteConfig = useSiteConfig()
  const { $tO } = useValaxyI18n()

  return computed<Project[]>(() => {
    const pages = router.getRoutes()
      .filter(route => !route.aliasOf && route.meta?.layout === 'project' && route.meta.frontmatter)
      .filter(route => import.meta.env.DEV || !route.meta.frontmatter!.draft)
      .map((route) => {
        const fm = route.meta.frontmatter as Partial<ProjectFrontMatter> & { date?: string | Date }
        return {
          route,
          fm,
          path: route.path,
          date: fm.date,
          number: fm.number,
          title: $tO(fm.title) || route.path,
          symbol: fm.symbol,
        }
      })

    const numbered = numberProjects(pages)
    const symbols = assignSymbols(numbered)

    return numbered.map((page, i) => {
      const { fm } = page
      const status = projectStatus(fm.status)
      const date = fm.date && !Number.isNaN(+new Date(fm.date)) ? fm.date : null
      const body = page.route.meta.projectBody !== false
      const href = body ? page.path : (fm.link || fm.repo || page.path)
      return {
        path: page.path,
        n: page.n,
        symbol: symbols[i],
        title: page.title,
        description: $tO(fm.description) || '',
        year: date ? formatDate(date, { template: 'YYYY', timezone: siteConfig.value.timezone || 'UTC' }) : '',
        status,
        state: PROJECT_STATES[status],
        mass: fm.mass,
        link: fm.link,
        docs: fm.docs,
        repo: fm.repo,
        tags: Array.isArray(fm.tags) ? fm.tags : fm.tags ? [fm.tags] : [],
        href,
        external: isExternalLink(href),
      }
    })
  })
}

/** The project shown on the current page and its neighbours by element number. */
export function useProjectAt(path: () => string) {
  const projects = useProjects()
  return computed(() => {
    const here = normalizePath(path())
    const i = projects.value.findIndex(p => normalizePath(p.path) === here)
    return {
      project: i >= 0 ? projects.value[i] : null,
      prev: i > 0 ? projects.value[i - 1] : null,
      next: i >= 0 && i < projects.value.length - 1 ? projects.value[i + 1] : null,
    }
  })
}
