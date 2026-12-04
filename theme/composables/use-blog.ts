import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useThemeConfig } from './config'
import { isExternalLink, normalizePath } from './zone'

/**
 * The blog's own pages. `/posts` comes with the theme; `/tags` and
 * `/categories` exist only when the blog adds pages for them (with
 * `layout: tags` / `layout: categories`), so links to them are null otherwise.
 */
export function useBlogPages() {
  const router = useRouter()
  const themeConfig = useThemeConfig()
  const paths = new Set(router.getRoutes().map(route => normalizePath(route.path)))
  const find = (path: string) => paths.has(path) ? path : null

  return computed(() => {
    const link = themeConfig.value.field?.information?.link
    return {
      posts: link && !isExternalLink(link) ? link : '/posts',
      tags: find('/tags'),
      categories: find('/categories'),
    }
  })
}
