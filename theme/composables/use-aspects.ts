import { usePostList, useValaxyI18n } from 'valaxy'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { asKeys, projectKeyOf } from './aspects'
import { useThemeConfig } from './config'
import { formatMonth, normalizeLevels } from './resume'
import { useProjects } from './use-projects'
import { normalizePath } from './zone'

export interface Aspects {
  matter: { title: string, symbol: string, n: number, href: string }[]
  energy: { title: string, role: string, period: string, href: string }[]
  information: { title: string, href: string }[]
}

/**
 * What the other vertices hold for the given project keys: the projects with
 * that slug, the résumé levels that name it in `project`, and the posts that
 * do.
 */
export function useAspects(keys: () => string[]) {
  const router = useRouter()
  const themeConfig = useThemeConfig()
  const projects = useProjects()
  const posts = usePostList()
  const { $tO } = useValaxyI18n()
  const { t } = useI18n()

  return computed<Aspects>(() => {
    const wanted = new Set(keys())
    const has = (value: unknown) => asKeys(value).some(key => wanted.has(key))
    if (!wanted.size)
      return { matter: [], energy: [], information: [] }

    const energyLink = themeConfig.value.field?.energy?.link ?? '/about'
    const energyPage = router.getRoutes().find(route => !route.aliasOf && normalizePath(route.path) === normalizePath(energyLink))
    const levels = normalizeLevels((energyPage?.meta.frontmatter as { resume?: { levels?: unknown } } | undefined)?.resume?.levels)

    return {
      matter: projects.value
        .filter(project => wanted.has(projectKeyOf(project.path)))
        .map(({ title, symbol, n, path }) => ({ title, symbol, n, href: path })),
      energy: levels
        .filter(level => level.web && has(level.project))
        .map(level => ({
          title: level.title,
          role: level.role,
          period: level.start ? `${formatMonth(level.start)} – ${level.end ? formatMonth(level.end) : t('mei.present')}` : '',
          href: level.id ? `${energyLink}#level-${level.id}` : energyLink,
        })),
      information: posts.value
        .filter(post => has((post as { project?: unknown }).project))
        .map(post => ({ title: $tO(post.title) || post.path || '', href: post.path || '' })),
    }
  })
}
