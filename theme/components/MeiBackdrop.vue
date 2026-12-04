<script setup lang="ts">
/**
 * Page backdrop: a faint triangular dot lattice with sparse registration
 * crosses, plus a light grain, fading toward the edges of the viewport.
 * Patterns are SVG tiles used as masks over the foreground colour, so they
 * follow light / dark mode without extra rules.
 * `faint` tones it down behind reading pages.
 */

defineProps<{ faint?: boolean }>()

const SPACING = 24
const ROW = SPACING * Math.sqrt(3) / 2
const COLS = 7
const ROWS = 8
const TILE_W = SPACING * COLS
const TILE_H = ROW * ROWS
const CROSS = { x: 3 * SPACING, y: 4 * ROW }

function svgUrl(svg: string) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

const dots: string[] = []
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const x = c * SPACING + (r % 2) * SPACING / 2
    const y = r * ROW
    if (x !== CROSS.x || y !== CROSS.y)
      dots.push(`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1"/>`)
  }
}
const cross = `<path d="M${CROSS.x - 5} ${CROSS.y.toFixed(2)}h10M${CROSS.x} ${(CROSS.y - 5).toFixed(2)}v10" stroke="#000" stroke-width="1"/>`
const lattice = svgUrl(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="${TILE_H.toFixed(2)}">${dots.join('')}${cross}</svg>`,
)

const grain = svgUrl(
  '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180">'
  + '<filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/>'
  + '<feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 0 0 0 -0.55"/></filter>'
  + '<rect width="100%" height="100%" filter="url(#g)"/></svg>',
)

const latticeStyle = {
  maskImage: `${lattice}, radial-gradient(ellipse 75% 70% at 50% 55%, #000 25%, transparent 100%)`,
  maskSize: `${TILE_W}px ${TILE_H}px, 100% 100%`,
}
const grainStyle = { maskImage: grain }
</script>

<template>
  <div class="mei-backdrop" :class="{ 'is-faint': faint }" aria-hidden="true">
    <div class="mei-backdrop-lattice" :style="latticeStyle" />
    <div class="mei-backdrop-grain" :style="grainStyle" />
  </div>
</template>

<style scoped>
.mei-backdrop {
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
}

.mei-backdrop > div {
  position: absolute;
  inset: 0;
  background: var(--mei-fg);
}

.mei-backdrop-lattice {
  mask-position: center, center;
  mask-repeat: repeat, no-repeat;
  mask-composite: intersect;
  opacity: 0.3;
}

.mei-backdrop-grain {
  mask-size: 180px 180px;
  mask-repeat: repeat;
  opacity: 0.06;
}

.mei-backdrop-grain:where(html.dark *) {
  opacity: 0.08;
}

.is-faint .mei-backdrop-lattice {
  opacity: 0.16;
}

.is-faint .mei-backdrop-grain {
  opacity: 0.04;
}
</style>
