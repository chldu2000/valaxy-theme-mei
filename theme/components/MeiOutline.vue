<script setup lang="ts">
/**
 * Post outline as a spectral scale: every heading is a tick on a vertical
 * spine, longer for higher levels. In the aside the tick of the section being
 * read lights in the zone colour; inline (narrow screens) it folds into a
 * disclosure above the post.
 */
import type { Ref } from 'vue'
import { useActiveAnchor, useOutline } from 'valaxy'
import { computed, ref } from 'vue'

const props = defineProps<{
  variant: 'aside' | 'inline'
}>()

const { headers, handleClick } = useOutline()

const container = ref<HTMLElement>()
const marker = ref<HTMLElement>()
if (props.variant === 'aside')
  useActiveAnchor(container as Ref<HTMLElement>, marker as Ref<HTMLElement>)

interface Item { title: string, link: string, level: number }
interface Tree { title: string, link: string, level: number, children?: Tree[] }
function flatten(items: Tree[]): Item[] {
  return items.flatMap(item => [{ title: item.title, link: item.link, level: item.level }, ...flatten(item.children || [])])
}
const items = computed(() => flatten(headers.value))
</script>

<template>
  <!--
    v-show, not v-if: this component outlives route changes (it sits in the
    post layout), and useActiveAnchor keeps reading `container` and `marker`
    on scroll and update. A post without headings must hide them, not remove
    them, or the next post throws (and Vue's dev build aborts the update).
  -->
  <nav v-show="items.length" class="mei-outline" :class="`is-${variant}`" :aria-label="$t('mei.toc')">
    <details v-if="variant === 'inline'" class="mei-outline-details">
      <summary class="mei-mono mei-focus">
        {{ $t('mei.toc') }}
      </summary>
      <ol class="mei-outline-list" role="list">
        <li v-for="item in items" :key="item.link" :class="`is-h${item.level}`">
          <a class="mei-focus" :href="item.link" @click="handleClick">{{ item.title }}</a>
        </li>
      </ol>
    </details>

    <div v-else ref="container" class="mei-outline-scale">
      <span ref="marker" class="mei-outline-marker" aria-hidden="true" />
      <ol class="mei-outline-list" role="list">
        <li v-for="item in items" :key="item.link" :class="`is-h${item.level}`">
          <a class="mei-focus" :href="item.link" @click="handleClick">{{ item.title }}</a>
        </li>
      </ol>
    </div>
  </nav>
</template>

<style scoped>
.mei-outline {
  font-size: 0.8125rem;
  line-height: 1.4;
}

.mei-outline-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.mei-outline-list a {
  position: relative;
  display: block;
  padding: 0.3rem 0 0.3rem var(--mei-indent, 1.25rem);
  color: var(--mei-fg-2);
  text-decoration: none;
  transition: color 0.2s;
}

.mei-outline-list a:hover,
.mei-outline-list a.active {
  color: var(--mei-fg);
}

/* Ticks hang off the spine; deeper headings get shorter ticks and more indent. */
.mei-outline-list a::before {
  content: '';
  position: absolute;
  left: 0;
  top: calc(0.3rem + 0.7em);
  width: var(--mei-tick, 0.75rem);
  height: 1px;
  background: var(--mei-line);
  transition:
    background-color 0.2s,
    height 0.2s;
}

.mei-outline-list a.active::before {
  height: 2px;
  background: var(--mei-zone, var(--mei-fg));
}

.is-h3 {
  --mei-tick: 0.45rem;
  --mei-indent: 1.75rem;
}

.is-h4,
.is-h5,
.is-h6 {
  --mei-tick: 0.25rem;
  --mei-indent: 2.25rem;
  font-size: 0.75rem;
}

.mei-outline-scale {
  position: relative;
  border-left: 1px solid var(--mei-line);
}

/*
 * Valaxy's useActiveAnchor sets `top` to the active link's offset + 33px;
 * the negative margin brings it back to the middle of the link.
 */
.mei-outline-marker {
  position: absolute;
  left: -1.5px;
  top: 33px;
  margin-top: calc(0.3rem + 0.7em - 33px);
  width: 2px;
  height: 1.1rem;
  translate: 0 -50%;
  background: var(--mei-zone, var(--mei-fg));
  opacity: 0;
  transition:
    top 0.25s cubic-bezier(0.2, 0.7, 0.2, 1),
    opacity 0.25s;
}

.mei-outline-details {
  border-top: 1px solid var(--mei-line);
  border-bottom: 1px solid var(--mei-line);
}

.mei-outline-details summary {
  padding: 0.6rem 0;
  font-size: 0.75rem;
  letter-spacing: 0.2em;
  color: var(--mei-fg-2);
  cursor: pointer;
}

.mei-outline-details[open] summary {
  color: var(--mei-fg);
}

.mei-outline-details .mei-outline-list {
  padding-bottom: 0.75rem;
}

@media (prefers-reduced-motion: reduce) {
  .mei-outline-list a,
  .mei-outline-list a::before,
  .mei-outline-marker {
    transition: none;
  }
}
</style>
