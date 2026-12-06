<script setup lang="ts">
/**
 * Shared top of every zone page: the locator triangle and theme toggle, the
 * dot-matrix title (landing pages only) and the zone's habitat.
 * MeiZoneDock keeps the navigation: on wide screens its rail stands in for
 * the locator row; on narrower ones its bar appears once that row scrolls away.
 */
import type { MeiKey } from '../composables'
import { useElementVisibility, useMounted } from '@vueuse/core'
import { useFrontmatter, useValaxyI18n } from 'valaxy'
import { computed, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { FIELD_TARGETS, FIELD_WORDS, useThemeConfig } from '../composables'

const props = defineProps<{
  zone: MeiKey
  root: boolean
  entering?: boolean
}>()

const { t } = useI18n()
const { $tO } = useValaxyI18n()
const frontmatter = useFrontmatter()
const themeConfig = useThemeConfig()

const word = computed(() => themeConfig.value.field?.[props.zone]?.text || FIELD_TARGETS[props.zone])
const label = computed(() => $tO(frontmatter.value.title) || themeConfig.value.field?.[props.zone]?.text || t(`mei.${props.zone}_page`))

const row = useTemplateRef<HTMLElement>('row')
const rowVisible = useElementVisibility(row)
const mounted = useMounted()
const docked = computed(() => mounted.value && !rowVisible.value)
</script>

<template>
  <header class="mei-zone-header">
    <div ref="row" class="mei-zone-header-row flex items-center justify-between py-6 sm:py-8">
      <MeiLocator :zone="zone" :root="root" />
      <div class="flex items-center gap-5 sm:gap-8">
        <MeiZoneNav v-if="zone === 'information'" />
        <MeiThemeToggle />
      </div>
    </div>

    <div v-if="root" class="flex items-center justify-between gap-6 pb-8 pt-2 sm:pb-12 sm:pt-6">
      <MeiPageTitle :text="word" :label="label" :from="FIELD_WORDS[zone]" :entering="entering" />
      <MeiHabitat :key="zone" :kind="zone" :entering="entering" />
    </div>
    <MeiHabitat v-else :key="zone" class="mei-habitat-aside" :kind="zone" :entering="entering" />

    <MeiZoneDock :zone="zone" :root="root" :shown="docked" />
  </header>
</template>

<style scoped>
/* Below a landing page the habitat only belongs in the background. */
@media (max-width: 767.98px) {
  .mei-habitat-aside {
    display: none;
  }
}

/*
 * Wide screens: the dock's rail at the window's left edge is the navigation
 * from the top of the page on, so the row goes. The header keeps the row's
 * height as padding, which leaves the page where it was.
 */
@media (min-width: 1200px) {
  .mei-zone-header {
    --mei-row-locator: calc(3.5rem * 58 / 64);

    padding-top: calc(var(--mei-row-locator) + 3rem);
  }

  .mei-zone-header-row {
    display: none;
  }
}

@media (min-width: 1200px) and (pointer: coarse) {
  .mei-zone-header {
    --mei-row-locator: calc(4.75rem * 58 / 64);
  }
}
</style>
