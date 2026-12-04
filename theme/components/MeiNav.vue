<script lang="ts" setup>
import { useSiteConfig } from 'valaxy'

// import { computed } from 'vue'
// import { useRoute } from 'vue-router'
import { useThemeConfig } from '../composables'

// const route = useRoute()
// const isIndex = computed(() => route.path.replace(/index.html$/, '') === '/')

const siteConfig = useSiteConfig()
const themeConfig = useThemeConfig()
</script>

<template>
  <nav w="full" class="flex flex-wrap items-center justify-between gap-y-4 py-8 font-bold sm:py-10">
    <RouterLink class="mei-focus text-xl" to="/" :aria-label="siteConfig.title">
      <img
        class="mr-2 inline-block"
        style="width: 50px; height: 35px"
        alt="logo"
        :src="siteConfig.favicon"
      >
      <span class="hidden md:inline">{{ siteConfig.title }}</span>
    </RouterLink>
    <div class="mei-nav-links order-last w-full text-sm leading-5 sm:order-none sm:w-auto">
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
