import type { Post } from 'valaxy'
import type { MaybeRefOrGetter } from 'vue'
import { formatDate, useSiteConfig } from 'valaxy'
import { computed, toValue } from 'vue'
import { groupByYear } from './signal'

/** Posts grouped by year in the site's order and timezone, with a date formatter to match. */
export function useSignalYears(posts: MaybeRefOrGetter<Post[]>) {
  const siteConfig = useSiteConfig()
  const orderBy = computed(() => siteConfig.value.orderBy === 'updated' ? 'updated' : 'date')
  const timezone = computed(() => siteConfig.value.timezone || 'UTC')

  function format(post: Post, template: string) {
    return formatDate(post[orderBy.value] || post.date, { template, timezone: timezone.value })
  }

  const years = computed(() => groupByYear([...toValue(posts)], post => format(post, 'YYYY'), orderBy.value))
  return { years, orderBy, format }
}
