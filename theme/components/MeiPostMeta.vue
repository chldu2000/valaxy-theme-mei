<script setup lang="ts">
/**
 * Post header metadata in monospace. `time`: date, update, length and reading
 * time (above the title). `terms`: categories and tags linking to their pages
 * (below it).
 */
import type { Post } from 'valaxy'
import { formatDate, useSiteConfig, useValaxyI18n } from 'valaxy'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useBlogPages } from '../composables'

const props = defineProps<{
  frontmatter: Post
  part: 'time' | 'terms'
}>()

const siteConfig = useSiteConfig()
const { $tTag, $tCategory } = useValaxyI18n()
const pages = useBlogPages()

const timezone = computed(() => siteConfig.value.timezone || 'UTC')
const day = (date?: Post['date']) => date ? formatDate(date, { timezone: timezone.value }) : ''

const date = computed(() => day(props.frontmatter.date))
const updated = computed(() => {
  const value = day(props.frontmatter.updated)
  return value && value !== date.value ? value : ''
})

const asList = (value?: string | string[]) => !value ? [] : Array.isArray(value) ? value : [value]
// Terms link to the blog's tags / categories pages when it has them.
const tags = computed(() => asList(props.frontmatter.tags).map(name => ({
  name,
  link: pages.value.tags && `${pages.value.tags}?tag=${encodeURIComponent(name)}`,
})))
// Categories may be a path (`['Notes', 'Physics']` is Notes / Physics).
const category = computed(() => asList(props.frontmatter.categories))
const categoryLinks = computed(() => category.value.map((name, i) => ({
  name,
  link: pages.value.categories && `${pages.value.categories}?category=${encodeURIComponent(category.value.slice(0, i + 1).join('/'))}`,
})))
</script>

<template>
  <div class="mei-post-meta mei-mono">
    <p v-if="part === 'time'" class="mei-post-meta-line">
      <time v-if="date" :datetime="date">{{ date }}</time>
      <span v-if="updated">
        {{ $t('mei.updated') }} <time :datetime="updated">{{ updated }}</time>
      </span>
      <span v-if="frontmatter.wordCount">{{ $t('mei.words', { n: frontmatter.wordCount }) }}</span>
      <span v-if="frontmatter.readingTime">{{ $t('mei.reading_time', { n: frontmatter.readingTime }) }}</span>
    </p>
    <p v-else-if="categoryLinks.length || tags.length" class="mei-post-meta-line">
      <span v-if="categoryLinks.length" class="mei-post-meta-category">
        <template v-for="(item, i) in categoryLinks" :key="item.name">
          <span v-if="i" aria-hidden="true"> / </span>
          <component :is="item.link ? RouterLink : 'span'" :class="{ 'mei-focus': item.link }" :to="item.link || undefined">
            {{ $tCategory(item.name) }}
          </component>
        </template>
      </span>
      <component
        :is="tag.link ? RouterLink : 'span'"
        v-for="tag in tags"
        :key="tag.name"
        class="mei-post-meta-tag"
        :class="{ 'mei-focus': tag.link }"
        :to="tag.link || undefined"
      >
        {{ $tTag(tag.name) }}
      </component>
    </p>
  </div>
</template>

<style scoped>
.mei-post-meta {
  font-size: 0.75rem;
  color: var(--mei-fg-2);
}

.mei-post-meta-line {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.25rem;
  margin: 0;
}

.mei-post-meta a {
  color: inherit;
  text-decoration: none;
  transition: color 0.2s;
}

.mei-post-meta a:hover {
  color: var(--mei-fg);
}

/* A tag is a spectral line: a short stroke in the zone colour. */
.mei-post-meta-tag::before {
  content: '';
  display: inline-block;
  width: 2px;
  height: 0.8em;
  margin-right: 0.45em;
  vertical-align: -0.05em;
  background: var(--mei-zone, var(--mei-fg-2));
}

@media (prefers-reduced-motion: reduce) {
  .mei-post-meta a {
    transition: none;
  }
}
</style>
