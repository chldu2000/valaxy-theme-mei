<script setup lang="ts">
/**
 * The theme's mark: ten dots in a triangle of four rows (1 + 2 + 3 + 4) on a
 * 4-unit grid, so it stays sharp at 16 px. The three corners carry the zone
 * colours (E apex, M bottom-left, I bottom-right, as on the field); the
 * middle dot of the third row is the centroid, Existence. The other six are
 * neutral, like the unlit dots of the dot-matrix words.
 *
 * With `split`, the neutral dots are white light that splits into the seven
 * wavelengths when the mark (or the link around it) is pointed at or focused.
 * `theme/assets/favicon.svg` is the same drawing as a standalone file.
 * Size follows the font size.
 */
import type { MeiKey } from '../composables'

defineProps<{ split?: boolean }>()

interface Dot { x: number, y: number, zone?: MeiKey, core?: boolean }

const DOTS: Dot[] = []
for (let row = 0; row < 4; row++) {
  for (let col = 0; col <= row; col++) {
    const zone: MeiKey | undefined = row === 0
      ? 'energy'
      : row === 3 && col === 0 ? 'matter' : row === 3 && col === 3 ? 'information' : undefined
    DOTS.push({ x: 8 - row * 2 + col * 4, y: 2 + row * 4, zone, core: row === 2 && col === 1 })
  }
}
const CORNERS = DOTS.filter(d => d.zone)
const LIGHT = DOTS.filter(d => !d.zone)
const R = 1.15
</script>

<template>
  <svg class="mei-mark" viewBox="0 0 16 16" aria-hidden="true">
    <circle v-for="d in CORNERS" :key="d.zone" :cx="d.x" :cy="d.y" :r="R" :fill="`var(--mei-${d.zone})`" />
    <MeiSpectral v-if="split" :spread="0.12">
      <circle v-for="(d, i) in LIGHT" :key="i" :cx="d.x" :cy="d.y" :r="R" fill="currentColor" :class="{ 'is-dim': !d.core }" />
    </MeiSpectral>
    <g v-else fill="var(--mei-fg)">
      <circle v-for="(d, i) in LIGHT" :key="i" :cx="d.x" :cy="d.y" :r="R" :class="{ 'is-dim': !d.core }" />
    </g>
  </svg>
</template>

<style scoped>
.mei-mark {
  width: 1.15em;
  height: 1.15em;
  overflow: visible;
}

/* A class, not an `opacity` attribute: attributify would read `opacity="1"` as 1%. */
.is-dim {
  opacity: 0.45;
}

/* Seven stacked layers sum back to about the same grey. */
:deep(.mei-spectral) .is-dim {
  opacity: 0.14;
}

/* White light at rest; pointing at it (or the box around it, a wider target
   than the dots) splits it, then it springs back. */
:hover > .mei-mark :deep(.mei-spectral),
:is(a, button):focus-visible .mei-mark :deep(.mei-spectral) {
  --mei-boost: 14;
}
</style>
