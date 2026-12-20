<script setup lang="ts">
/**
 * Renders SVG content once per wavelength (see `WAVELENGTHS`), each copy
 * offset by Cauchy's law: violet bends furthest, red least. Dark mode adds
 * the copies as light, light mode multiplies them as complementary inks, so
 * they meet as white or black where they overlap.
 *
 * Each layer moves twice: by `spread` (springy, when a parent raises
 * `--mei-boost`) and by the page's motion (`followMotion` moves the inner group
 * of each layer while the page moves).
 * Children should paint with `currentColor`.
 */
import { onBeforeUnmount } from 'vue'
import { followMotion, WAVELENGTHS } from '../composables'

const props = withDefaults(defineProps<{ spread?: number }>(), { spread: 1.2 })

// Each layer moves k × spread × 2px per unit of motion. The script moves the
// groups directly, so a frame restyles these groups and not their contents.
const stops = new Map<Element, () => void>()

function follow(el: unknown, k: number) {
  if (el instanceof SVGElement && !stops.has(el))
    stops.set(el, followMotion(el, () => k * props.spread * 2))
}

onBeforeUnmount(() => {
  stops.forEach(stop => stop())
  stops.clear()
})
</script>

<template>
  <g class="mei-spectral" :style="{ '--mei-spread': spread }">
    <g
      v-for="(w, i) in WAVELENGTHS"
      :key="w.nm"
      class="mei-ch"
      :style="{ '--mei-k': w.k, 'color': `var(--mei-w${i + 1})` }"
    >
      <g :ref="el => follow(el, w.k)" class="mei-ch-motion">
        <slot />
      </g>
    </g>
  </g>
</template>
