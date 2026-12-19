<script setup lang="ts">
/**
 * Categories page: the category tree drawn like the post outline (a spine with
 * a tick per category, indented by depth), then the posts of the selected
 * category and its subcategories (`?category=Notes/Physics`). Selecting the
 * current category again clears it.
 */
import type { CategoryNode } from '../composables'
import { usePostList, useValaxyI18n } from 'valaxy'
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { categoryTree, inCategory } from '../composables'

const route = useRoute()
const { t } = useI18n()
const { $tCategory } = useValaxyI18n()
const posts = usePostList()

const nodes = computed(() => categoryTree(posts.value))
// Pages are prerendered without a query: read it only after hydration so the
// first client render matches the HTML.
const hydrated = ref(false)
onMounted(() => hydrated.value = true)
const selected = computed(() => hydrated.value && typeof route.query.category === 'string' ? route.query.category : '')
const selectedPosts = computed(() => selected.value ? posts.value.filter(post => inCategory(post, selected.value)) : [])

const label = (name: string) => name === 'Uncategorized' ? t('mei.uncategorized') : $tCategory(name)
// Read names from the tree, never by splitting the path: a name may hold a slash.
const selectedNode = computed(() => nodes.value.find(node => node.path === selected.value))
const selectedLabel = computed(() => selectedNode.value?.names.map(label).join(' / ') ?? selected.value)
/** An ancestor of the selected category (same leading names, fewer of them). */
function isWithin(node: CategoryNode) {
  const names = selectedNode.value?.names
  return !!names && node.names.length < names.length && node.names.every((name, i) => names[i] === name)
}
const linkTo = (path: string) => ({ query: path === selected.value ? {} : { category: path } })
</script>

<template>
  <div class="mei-categories pb-16">
    <ul v-if="nodes.length" class="mei-categories-tree" role="list">
      <li v-for="node in nodes" :key="node.path" :style="{ '--depth': node.depth }">
        <RouterLink
          class="mei-focus"
          :class="{ 'is-selected': node.path === selected, 'is-within': isWithin(node) }"
          :to="linkTo(node.path)"
          :aria-current="node.path === selected ? 'true' : undefined"
        >
          {{ label(node.name) }}<span class="mei-mono mei-categories-count">{{ node.count }}</span>
        </RouterLink>
      </li>
    </ul>

    <p v-if="!nodes.length" class="mei-mono mei-categories-empty">
      {{ $t('mei.no_signal') }}
    </p>

    <section v-if="selected" class="mei-categories-posts">
      <h2 class="mei-mono mei-categories-heading">
        {{ selectedLabel }}
      </h2>
      <MeiSignalYears :posts="selectedPosts" />
    </section>
  </div>
</template>

<style scoped>
.mei-categories-tree {
  max-width: 28rem;
  margin: 1rem 0 0;
  padding: 0;
  list-style: none;
  border-left: 1px solid var(--mei-line);
}

.mei-categories-tree a {
  position: relative;
  display: flex;
  align-items: baseline;
  gap: 0.5em;
  padding: 0.35rem 0 0.35rem calc(1.25rem + var(--depth) * 1.25rem);
  color: var(--mei-fg-2);
  text-decoration: none;
  transition: color 0.2s;
}

.mei-categories-tree a:hover,
.mei-categories-tree a.is-selected,
.mei-categories-tree a.is-within {
  color: var(--mei-fg);
}

/* A tick off the spine, shorter for subcategories. */
.mei-categories-tree a::before {
  content: '';
  position: absolute;
  left: 0;
  top: calc(0.35rem + 0.75em);
  width: calc(0.75rem + var(--depth) * 1.25rem);
  height: 1px;
  background: var(--mei-line);
  transition:
    background-color 0.2s,
    height 0.2s;
}

.mei-categories-tree a.is-selected::before {
  height: 2px;
  background: var(--mei-zone, var(--mei-fg));
}

.mei-categories-count {
  font-size: 0.6875rem;
  color: var(--mei-fg-2);
}

.mei-categories-empty {
  padding: 4rem 0;
  font-size: 0.875rem;
  text-align: center;
  color: var(--mei-fg-2);
}

.mei-categories-posts {
  margin-top: 3rem;
}

.mei-categories-heading {
  font-size: 1.125rem;
  letter-spacing: 0.08em;
}

.mei-categories-posts :deep(.mei-signal-year:first-of-type) {
  margin-top: 1.5rem;
}

@media (prefers-reduced-motion: reduce) {
  .mei-categories-tree a,
  .mei-categories-tree a::before {
    transition: none;
  }
}
</style>
