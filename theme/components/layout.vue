<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { bindSpectralMotion, useMeiZone, useZoneEntry } from '../composables'

const route = useRoute()
const zone = useMeiZone()
const zoneKey = computed(() => zone.value.key)
const entering = useZoneEntry(zoneKey)
const isHome = computed(() => route.meta.layout === 'home')

// Scrolling and pointer motion open the spectral split (use-motion.ts).
onMounted(bindSpectralMotion)
</script>

<template>
  <div
    class="antialiased"
    :class="zoneKey ? ['mei-zone', `is-${zoneKey}`, { 'is-entering': entering }] : undefined"
    :style="zoneKey ? { '--mei-zone': `var(--mei-${zoneKey})` } : undefined"
  >
    <MeiBackdrop v-if="zoneKey" class="mei-print-hide" faint />

    <div class="mei-print-hide mx-auto max-w-3xl px-4 xl:max-w-5xl sm:px-6 xl:px-0">
      <MeiZoneHeader v-if="zoneKey" :zone="zoneKey" :root="zone.root" :entering="entering" />
      <MeiHomeHeader v-else-if="isHome" />
      <MeiExistenceHeader v-else-if="route.meta.layout === 'now'" />
      <!-- Pages outside the zones (404, plain pages) keep the shell, nothing lit. -->
      <header v-else class="mei-shell-pad">
        <MeiShell :zone="null" />
      </header>
    </div>

    <div class="mx-auto max-w-3xl px-4 xl:max-w-5xl sm:px-6 xl:px-0">
      <slot>
        <RouterView v-slot="{ Component }">
          <component :is="Component">
            <template #main-header>
              <slot name="main-header" />
            </template>

            <template #main-header-after>
              <slot name="main-header-after" />
            </template>
            <template #main>
              <slot name="main" />
            </template>
            <template #main-content>
              <slot name="main-content" />
            </template>
            <template #main-content-after>
              <slot name="main-content-after" />
            </template>
            <template #main-nav-before>
              <slot name="main-nav-before" />
            </template>
            <template #main-nav-after>
              <slot name="main-nav-after" />
            </template>
            <template #aside-custom>
              <slot name="aside-custom" />
            </template>
            <template #footer>
              <slot name="footer" />
            </template>
          </component>
        </RouterView>
      </slot>
    </div>

    <MeiFooter class="mei-print-hide">
      <MeiSocial v-if="isHome" />
      <slot name="footer" />
    </MeiFooter>
  </div>
</template>

<style scoped>
/* Entered through a vertex: the page unfolds from that vertex's corner. */
.mei-zone.is-matter {
  --mei-corner: 0 100vh;
}

.mei-zone.is-energy {
  --mei-corner: 50% 0;
}

.mei-zone.is-information {
  --mei-corner: 100% 100vh;
}

.mei-zone.is-entering {
  animation: mei-unfold 0.75s cubic-bezier(0.3, 0.6, 0.2, 1) backwards;
}

@keyframes mei-unfold {
  from {
    clip-path: circle(0 at var(--mei-corner));
  }

  to {
    clip-path: circle(150vmax at var(--mei-corner));
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-zone.is-entering {
    animation: none;
  }
}
</style>
