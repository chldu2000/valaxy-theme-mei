import type { Ref } from 'vue'
import type { MeiKey } from './field'
import { useFrontmatter } from 'valaxy'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useThemeConfig } from './config'
import { resolveZone } from './zone'

/** The zone of the current page, see `resolveZone`. */
export function useMeiZone() {
  const route = useRoute()
  const frontmatter = useFrontmatter<{ zone?: MeiKey | false }>()
  const themeConfig = useThemeConfig()
  return computed(() => resolveZone(route.path, {
    zone: frontmatter.value.zone,
    layout: frontmatter.value.layout ?? route.meta.layout,
    field: themeConfig.value.field,
  }))
}

// A vertex link (homepage field or locator) marks the zone it is about to
// open; the zone page consumes the mark and unfolds from that vertex's corner.
// Only ever set in the browser, from click handlers.
const ENTRY_TTL = 2500
let pending: { key: MeiKey, at: number } | null = null

export function markZoneEntry(key: MeiKey) {
  pending = { key, at: Date.now() }
}

function takeZoneEntry(key: MeiKey) {
  const hit = pending?.key === key && Date.now() - pending.at < ENTRY_TTL
  pending = null
  return hit
}

/** Entry animation length; components size their own animations within it. */
export const ZONE_ENTRY_MS = 1200

/** True for a moment after the page was entered through a vertex. */
export function useZoneEntry(zone: Ref<MeiKey | null>) {
  const entering = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  function check() {
    if (!zone.value || !takeZoneEntry(zone.value))
      return
    entering.value = true
    clearTimeout(timer)
    timer = setTimeout(() => entering.value = false, ZONE_ENTRY_MS)
  }

  onMounted(check)
  watch(zone, check)
  onBeforeUnmount(() => clearTimeout(timer))
  return entering
}
