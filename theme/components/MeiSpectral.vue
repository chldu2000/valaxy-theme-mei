<script setup lang="ts">
/**
 * Renders SVG content three times as offset colour channels.
 * Dark mode adds RGB light to white, light mode multiplies CMY ink to black.
 * Children should paint with `currentColor`.
 */
withDefaults(defineProps<{ spread?: number }>(), { spread: 1.2 })
</script>

<template>
  <g class="mei-spectral" :style="{ '--mei-spread': spread }">
    <g class="mei-ch mei-ch1">
      <slot />
    </g>
    <g class="mei-ch mei-ch2">
      <slot />
    </g>
    <g class="mei-ch mei-ch3">
      <slot />
    </g>
  </g>
</template>
