<script setup lang="ts">
/**
 * Information landing page: every post as a signal. An absorption spectrum
 * maps them in time (and leads to each year), then the list follows, newest
 * first, grouped by year.
 */
import type { Post } from 'valaxy'
import type { SpectrumLine } from './MeiSpectrum.vue'
import { formatDate, usePostList, useSiteConfig } from 'valaxy'
import { computed } from 'vue'
import { groupByYear, timeOf } from '../composables'

const siteConfig = useSiteConfig()
const posts = usePostList()

const orderBy = computed(() => siteConfig.value.orderBy === 'updated' ? 'updated' : 'date')
const timezone = computed(() => siteConfig.value.timezone || 'UTC')

function format(post: Post, template: string) {
  return formatDate(post[orderBy.value] || post.date, { template, timezone: timezone.value })
}

const years = computed(() => groupByYear(posts.value, post => format(post, 'YYYY'), orderBy.value))

const lines = computed<SpectrumLine[]>(() => years.value.flatMap(group => group.posts.map(post => ({
  path: post.path || '',
  title: post.title as string || post.path || '',
  time: timeOf(post, orderBy.value)!,
  date: format(post, 'YYYY-MM-DD'),
}))))
</script>

<template>
  <div class="mei-signals pb-16">
    <MeiSpectrum v-if="lines.length" :lines="lines" :years="years.map(group => group.year)" />

    <section
      v-for="group in years"
      :id="`year-${group.year}`"
      :key="group.year"
      class="mei-signal-year"
      :aria-labelledby="`year-${group.year}-title`"
    >
      <h2 :id="`year-${group.year}-title`" class="mei-mono mei-signal-year-title">
        <span>{{ group.year }}</span>
        <span class="mei-signal-year-count" aria-hidden="true">{{ group.posts.length }}</span>
      </h2>
      <ol class="mei-signal-list" role="list">
        <MeiSignal
          v-for="post in group.posts"
          :key="post.path"
          :post="post"
          :date="format(post, 'MM-DD')"
          :datetime="format(post, 'YYYY-MM-DD')"
        />
      </ol>
    </section>

    <p v-if="!years.length" class="mei-mono py-16 text-center text-sm" style="color: var(--mei-fg-2)">
      {{ $t('mei.no_signal') }}
    </p>
  </div>
</template>

<style scoped>
.mei-signal-year {
  margin-top: 3.5rem;
  scroll-margin-top: 1.5rem;
}

.mei-signal-year-title {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.2em;
}

/* A hairline runs from the year to the edge, ending in the count. */
.mei-signal-year-title::after {
  content: '';
  order: 1;
  flex: 1;
  height: 1px;
  align-self: center;
  background: var(--mei-line);
}

.mei-signal-year-count {
  order: 2;
  font-size: 0.75rem;
  color: var(--mei-fg-2);
}

.mei-signal-list {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
