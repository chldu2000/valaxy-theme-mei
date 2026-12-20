<script setup lang="ts">
/**
 * The list layout: every section of the page's `list` frontmatter, in
 * order, each in the style and with the encoding it chose (composables/list.ts),
 * under the page title (dot-matrix where the font has the letters).
 */
import { useFrontmatter, useValaxyI18n } from 'valaxy'
import { computed } from 'vue'
import { normalizeList } from '../composables'

const frontmatter = useFrontmatter<{ list?: unknown }>()
const { $tO } = useValaxyI18n()
const title = computed(() => $tO(frontmatter.value.title) || '')
const sections = computed(() => normalizeList(frontmatter.value.list))
</script>

<template>
  <div class="mei-list">
    <div v-if="title" class="mei-list-title">
      <MeiPageTitle :text="title" :label="title" />
    </div>
    <MeiListSection v-for="(section, i) in sections" :key="i" :section="section" />
  </div>
</template>

<style scoped>
.mei-list-title {
  padding: 0.5rem 0 1rem;
}
</style>
