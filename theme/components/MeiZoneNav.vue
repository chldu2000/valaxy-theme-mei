<script setup lang="ts">
/**
 * Navigation inside the Information zone: posts, tags, categories. The
 * locator moves between zones; this moves between the blog's own pages.
 * Tags and categories appear only when the blog has those pages.
 */
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { isExternalLink, normalizePath, useBlogPages, useThemeConfig } from '../composables'

const route = useRoute()
const pages = useBlogPages()
const themeConfig = useThemeConfig()

const items = computed(() => {
  const here = normalizePath(route.path)
  const builtin = ([
    ['posts', pages.value.posts],
    ['tags', pages.value.tags],
    ['categories', pages.value.categories],
  ] as const)
    .filter((item): item is readonly [typeof item[0], string] => !!item[1])
    .map(([key, link]) => ({ key, link, text: '' }))
  const extra = (themeConfig.value.posts?.links ?? [])
    .map(({ text, link }) => ({ key: link, link, text }))
  return [...builtin, ...extra].map((item) => {
    // External links are never "current".
    const base = isExternalLink(item.link) ? null : normalizePath(item.link)
    return { ...item, external: base === null, current: here === base, within: base !== null && here.startsWith(`${base}/`) }
  })
})
</script>

<template>
  <nav v-if="items.length > 1" class="mei-zone-nav mei-mono" :aria-label="$t('mei.zone_nav')">
    <component
      :is="item.external ? 'a' : 'RouterLink'"
      v-for="item in items"
      :key="item.key"
      class="mei-focus"
      :class="{ 'is-current': item.current || item.within }"
      v-bind="item.external ? { href: item.link, target: '_blank', rel: 'noopener' } : { to: item.link }"
      :aria-current="item.current ? 'page' : undefined"
    >
      {{ item.text || $t(`mei.nav_${item.key}`) }}
    </component>
  </nav>
</template>

<style scoped>
.mei-zone-nav {
  display: flex;
  gap: 1.25rem;
  font-size: 0.75rem;
  letter-spacing: 0.12em;
}

.mei-zone-nav a {
  position: relative;
  padding: 0.25rem 0;
  color: var(--mei-fg-2);
  text-decoration: none;
  transition: color 0.2s;
}

.mei-zone-nav a:hover,
.mei-zone-nav a.is-current {
  color: var(--mei-fg);
}

/* The current page is underlined in the zone colour, like a lit spectral line. */
.mei-zone-nav a.is-current::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0.12em;
  bottom: -0.1rem;
  height: 2px;
  background: var(--mei-zone, var(--mei-fg));
}

@media (max-width: 639.98px) {
  .mei-zone-nav {
    gap: 0.9rem;
    font-size: 0.6875rem;
    letter-spacing: 0.06em;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-zone-nav a {
    transition: none;
  }
}
</style>
