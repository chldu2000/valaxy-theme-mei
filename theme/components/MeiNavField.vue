<script setup lang="ts">
/**
 * The large triangle at the head of the expanded rail: a map for the list
 * under it. Its vertices lead to the zones and its centre to the Existence
 * page (home on that page itself, or when the blog has none). It carries no names — the
 * list does — but the two point at each other: pointing at a vertex lights
 * its row, pointing at a row lights its vertex (`hot`).
 *
 * Pointer only: keyboard and screen readers reach the same places through
 * the list, so the targets here are hidden from them.
 */
import type { MeiKey, MeiNavTop } from '../composables'
import { computed } from 'vue'
import { markZoneEntry, useMeiNav, ZONE_KEYS } from '../composables'

type Key = MeiNavTop['key']

const props = defineProps<{
  zone: MeiKey | null
  hot: Key | null
}>()

const emit = defineEmits<{ hover: [key: Key | null], pick: [] }>()

const { tops, atNow } = useMeiNav()

// The locator's 64 × 58 triangle, drawn 168px wide (as MeiLocatorPanel).
const S = 168 / 64
const W = 64 * S
const H = 58 * S
const P: Record<MeiKey, { x: number, y: number }> = {
  energy: { x: 32 * S, y: 6.7 * S },
  matter: { x: 7 * S, y: 50 * S },
  information: { x: 57 * S, y: 50 * S },
}
const C = { x: 32 * S, y: ((6.7 + 50 + 50) / 3) * S }
const EDGES: [MeiKey, MeiKey][] = [['matter', 'energy'], ['energy', 'information'], ['information', 'matter']]

const vertices = computed(() => tops.value.filter(t => ZONE_KEYS.includes(t.key as MeiKey)))
const centre = computed(() => {
  const now = tops.value.find(t => t.key === 'now')
  return (now && !atNow.value) ? now : tops.value.find(t => t.key === 'home')!
})

const lit = (k: MeiKey) => atNow.value || k === props.zone || k === props.hot
const edgeLit = (a: MeiKey, b: MeiKey) => lit(a) || lit(b)
const centreLit = computed(() => props.hot === centre.value.key)

function pick(key: Key) {
  if (ZONE_KEYS.includes(key as MeiKey))
    markZoneEntry(key as MeiKey)
  emit('pick')
}
</script>

<template>
  <div class="mei-nf" :style="{ width: `${W}px`, height: `${H}px` }">
    <svg class="absolute inset-0 overflow-visible" :width="W" :height="H" fill="none" stroke="currentColor" aria-hidden="true">
      <MeiSpectral :spread="1">
        <line
          v-for="[a, b] in EDGES" :key="a + b"
          class="mei-nf-edge" :class="{ 'is-lit': edgeLit(a, b) }"
          :x1="P[a].x" :y1="P[a].y" :x2="P[b].x" :y2="P[b].y"
        />
      </MeiSpectral>
      <g v-for="k in ZONE_KEYS" :key="k" :style="{ color: lit(k) ? `var(--mei-${k})` : 'var(--mei-fg)' }">
        <circle class="mei-nf-dot" :class="{ 'is-lit': lit(k) }" :cx="P[k].x" :cy="P[k].y" r="6" fill="currentColor" stroke="none" />
        <circle v-if="k === zone || atNow" :cx="P[k].x" :cy="P[k].y" r="12" stroke-opacity="0.6" />
      </g>
      <circle class="mei-nf-dot" :class="{ 'is-lit': centreLit }" :cx="C.x" :cy="C.y" r="4" fill="currentColor" stroke="none" />
    </svg>

    <RouterLink
      v-for="v in vertices" :key="v.key"
      class="mei-nf-hit"
      :style="{ left: `${P[v.key as MeiKey].x}px`, top: `${P[v.key as MeiKey].y}px` }"
      :to="v.link"
      tabindex="-1"
      aria-hidden="true"
      @pointerenter="emit('hover', v.key)"
      @pointerleave="emit('hover', null)"
      @click="pick(v.key)"
    />
    <RouterLink
      class="mei-nf-hit mei-nf-centre"
      :style="{ left: `${C.x}px`, top: `${C.y}px` }"
      :to="centre.link"
      tabindex="-1"
      aria-hidden="true"
      @pointerenter="emit('hover', centre.key)"
      @pointerleave="emit('hover', null)"
      @click="pick(centre.key)"
    />
  </div>
</template>

<style scoped>
.mei-nf {
  position: relative;
  color: var(--mei-fg);
}

.mei-nf-edge {
  stroke-width: 1;
  stroke-opacity: 0.45;
  vector-effect: non-scaling-stroke;
  transition: stroke-opacity 0.2s;
}

.mei-nf-edge.is-lit {
  stroke-opacity: 1;
}

.mei-nf-dot {
  transform-box: fill-box;
  transform-origin: center;
  scale: 0.6;
  opacity: 0.6;
  transition:
    scale 0.25s cubic-bezier(0.2, 0.7, 0.2, 1),
    opacity 0.25s;
}

.mei-nf-dot.is-lit {
  scale: 1;
  opacity: 1;
}

/* A 44px target on each point. */
.mei-nf-hit {
  position: absolute;
  width: 2.75rem;
  aspect-ratio: 1;
  translate: -50% -50%;
  border-radius: 50%;
  -webkit-tap-highlight-color: transparent;
}

.mei-nf-centre {
  width: 2.25rem;
}

@media (prefers-reduced-motion: reduce) {
  .mei-nf-edge,
  .mei-nf-dot {
    transition: none;
  }
}
</style>
