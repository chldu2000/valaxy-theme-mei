<script setup lang="ts">
/**
 * Homepage top: no bar. The field is the navigation, so only the theme toggle
 * stays in the corner; the site title is there for screen readers and search
 * engines.
 */
import { useSiteConfig } from 'valaxy'

const siteConfig = useSiteConfig()
</script>

<template>
  <header class="flex justify-end py-6 sm:py-8">
    <h1 class="sr-only">
      {{ siteConfig.title }}
    </h1>
    <MeiThemeToggle />
  </header>
</template>
