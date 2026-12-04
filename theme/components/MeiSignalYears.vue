<script setup lang="ts">
/**
 * Posts as signal rows, newest first, grouped by year. `anchors` gives each
 * year an id (`year-YYYY`) for the spectrum on /posts to jump to.
 */
import type { Post } from 'valaxy'
import { useSignalYears } from '../composables'

const props = defineProps<{
  posts: Post[]
  anchors?: boolean
}>()

const { years, format } = useSignalYears(() => props.posts)
</script>

<template>
  <div class="mei-signal-years">
    <section
      v-for="group in years"
      :id="anchors ? `year-${group.year}` : undefined"
      :key="group.year"
      class="mei-signal-year"
    >
      <h2 class="mei-mono mei-signal-year-title">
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

    <p v-if="!years.length" class="mei-mono mei-signal-empty">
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

.mei-signal-empty {
  padding: 4rem 0;
  font-size: 0.875rem;
  text-align: center;
  color: var(--mei-fg-2);
}
</style>
