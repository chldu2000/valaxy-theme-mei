<script setup lang="ts">
/**
 * Information landing page: every post as a signal. An absorption spectrum
 * maps them in time (and leads to each year), then the list follows, newest
 * first, grouped by year.
 */
import type { SpectrumLine } from './MeiSpectrum.vue'
import { usePostList, useValaxyI18n } from 'valaxy'
import { computed } from 'vue'
import { timeOf, useSignalYears } from '../composables'

const posts = usePostList()
const { years, orderBy, format } = useSignalYears(posts)
const { $tO } = useValaxyI18n()

const lines = computed<SpectrumLine[]>(() => years.value.flatMap(group => group.posts.map(post => ({
  path: post.path || '',
  title: $tO(post.title) || post.path || '',
  time: timeOf(post, orderBy.value)!,
  date: format(post, 'YYYY-MM-DD'),
}))))
</script>

<template>
  <div class="mei-signals pb-16">
    <MeiSpectrum v-if="lines.length" :lines="lines" :years="years.map(group => group.year)" />
    <MeiSignalYears :posts="posts" anchors />
  </div>
</template>
