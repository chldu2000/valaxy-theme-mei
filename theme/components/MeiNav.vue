<script lang="ts" setup>
import { useSiteConfig } from 'valaxy'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useThemeConfig } from '../composables'

const route = useRoute()
// Valaxy's catch-all route declares `layout: 404` in YAML, so it may be a number. The 404 page has nothing to be the logo of: a dot-matrix word stands there instead.
const lost = computed(() => String(route.meta.layout) === '404')

const siteConfig = useSiteConfig()
const themeConfig = useThemeConfig()
</script>

<template>
  <nav w="full" class="flex flex-wrap items-center justify-between gap-y-4 py-8 font-bold sm:py-10">
    <RouterLink v-if="lost" class="mei-focus mei-nav-void" to="/" :aria-label="siteConfig.title">
      <MeiDotWord text="VOID" :spread="2.5" />
    </RouterLink>
    <RouterLink v-else class="mei-focus text-xl" to="/" :aria-label="siteConfig.title">
      <img
        class="mr-2 inline-block"
        style="width: 50px; height: 35px"
        alt="logo"
        :src="siteConfig.favicon"
      >
      <span class="hidden md:inline">{{ siteConfig.title }}</span>
    </RouterLink>
    <div v-if="!lost" class="mei-nav-links order-last w-full text-sm leading-5 sm:order-none sm:w-auto">
      <template v-for="(item, i) in themeConfig.nav" :key="i">
        <AppLink
          class="mei-focus"
          :to="item.link"
          rel="noopener"
        >
          {{ item.text }}
        </AppLink>
        <span v-if="i !== themeConfig.nav.length - 1" class="ml-2 mr-2">·</span>
      </template>
    </div>

    <MeiThemeToggle />
  </nav>
</template>

<style scoped>
.mei-nav-void {
  display: flex;
  height: 2rem;
  color: var(--mei-fg);
}

.mei-nav-void:hover :deep(.mei-spectral),
.mei-nav-void:focus-visible :deep(.mei-spectral) {
  --mei-boost: 2.5;
}
</style>
