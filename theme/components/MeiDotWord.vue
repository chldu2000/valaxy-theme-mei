<script setup lang="ts">
/**
 * A word drawn as a dot-matrix panel: lit dots split into colour channels,
 * unlit dots stay faintly visible. Height follows the CSS `height`.
 */
import { computed } from 'vue'
import { layoutDots } from '../composables'

const props = withDefaults(defineProps<{
  text: string
  /** Colour of the first character, e.g. a vertex colour. */
  accent?: string
  /** Channel offset in viewBox units (one dot cell is 10). */
  spread?: number
}>(), { spread: 2 })

const layout = computed(() => layoutDots(props.text))
const lead = computed(() => props.accent ? layout.value.on.filter(d => d.index === 0) : [])
const rest = computed(() => props.accent ? layout.value.on.filter(d => d.index > 0) : layout.value.on)
</script>

<template>
  <svg
    class="mei-dot-word"
    :viewBox="`0 0 ${layout.width} ${layout.height}`"
    :style="{ aspectRatio: `${layout.width} / ${layout.height}` }"
    aria-hidden="true"
  >
    <g class="mei-dot-word-off" fill="currentColor">
      <circle v-for="(d, i) in layout.off" :key="i" :cx="d.x" :cy="d.y" r="1.3" />
    </g>
    <g :style="{ color: accent }" fill="currentColor">
      <circle v-for="(d, i) in lead" :key="i" :cx="d.x" :cy="d.y" r="3.7" />
    </g>
    <MeiSpectral :spread="spread">
      <!-- --x places each dot under the passing light (`.mei-sweep`). -->
      <circle v-for="(d, i) in rest" :key="i" class="mei-dot" :cx="d.x" :cy="d.y" r="3.7" fill="currentColor" :style="{ '--x': (d.x / layout.width).toFixed(3) }" />
    </MeiSpectral>
  </svg>
</template>

<style scoped>
.mei-dot-word {
  display: block;
  width: auto;
  overflow: visible;
}

.mei-dot-word-off {
  opacity: 0.28;
}
</style>
