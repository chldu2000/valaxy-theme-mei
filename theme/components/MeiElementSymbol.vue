<script setup lang="ts">
/**
 * An element symbol in dot-matrix letters. The dot font has capitals only, so
 * the letters after the first are drawn smaller, on the same baseline: `Vx`
 * still reads as one capital and a lower-case letter. Symbols without dot
 * glyphs (e.g. CJK) fall back to ordinary type. Height follows the CSS `height`.
 */
import { computed } from 'vue'
import { canDrawDots } from '../composables'

const props = withDefaults(defineProps<{
  symbol: string
  spread?: number
}>(), { spread: 2 })

const chars = computed(() => [...props.symbol])
const drawable = computed(() => canDrawDots(props.symbol))
</script>

<template>
  <span class="mei-element-symbol" aria-hidden="true">
    <template v-if="drawable">
      <MeiDotWord class="mei-element-symbol-lead" :text="chars[0] || ''" :spread="spread" />
      <MeiDotWord v-if="chars.length > 1" class="mei-element-symbol-rest" :text="chars.slice(1).join('')" :spread="spread" />
    </template>
    <span v-else class="mei-element-symbol-plain">{{ symbol }}</span>
  </span>
</template>

<style scoped>
.mei-element-symbol {
  display: inline-flex;
  align-items: flex-end;
  gap: 0.08em;
  height: 1em;
  line-height: 1;
}

.mei-element-symbol-lead {
  height: 100%;
}

/* The dot font's bottom row is the baseline in both sizes. */
.mei-element-symbol-rest {
  height: 68%;
}

.mei-element-symbol-plain {
  font-size: 0.9em;
  font-weight: 700;
}
</style>
