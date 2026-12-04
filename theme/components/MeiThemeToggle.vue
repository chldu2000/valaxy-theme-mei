<script lang="ts" setup>
/**
 * Light / dark switch drawn as a half-lit disc: the lit half turns toward the
 * current mode. Inline SVG, so it needs no icon set.
 */
import { useAppStore } from 'valaxy'

const appStore = useAppStore()
</script>

<template>
  <button
    type="button"
    class="mei-theme-toggle mei-focus"
    aria-label="Toggle Dark Mode"
    :aria-pressed="appStore.isDark"
    @click="appStore.toggleDarkWithTransition"
  >
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path class="mei-theme-toggle-half" d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none" />
    </svg>
  </button>
</template>

<style scoped>
.mei-theme-toggle {
  display: inline-grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  color: var(--mei-fg-2);
  transition: color 0.2s;
}

.mei-theme-toggle:hover {
  color: var(--mei-fg);
}

.mei-theme-toggle-half {
  transform-origin: 12px 12px;
  transition: rotate 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.mei-theme-toggle-half:where(html.dark *) {
  rotate: 180deg;
}

@media (prefers-reduced-motion: reduce) {
  .mei-theme-toggle-half {
    transition: none;
  }
}
</style>
