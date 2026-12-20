<script setup lang="ts">
/**
 * Shared top of every zone page: the navigation shell (MeiShell), the
 * dot-matrix title (landing pages only) and the zone's habitat, which is
 * drawn in the background at every width.
 */
import type { MeiKey } from '../composables'
import { useFrontmatter, useValaxyI18n } from 'valaxy'
import { computed } from 'vue'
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
</script>

<template>
  <header class="mei-zone-header">
    <MeiShell :zone="zone" :root="root" />

    <div v-if="root" class="pb-8 pt-2 sm:pb-12 sm:pt-6">
      <MeiPageTitle :text="word" :label="label" :from="FIELD_WORDS[zone]" :entering="entering" />
    </div>
    <MeiHabitat :key="zone" :kind="zone" :entering="entering" />
  </header>
</template>
