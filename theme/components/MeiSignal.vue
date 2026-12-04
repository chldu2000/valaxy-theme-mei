<script setup lang="ts">
/**
 * One post in the signal list: monospace date, title and a dot bar whose
 * density follows the word count. The excerpt shows per `themeConfig.posts.excerpt`.
 */
import type { Post } from 'valaxy'
import { useValaxyI18n } from 'valaxy'
import { computed } from 'vue'
import { parseWordCount, signalDensity, useThemeConfig } from '../composables'

const props = defineProps<{
  post: Post
  /** Short date shown in the row, e.g. 03-22. */
  date: string
  /** Full date for `<time datetime>`. */
  datetime: string
}>()

const themeConfig = useThemeConfig()
const { $tO } = useValaxyI18n()

const title = computed(() => $tO(props.post.title) || props.post.path)
const excerptMode = computed(() => themeConfig.value.posts?.excerpt ?? 'reveal')
const excerpt = computed(() => excerptMode.value !== 'never' ? props.post.excerpt : undefined)

const words = computed(() => parseWordCount(props.post.wordCount))
const dots = computed(() => {
  const n = signalDensity(words.value)
  const W = 50
  return Array.from({ length: n }, (_, i) => 3 + (n > 1 ? i * W / (n - 1) : W / 2))
})
</script>

<template>
  <li class="mei-signal" :class="`is-${excerptMode}`">
    <RouterLink class="mei-signal-link mei-focus" :to="post.path || ''">
      <time class="mei-mono mei-signal-date" :datetime="datetime">{{ date }}</time>
      <span class="mei-signal-title">{{ title }}</span>
      <span v-if="dots.length" class="mei-signal-density">
        <svg viewBox="0 0 56 6" width="56" height="6" aria-hidden="true">
          <circle v-for="(x, i) in dots" :key="i" :cx="x" cy="3" r="1.25" />
        </svg>
        <span class="sr-only">{{ $t('mei.words', { n: post.wordCount }) }}</span>
      </span>
    </RouterLink>
    <div v-if="excerpt" class="mei-signal-excerpt">
      <div class="mei-signal-excerpt-inner prose dark:prose-invert" v-html="excerpt" />
    </div>
  </li>
</template>

<style scoped>
.mei-signal {
  --mei-signal-date: 4.5rem;
}

.mei-signal-link {
  display: grid;
  grid-template-columns: var(--mei-signal-date) 1fr auto;
  align-items: baseline;
  column-gap: 1rem;
  padding: 0.45rem 0;
  color: var(--mei-fg);
  text-decoration: none;
}

.mei-signal-date {
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
  color: var(--mei-fg-2);
  transition: color 0.2s;
}

.mei-signal-title {
  font-size: 1.0625rem;
  line-height: 1.5;
  transition: text-shadow 0.25s;
}

.mei-signal-density {
  align-self: center;
  color: var(--mei-fg-2);
  transition: color 0.2s;
}

.mei-signal-density svg {
  display: block;
  fill: currentColor;
}

/* Hover / focus: the title splits into its channels, date and dots take the zone colour. */
.mei-signal-link:hover .mei-signal-title,
.mei-signal-link:focus-visible .mei-signal-title {
  text-shadow:
    -1px 0 var(--mei-ch1),
    1px 0 var(--mei-ch3);
}

.mei-signal-link:hover :is(.mei-signal-date, .mei-signal-density),
.mei-signal-link:focus-visible :is(.mei-signal-date, .mei-signal-density) {
  color: var(--mei-zone, var(--mei-fg));
}

.mei-signal-excerpt {
  display: grid;
  grid-template-rows: 1fr;
  padding-left: calc(var(--mei-signal-date) + 1rem);
}

.mei-signal-excerpt-inner {
  overflow: hidden;
  max-width: 40rem;
  font-size: 0.875rem;
  color: var(--mei-fg-2);
}

.mei-signal-excerpt-inner > :deep(:first-child) {
  margin-top: 0;
}

.mei-signal-excerpt-inner > :deep(:last-child) {
  margin-bottom: 0.75rem;
}

/* Reveal: collapsed at rest (and unfocusable), opened on hover or focus. */
.is-reveal .mei-signal-excerpt {
  grid-template-rows: 0fr;
  visibility: hidden;
  transition:
    grid-template-rows 0.3s cubic-bezier(0.2, 0.7, 0.2, 1),
    visibility 0s 0.3s;
}

@media (hover: hover) {
  .is-reveal:hover .mei-signal-excerpt {
    grid-template-rows: 1fr;
    visibility: visible;
    transition-delay: 0.15s, 0s;
  }
}

.is-reveal:has(:focus-visible) .mei-signal-excerpt {
  grid-template-rows: 1fr;
  visibility: visible;
  transition-delay: 0s;
}

@media (max-width: 639.98px) {
  .mei-signal {
    --mei-signal-date: 2.75rem;
  }

  .mei-signal-link {
    column-gap: 0.75rem;
  }

  .mei-signal-density svg {
    width: 36px;
    height: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-signal-title,
  .is-reveal .mei-signal-excerpt {
    transition: none;
  }
}
</style>
