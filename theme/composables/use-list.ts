import type { ListItem } from './list'
import { onMounted, ref } from 'vue'

/**
 * "Now" for list ages: the newest item while prerendering, so the HTML does
 * not depend on the day it was built; the real clock once mounted.
 */
export function useNowMs(items: () => ListItem[]) {
  const newest = () => Math.max(0, ...items().map(i => i.time).filter(t => !Number.isNaN(t)))
  const now = ref(newest())
  onMounted(() => {
    now.value = Date.now()
  })
  return now
}
