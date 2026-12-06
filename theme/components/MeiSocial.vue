<script setup lang="ts">
/**
 * `siteConfig.social` as a row of icons. Valaxy safelists their icon classes.
 */
import { useSiteConfig } from 'valaxy'

const siteConfig = useSiteConfig()
</script>

<template>
  <ul v-if="siteConfig.social?.length" class="mei-social">
    <li v-for="item in siteConfig.social" :key="item.link">
      <a
        class="mei-focus mei-social-link"
        :href="item.link"
        :title="item.name"
        :aria-label="item.name"
        target="_blank"
        rel="noopener"
      >
        <span :class="item.icon" aria-hidden="true" />
      </a>
    </li>
  </ul>
</template>

<style scoped>
.mei-social {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.25rem 1rem;
  margin: 0;
  padding: 0.5rem 0;
  list-style: none;
}

.mei-social-link {
  display: inline-grid;
  place-items: center;
  color: var(--mei-fg-2);
  transition: color 0.2s;
}

.mei-social-link:hover {
  color: var(--mei-fg);
}
</style>
