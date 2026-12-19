<script setup lang="ts">
/**
 * Renders SVG content once per wavelength (see `WAVELENGTHS`), each copy
 * offset by Cauchy's law: violet bends furthest, red least. Dark mode adds
 * the copies as light, light mode multiplies them as complementary inks, so
 * they meet as white or black where they overlap.
 *
 * Each layer moves twice: by `spread` (springy, when a parent raises
 * `--mei-boost`) and by the page's motion (`--mei-motion-x/y`, every frame).
 * Children should paint with `currentColor`.
 */
import { WAVELENGTHS } from '../composables'

withDefaults(defineProps<{ spread?: number }>(), { spread: 1.2 })
</script>

<template>
  <g class="mei-spectral" :style="{ '--mei-spread': spread }">
    <g
      v-for="(w, i) in WAVELENGTHS"
      :key="w.nm"
      class="mei-ch"
      :style="{ '--mei-k': w.k, 'color': `var(--mei-w${i + 1})` }"
    >
      <g class="mei-ch-motion">
        <slot />
      </g>
    </g>
  </g>
</template>
