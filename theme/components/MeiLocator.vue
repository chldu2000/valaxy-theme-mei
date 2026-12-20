<script setup lang="ts">
/**
 * The homepage triangle in miniature, in the top-left corner of every page
 * but the homepage. The current vertex is lit in its zone colour; on the
 * Existence page every vertex and edge is lit, the three aspects at once.
 *
 * The whole triangle (and a margin round it) is one button, the same for
 * mouse, touch and keyboard; it never opens on hover. It only emits `toggle`:
 * the shell (MeiShell) owns what opens, the expanded rail or a sheet under
 * the top bar, and names it in `controls`.
 */
import type { MeiKey } from '../composables'
import { useI18n } from 'vue-i18n'
import { useMeiNav, ZONE_KEYS } from '../composables'

defineProps<{
  /** The zone being read, or null outside the zones. */
  zone: MeiKey | null
  /** Whether what the button controls is open, and its id. */
  expanded?: boolean
  controls?: string
}>()

const emit = defineEmits<{ toggle: [keyboard: boolean] }>()

const { t } = useI18n()
const { atNow } = useMeiNav()

// Equilateral triangle, side 50, in a 64 × 58 box: E apex, M bottom-left, I bottom-right.
const W = 64
const H = 58
const V: Record<MeiKey, { x: number, y: number }> = {
  energy: { x: 32, y: 6.7 },
  matter: { x: 7, y: 50 },
  information: { x: 57, y: 50 },
}
const C = { x: 32, y: (6.7 + 50 + 50) / 3 }
const EDGES: [MeiKey, MeiKey][] = [['matter', 'energy'], ['energy', 'information'], ['information', 'matter']]

function onClick(e: MouseEvent) {
  // A click from Enter or Space has no pointer position (detail 0).
  emit('toggle', e.detail === 0)
}
</script>

<template>
  <div class="mei-locator" :class="{ 'is-open': expanded }">
    <div class="mei-locator-frame">
      <svg class="absolute inset-0 h-full w-full overflow-visible" :viewBox="`0 0 ${W} ${H}`" fill="none" stroke="currentColor" aria-hidden="true">
        <MeiSpectral :spread="0.7">
          <line
            v-for="[a, b] in EDGES" :key="a + b"
            class="mei-locator-edge" :class="{ 'is-lit': a === zone || b === zone || atNow }"
            :x1="V[a].x" :y1="V[a].y" :x2="V[b].x" :y2="V[b].y"
          />
        </MeiSpectral>

        <g v-for="key in ZONE_KEYS" :key="key" :style="{ color: key === zone || atNow ? `var(--mei-${key})` : 'var(--mei-fg)' }">
          <circle
            class="mei-locator-dot" :class="{ 'is-current': key === zone || atNow }"
            :cx="V[key].x" :cy="V[key].y" r="4.2" fill="currentColor" stroke="none"
          />
          <circle v-if="key === zone || atNow" :cx="V[key].x" :cy="V[key].y" r="8" stroke-opacity="0.6" />
        </g>

        <circle class="mei-locator-dot" :cx="C.x" :cy="C.y" r="2.6" fill="currentColor" stroke="none" />
      </svg>

      <button
        type="button"
        class="mei-locator-toggle mei-focus"
        :aria-label="t('mei.locator')"
        :aria-expanded="!!expanded"
        :aria-controls="controls"
        @click="onClick"
      />
    </div>
  </div>
</template>

<style scoped>
.mei-locator {
  position: relative;
  display: flex;
  align-items: center;
}

.mei-locator-frame {
  position: relative;
  width: var(--mei-locator-w);
  aspect-ratio: 64 / 58;
  flex-shrink: 0;
}

/* One target over the whole triangle and a margin round it. */
.mei-locator-toggle {
  position: absolute;
  inset: -6px;
  border-radius: 4px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.mei-locator-edge {
  stroke-width: 1;
  stroke-opacity: 0.45;
  vector-effect: non-scaling-stroke;
  transition: stroke-opacity 0.2s;
}

.mei-locator-edge.is-lit,
.mei-locator-frame:hover .mei-locator-edge,
.mei-locator.is-open .mei-locator-edge {
  stroke-opacity: 1;
}

.mei-locator-dot {
  transform-box: fill-box;
  transform-origin: center;
  scale: 0.55;
  opacity: 0.55;
  transition:
    scale 0.3s cubic-bezier(0.2, 0.7, 0.2, 1),
    opacity 0.3s;
}

.mei-locator-dot.is-current {
  scale: 1;
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .mei-locator-edge,
  .mei-locator-dot {
    transition: none;
  }
}
</style>
