<script setup lang="ts">
/**
 * The locator opened up: the same triangle drawn large, in the same
 * orientation as on the homepage, with each vertex named by its destination
 * and the centre leading home. MeiLocator places it over its own triangle and
 * grows it from there.
 */
import type { MeiKey } from '../composables'
import { ref } from 'vue'
import { ZONE_KEYS } from '../composables'

export interface LocatorDestination {
  key: MeiKey | 'home'
  link: string
  href: string
  external: boolean
  target: string
}

defineProps<{
  id: string
  zone: MeiKey
  root?: boolean
  entries: LocatorDestination[]
  /** Small triangle width ÷ panel triangle width, where the panel grows from. */
  from: number
  /** Panel offset from the small triangle's top-left corner, in px. */
  offset: { x: number, y: number }
}>()

const emit = defineEmits<{ go: [e: MouseEvent, entry: LocatorDestination] }>()

// The locator's 64 × 58 triangle, drawn 168px wide.
const S = 168 / 64
const TW = 64 * S
const TH = 58 * S
const P: Record<MeiKey | 'home', { x: number, y: number }> = {
  energy: { x: 32 * S, y: 6.7 * S },
  matter: { x: 7 * S, y: 50 * S },
  information: { x: 57 * S, y: 50 * S },
  home: { x: 32 * S, y: ((6.7 + 50 + 50) / 3) * S },
}
const EDGES: [MeiKey, MeiKey][] = [['matter', 'energy'], ['energy', 'information'], ['information', 'matter']]

const lit = ref<MeiKey | 'home' | null>(null)
const isLit = (key: MeiKey | 'home', zone: MeiKey) => key === zone || key === lit.value
</script>

<template>
  <div
    :id="id"
    class="mei-locator-panel"
    :style="{ 'left': `${offset.x}px`, 'top': `${offset.y}px`, 'transformOrigin': `${-offset.x}px ${-offset.y}px`, '--mei-from': from }"
  >
    <div class="mei-locator-panel-field" :style="{ width: `${TW}px`, height: `${TH}px` }">
      <svg class="absolute inset-0 overflow-visible" :width="TW" :height="TH" fill="none" stroke="currentColor" aria-hidden="true">
        <MeiSpectral :spread="1">
          <line
            v-for="[a, b] in EDGES" :key="a + b"
            class="mei-locator-panel-edge" :class="{ 'is-lit': a === zone || b === zone || a === lit || b === lit }"
            :x1="P[a].x" :y1="P[a].y" :x2="P[b].x" :y2="P[b].y"
          />
        </MeiSpectral>
        <g v-for="key in ZONE_KEYS" :key="key" :style="{ color: isLit(key, zone) ? `var(--mei-${key})` : 'var(--mei-fg)' }">
          <circle class="mei-locator-panel-dot" :class="{ 'is-lit': isLit(key, zone) }" :cx="P[key].x" :cy="P[key].y" r="6" fill="currentColor" stroke="none" />
          <circle v-if="key === zone" :cx="P[key].x" :cy="P[key].y" r="12" stroke-opacity="0.6" />
        </g>
        <circle class="mei-locator-panel-dot" :class="{ 'is-lit': lit === 'home' }" :cx="P.home.x" :cy="P.home.y" r="4" fill="currentColor" stroke="none" />
      </svg>

      <a
        v-for="entry in entries" :key="entry.key"
        class="mei-locator-panel-link mei-focus"
        :class="`is-${entry.key}`"
        :style="{ 'left': `${P[entry.key].x}px`, 'top': `${P[entry.key].y}px`, '--mei-c': entry.key === 'home' ? 'var(--mei-fg)' : `var(--mei-${entry.key})` }"
        :href="entry.href"
        :target="entry.external ? '_blank' : undefined"
        :rel="entry.external ? 'noopener' : undefined"
        :aria-current="(entry.key === zone && root) ? 'page' : undefined"
        @click="emit('go', $event, entry)"
        @pointerenter="lit = entry.key"
        @pointerleave="lit = null"
        @focus="lit = entry.key"
        @blur="lit = null"
      >
        <span class="mei-locator-panel-label">{{ entry.target }}</span>
      </a>
    </div>
  </div>
</template>

<style scoped>
/*
 * A sheet of drafting film over the page: translucent, a hairline edge and
 * crop marks at the corners, like the registration marks of a plate.
 */
.mei-locator-panel {
  --mei-pad: 20px; /* PANEL_PAD in MeiLocator */
  --mei-mark: color-mix(in srgb, var(--mei-fg) 60%, transparent);

  position: absolute;
  z-index: 1;
  padding: var(--mei-pad) var(--mei-pad) calc(var(--mei-pad) + 1.25rem);
  border: 1px solid color-mix(in srgb, var(--mei-fg) 16%, transparent);
  background: color-mix(in srgb, var(--mei-bg) 80%, transparent);
  backdrop-filter: blur(8px);
  color: var(--mei-fg);
}

.mei-locator-panel::before {
  content: '';
  position: absolute;
  inset: -5px;
  pointer-events: none;
  background:
    linear-gradient(var(--mei-mark), var(--mei-mark)) top left / 12px 1px,
    linear-gradient(var(--mei-mark), var(--mei-mark)) top left / 1px 12px,
    linear-gradient(var(--mei-mark), var(--mei-mark)) top right / 12px 1px,
    linear-gradient(var(--mei-mark), var(--mei-mark)) top right / 1px 12px,
    linear-gradient(var(--mei-mark), var(--mei-mark)) bottom left / 12px 1px,
    linear-gradient(var(--mei-mark), var(--mei-mark)) bottom left / 1px 12px,
    linear-gradient(var(--mei-mark), var(--mei-mark)) bottom right / 12px 1px,
    linear-gradient(var(--mei-mark), var(--mei-mark)) bottom right / 1px 12px;
  background-repeat: no-repeat;
}

.mei-locator-panel-field {
  position: relative;
}

.mei-locator-panel-edge {
  stroke-width: 1;
  stroke-opacity: 0.45;
  vector-effect: non-scaling-stroke;
  transition: stroke-opacity 0.2s;
}

.mei-locator-panel-edge.is-lit {
  stroke-opacity: 1;
}

.mei-locator-panel-dot {
  transform-box: fill-box;
  transform-origin: center;
  scale: 0.6;
  opacity: 0.6;
  transition:
    scale 0.25s cubic-bezier(0.2, 0.7, 0.2, 1),
    opacity 0.25s;
}

.mei-locator-panel-dot.is-lit {
  scale: 1;
  opacity: 1;
}

/* Each destination: a 44px target on its point, with its name beside it. */
.mei-locator-panel-link {
  position: absolute;
  width: 2.75rem;
  aspect-ratio: 1;
  translate: -50% -50%;
  border-radius: 50%;
  color: var(--mei-fg);
  text-decoration: none;
}

.mei-locator-panel-label {
  position: absolute;
  font-size: 0.9375rem;
  line-height: 1.2;
  letter-spacing: 0.08em;
  white-space: nowrap;
  transition: color 0.2s;
}

.mei-locator-panel-link:hover .mei-locator-panel-label,
.mei-locator-panel-link:focus-visible .mei-locator-panel-label,
.mei-locator-panel-link[aria-current] .mei-locator-panel-label {
  color: var(--mei-c);
}

.mei-locator-panel-link.is-energy .mei-locator-panel-label {
  left: 100%;
  top: 50%;
  translate: 0 -50%;
}

.mei-locator-panel-link.is-matter .mei-locator-panel-label,
.mei-locator-panel-link.is-information .mei-locator-panel-label {
  left: 50%;
  top: 100%;
  translate: -50% 0;
}

.mei-locator-panel-link.is-home {
  width: 2.25rem;
}

.mei-locator-panel-link.is-home .mei-locator-panel-label {
  left: 50%;
  top: 80%;
  translate: -50% 0;
  font-size: 0.8125rem;
  color: var(--mei-fg-2);
}

.mei-locator-panel-link.is-home:hover .mei-locator-panel-label,
.mei-locator-panel-link.is-home:focus-visible .mei-locator-panel-label {
  color: var(--mei-fg);
}

@media (prefers-reduced-motion: reduce) {
  .mei-locator-panel-edge,
  .mei-locator-panel-dot,
  .mei-locator-panel-label {
    transition: none;
  }
}
</style>

<style>
/* Grows from the small triangle; the names follow once it has opened. */
.mei-locator-panel-enter-active {
  transition:
    scale 0.35s cubic-bezier(0.3, 0.7, 0.2, 1),
    opacity 0.2s;
}

.mei-locator-panel-leave-active {
  transition:
    scale 0.2s ease-in,
    opacity 0.2s;
}

.mei-locator-panel-enter-from,
.mei-locator-panel-leave-to {
  scale: var(--mei-from);
  opacity: 0;
}

.mei-locator-panel-enter-active .mei-locator-panel-label {
  transition: opacity 0.2s 0.2s;
}

.mei-locator-panel-enter-from .mei-locator-panel-label {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .mei-locator-panel-enter-active,
  .mei-locator-panel-leave-active,
  .mei-locator-panel-enter-active .mei-locator-panel-label {
    transition: none;
  }
}
</style>
