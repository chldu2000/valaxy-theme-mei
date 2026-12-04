<script setup lang="ts">
/**
 * Tags page: the tag barcode, the tags as a list of links, and the posts of
 * the selected tag (`?tag=`). Selecting the current tag again clears it.
 */
import { usePostList, useTags, useValaxyI18n } from 'valaxy'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { hasTag } from '../composables'

const route = useRoute()
const router = useRouter()
const { $tTag } = useValaxyI18n()
const tagMap = useTags()
const posts = usePostList()

const tags = computed(() => [...tagMap.value]
  .map(([name, { count }]) => ({ name, label: $tTag(name), count }))
  .sort((a, b) => a.label.localeCompare(b.label)))

// Pages are prerendered without a query: read it only after hydration so the
// first client render matches the HTML.
const hydrated = ref(false)
onMounted(() => hydrated.value = true)
const selected = computed(() => hydrated.value && typeof route.query.tag === 'string' ? route.query.tag : '')
const selectedPosts = computed(() => selected.value ? posts.value.filter(post => hasTag(post, selected.value)) : [])

const linkTo = (name: string) => ({ query: name === selected.value ? {} : { tag: name } })
const select = (name: string) => router.push(linkTo(name))
</script>

<template>
  <div class="mei-tags pb-16">
    <MeiBarcode v-if="tags.length" :tags="tags" :selected="selected" @select="select" />

    <ul class="mei-tags-list mei-mono" role="list">
      <li v-for="tag in tags" :key="tag.name">
        <RouterLink
          class="mei-focus"
          :class="{ 'is-selected': tag.name === selected }"
          :to="linkTo(tag.name)"
          :aria-current="tag.name === selected ? 'true' : undefined"
        >
          {{ tag.label }}<span class="mei-tags-count">{{ tag.count }}</span>
        </RouterLink>
      </li>
    </ul>

    <section v-if="selected" class="mei-tags-posts">
      <h2 class="mei-mono mei-tags-heading">
        {{ $tTag(selected) }}
      </h2>
      <MeiSignalYears :posts="selectedPosts" />
    </section>
  </div>
</template>

<style scoped>
.mei-tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
  margin: 1.5rem 0 0;
  padding: 0;
  list-style: none;
  font-size: 0.8125rem;
}

.mei-tags-list a {
  color: var(--mei-fg-2);
  text-decoration: none;
  transition: color 0.2s;
}

.mei-tags-list a:hover,
.mei-tags-list a.is-selected {
  color: var(--mei-fg);
}

/* Same mark as tags in a post header. */
.mei-tags-list a::before {
  content: '';
  display: inline-block;
  width: 2px;
  height: 0.8em;
  margin-right: 0.45em;
  vertical-align: -0.05em;
  background: var(--mei-zone, var(--mei-fg-2));
  transition: width 0.2s;
}

.mei-tags-list a.is-selected::before {
  width: 4px;
}

.mei-tags-count {
  margin-left: 0.4em;
  font-size: 0.6875rem;
  color: var(--mei-fg-2);
}

.mei-tags-posts {
  margin-top: 3rem;
}

.mei-tags-heading {
  font-size: 1.125rem;
  letter-spacing: 0.08em;
}

.mei-tags-posts :deep(.mei-signal-year:first-of-type) {
  margin-top: 1.5rem;
}

@media (prefers-reduced-motion: reduce) {
  .mei-tags-list a,
  .mei-tags-list a::before {
    transition: none;
  }
}
</style>
