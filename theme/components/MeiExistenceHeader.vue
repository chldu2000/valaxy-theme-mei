<script setup lang="ts">
/**
 * Top of the Existence page: the navigation shell (its locator lights every
 * vertex and edge here) and the dot-matrix word "Existence", with the date
 * from frontmatter `updated`.
 */
import { useFrontmatter, useValaxyI18n } from 'valaxy'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { $tO } = useValaxyI18n()
const { t } = useI18n()
const frontmatter = useFrontmatter<{ updated?: string | Date }>()
const label = computed(() => $tO(frontmatter.value.title) || t('mei.existence_page'))
const updated = computed(() => {
  const u = frontmatter.value.updated
  return u instanceof Date ? u.toISOString().slice(0, 10) : (u ?? '')
})
</script>

<template>
  <header class="mei-shell-pad">
    <MeiShell :zone="null" />
    <div class="flex items-end justify-between gap-6 pb-6 pt-6 sm:pb-10 sm:pt-10">
      <MeiPageTitle text="Existence" :label="label" />
      <span v-if="updated" class="mei-existence-updated mei-mono">
        <span class="sr-only">{{ t('mei.updated') }} </span>{{ updated }}
      </span>
    </div>
  </header>
</template>

<style scoped>
.mei-existence-updated {
  font-size: 0.75rem;
  color: var(--mei-fg-2);
}
</style>
