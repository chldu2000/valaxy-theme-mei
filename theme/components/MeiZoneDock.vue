<script setup lang="ts">
/**
 * Zone navigation that stays put while the page scrolls.
 *
 * - Wide screens: a rail down the left edge, there from the top of the page
 *   on — locator, zone nav, theme toggle and, on pages long enough to scroll,
 *   a reading-progress track that leads back to the top. It stands in for the
 *   header row, so the navigation never moves, not even when a link opens
 *   another page at its top.
 * - Narrower screens: once the header row has scrolled away, a bar along the
 *   top laid out like that row, the locator at the left end and the controls
 *   at the right, plus "↑ n%".
 *
 * Either way the locator stays in the top-left corner. Both are rendered and
 * CSS picks one, so server and client markup agree.
 */
import type { MeiKey } from '../composables'
import { useEventListener, useResizeObserver, useWindowScroll } from '@vueuse/core'
import { computed, onMounted, ref } from 'vue'

defineProps<{
  zone: MeiKey
  /** The page is the zone's landing page. */
  root?: boolean
  /** The header row is out of view (narrow screens). */
  shown: boolean
}>()

const { y } = useWindowScroll()
const maxY = ref(1)
/** Known only in the browser, so the track is left out of server markup. */
const scrollable = ref(false)

function measure() {
  const range = document.documentElement.scrollHeight - window.innerHeight
  maxY.value = Math.max(1, range)
  scrollable.value = range > 8
}

onMounted(() => {
  measure()
  useResizeObserver(document.body, measure)
})
useEventListener('resize', measure)

const progress = computed(() => Math.min(1, Math.max(0, y.value / maxY.value)))
const percent = computed(() => `${Math.round(progress.value * 100)}%`)

function toTop() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
}
</script>

<template>
  <Transition name="mei-dock-bar">
    <div v-if="shown" class="mei-dock-bar mei-print-hide">
      <div class="mei-dock-bar-row mx-auto max-w-3xl px-4 xl:max-w-5xl sm:px-6 xl:px-0">
        <MeiLocator :zone="zone" />
        <div class="flex items-center gap-4 sm:gap-6">
          <MeiZoneNav v-if="zone === 'information'" />
          <button type="button" class="mei-dock-top mei-mono mei-focus" :aria-label="$t('mei.back_to_top')" @click="toTop">
            ↑ {{ percent }}
          </button>
          <MeiThemeToggle />
        </div>
      </div>
    </div>
  </Transition>

  <aside class="mei-dock-rail mei-print-hide">
    <MeiLocator :zone="zone" :root="root" />
    <MeiZoneNav v-if="zone === 'information'" class="mei-dock-rail-nav" />
    <MeiThemeToggle />
    <button v-if="scrollable" type="button" class="mei-dock-track mei-focus" :aria-label="$t('mei.back_to_top')" @click="toTop">
      <span class="mei-mono" aria-hidden="true">↑</span>
      <span class="mei-dock-line" aria-hidden="true">
        <span :style="{ transform: `scaleY(${progress})` }" />
      </span>
      <span class="mei-dock-percent mei-mono" aria-hidden="true">{{ percent }}</span>
    </button>
  </aside>
</template>

<style scoped>
.mei-dock-bar {
  position: fixed;
  inset: 0 0 auto;
  z-index: 40;
  background: color-mix(in srgb, var(--mei-bg) 88%, transparent);
  backdrop-filter: blur(6px);
  border-bottom: 1px solid color-mix(in srgb, var(--mei-fg) 14%, transparent);
}

.mei-dock-bar-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  height: 3.25rem;
}

.mei-dock-bar-row :deep(.mei-locator-frame) {
  width: 2.1rem;
}

/*
 * While the locator is open its panel hangs below the bar. The bar's blur
 * would stop the panel from painting outside the bar, so it pauses.
 */
.mei-dock-bar:has(.mei-locator.is-open) {
  backdrop-filter: none;
}

.mei-dock-top {
  padding: 0.2rem 0.55rem;
  border: 1px solid color-mix(in srgb, var(--mei-fg) 35%, transparent);
  font-size: 0.72rem;
  white-space: nowrap;
  color: var(--mei-fg);
  transition:
    color 0.2s,
    border-color 0.2s;
}

.mei-dock-top:hover {
  border-color: var(--mei-zone, var(--mei-fg));
  color: var(--mei-zone, var(--mei-fg));
}

.mei-dock-rail {
  position: fixed;
  top: 1.5rem;
  bottom: 1.5rem;
  left: 1.5rem;
  z-index: 40;
  display: none;
  flex-direction: column;
  gap: 1.5rem;

  /*
   * One axis for the whole rail: the triangle's vertical axis, through its
   * apex. The rail is as wide as the triangle's frame and centres the rest
   * on it, so the progress line hangs straight down from the apex. Labels
   * wider than the frame overflow evenly on both sides.
   */
  width: var(--mei-locator-w);
  align-items: center;
}

/* The rail is narrow: the locator's hover hint would run into the page. */
.mei-dock-rail :deep(.mei-locator-hint) {
  display: none;
}

.mei-dock-rail-nav {
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  text-align: center;
}

.mei-dock-track {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  width: 2rem;
  color: var(--mei-fg-2);
  transition: color 0.2s;
}

.mei-dock-track:hover {
  color: var(--mei-fg);
}

.mei-dock-line {
  position: relative;
  flex: 1;
  width: 2px;
  background: color-mix(in srgb, var(--mei-fg) 15%, transparent);
}

.mei-dock-line span {
  position: absolute;
  inset: 0;
  transform-origin: top;
  background: linear-gradient(180deg, var(--mei-ch3), var(--mei-ch2) 50%, var(--mei-ch1));
}

.mei-dock-percent {
  font-size: 0.68rem;
}

@media (min-width: 1200px) {
  .mei-dock-bar {
    display: none;
  }

  .mei-dock-rail {
    display: flex;
  }
}

.mei-dock-bar-enter-active,
.mei-dock-bar-leave-active {
  transition: translate 0.25s ease;
}

.mei-dock-bar-enter-from,
.mei-dock-bar-leave-to {
  translate: 0 -100%;
}

@media (prefers-reduced-motion: reduce) {
  .mei-dock-bar-enter-active,
  .mei-dock-bar-leave-active,
  .mei-dock-top,
  .mei-dock-track {
    transition: none;
  }
}
</style>

<style>
/* Anchors land below the bar; the wide-screen rail covers no headings. */
@media (max-width: 1199.98px) {
  html:has(.mei-dock-bar) {
    scroll-padding-top: 4.5rem;
  }
}
</style>
