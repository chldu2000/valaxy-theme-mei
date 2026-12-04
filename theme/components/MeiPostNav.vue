<script setup lang="ts">
/**
 * Neighbouring posts at the end of a post, laid out like the spectrum on
 * /posts: older on the left, newer on the right.
 */
import { usePrevNext, useValaxyI18n } from 'valaxy'
import { computed } from 'vue'

// Valaxy's post list runs newest first: `prev` is newer, `next` is older.
const [newer, older] = usePrevNext()
const { $tO } = useValaxyI18n()

const links = computed(() => [
  { key: 'older', post: older.value, arrow: '←' },
  { key: 'newer', post: newer.value, arrow: '→' },
])
</script>

<template>
  <nav v-if="older || newer" class="mei-post-nav" :aria-label="$t('mei.post_nav')">
    <template v-for="item in links" :key="item.key">
      <RouterLink
        v-if="item.post?.path"
        class="mei-post-nav-link mei-focus"
        :class="`is-${item.key}`"
        :to="item.post.path"
      >
        <span class="mei-mono mei-post-nav-label">
          <span v-if="item.key === 'older'" aria-hidden="true">{{ item.arrow }} </span>{{ $t(`mei.${item.key}`) }}<span v-if="item.key === 'newer'" aria-hidden="true"> {{ item.arrow }}</span>
        </span>
        <span class="mei-post-nav-title">{{ $tO(item.post.title) }}</span>
      </RouterLink>
      <span v-else aria-hidden="true" />
    </template>
  </nav>
</template>

<style scoped>
.mei-post-nav {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--mei-line);
}

.mei-post-nav-link {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  color: var(--mei-fg);
  text-decoration: none;
}

.mei-post-nav-link.is-newer {
  align-items: flex-end;
  text-align: right;
}

.mei-post-nav-label {
  font-size: 0.6875rem;
  letter-spacing: 0.2em;
  color: var(--mei-fg-2);
  transition: color 0.2s;
}

.mei-post-nav-title {
  transition: text-shadow 0.25s;
}

.mei-post-nav-link:hover .mei-post-nav-label,
.mei-post-nav-link:focus-visible .mei-post-nav-label {
  color: var(--mei-zone, var(--mei-fg));
}

.mei-post-nav-link:hover .mei-post-nav-title,
.mei-post-nav-link:focus-visible .mei-post-nav-title {
  text-shadow:
    -1px 0 var(--mei-ch1),
    1px 0 var(--mei-ch3);
}

@media (max-width: 639.98px) {
  .mei-post-nav {
    grid-template-columns: 1fr;
    gap: 1.25rem;
  }

  .mei-post-nav > span {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-post-nav-label,
  .mei-post-nav-title {
    transition: none;
  }
}
</style>
