<script setup lang="ts">
/**
 * Friends page: other sites as sources, one row each, numbered like the
 * signals on /posts. `links` in the page's frontmatter is an array of
 * `{ url, name?, blog?, desc?, avatar? }` or the URL of a JSON file holding
 * one; `random: true` shuffles them in the browser, after hydration.
 */
import type { LinkEntry } from '../composables'
import { useFrontmatter } from 'valaxy'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { normalizeLinks, shuffled } from '../composables'

const frontmatter = useFrontmatter<{ links?: unknown, random?: boolean }>()

const remote = ref<unknown>(null)
const loaded = ref(false)
const shuffle = ref(false)

const entries = computed<LinkEntry[]>(() => {
  const raw = typeof frontmatter.value.links === 'string' ? remote.value : frontmatter.value.links
  const list = normalizeLinks(raw)
  // Pages are prerendered in file order: shuffle only once mounted, so the first client render matches the HTML.
  return shuffle.value && frontmatter.value.random ? shuffled(list) : list
})

let controller: AbortController | undefined

async function load() {
  controller?.abort()
  const source = frontmatter.value.links
  loaded.value = typeof source !== 'string'
  if (typeof source !== 'string')
    return
  controller = new AbortController()
  try {
    const response = await fetch(source, { signal: controller.signal })
    remote.value = response.ok ? await response.json() : null
  }
  catch (error) {
    if ((error as Error).name === 'AbortError')
      return
    remote.value = null
  }
  loaded.value = true
}

onMounted(() => {
  shuffle.value = true
  load()
})
watch(() => frontmatter.value.links, () => shuffle.value && load())
onBeforeUnmount(() => controller?.abort())

/** Avatars that fail to load (or are blocked as mixed content) leave the row without one. */
const broken = ref(new Set<string>())
function hide(url: string) {
  broken.value = new Set(broken.value).add(url)
}

const pad = (n: number) => String(n).padStart(2, '0')
</script>

<template>
  <div class="mei-links pb-16">
    <ol v-if="entries.length" class="mei-links-list" role="list">
      <li v-for="(link, i) in entries" :key="link.url" class="mei-link">
        <a class="mei-link-a mei-focus" :href="link.url" target="_blank" rel="noopener">
          <span class="mei-mono mei-link-n" aria-hidden="true">{{ pad(i + 1) }}</span>
          <span class="mei-link-avatar" aria-hidden="true">
            <img
              v-if="link.avatar && !broken.has(link.avatar)"
              :src="link.avatar"
              alt=""
              width="40"
              height="40"
              loading="lazy"
              decoding="async"
              referrerpolicy="no-referrer"
              @error="hide(link.avatar)"
            >
          </span>
          <span class="mei-link-text">
            <span class="mei-link-title">{{ link.title }}</span>
            <span v-if="link.name || link.desc" class="mei-link-desc">
              <span v-if="link.name" class="mei-mono">{{ link.name }}</span>
              <span v-if="link.desc">{{ link.desc }}</span>
            </span>
          </span>
          <span class="mei-mono mei-link-host" aria-hidden="true">{{ link.host }} ↗</span>
          <span class="sr-only">{{ link.host }}. {{ $t('mei.external') }}</span>
        </a>
      </li>
    </ol>
    <p v-else-if="loaded" class="mei-mono mei-links-empty">
      {{ $t('mei.no_links') }}
    </p>
  </div>
</template>

<style scoped>
.mei-links-list {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.mei-link-a {
  display: grid;
  grid-template-columns: 2.5rem 2.5rem 1fr auto;
  align-items: center;
  column-gap: 1rem;
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--mei-line);
  color: var(--mei-fg);
  text-decoration: none;
}

.mei-link-n,
.mei-link-host {
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
  color: var(--mei-fg-2);
  transition: color 0.2s;
}

/* The avatar sits in a hairline frame and develops from grey to colour, like a signal resolving. */
.mei-link-avatar {
  display: block;
  width: 2.5rem;
  height: 2.5rem;
  border: 1px solid var(--mei-line);
  overflow: hidden;
}

.mei-link-avatar img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: grayscale(1) contrast(1.05);
  transition: filter 0.3s;
}

.mei-link-text {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}

.mei-link-title {
  font-size: 1.0625rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
  transition: text-shadow 0.25s;
}

.mei-link-desc {
  display: flex;
  flex-wrap: wrap;
  gap: 0 0.75rem;
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--mei-fg-2);
}

/* Hover / focus: the title splits into its channels, number and host take the zone colour. */
.mei-link-a:hover .mei-link-title,
.mei-link-a:focus-visible .mei-link-title {
  text-shadow:
    -1px 0 var(--mei-ch1),
    1px 0 var(--mei-ch3);
}

.mei-link-a:hover :is(.mei-link-n, .mei-link-host),
.mei-link-a:focus-visible :is(.mei-link-n, .mei-link-host) {
  color: var(--mei-zone, var(--mei-fg));
}

.mei-link-a:hover img,
.mei-link-a:focus-visible img {
  filter: none;
}

.mei-links-empty {
  padding: 4rem 0;
  font-size: 0.875rem;
  text-align: center;
  color: var(--mei-fg-2);
}

@media (max-width: 639.98px) {
  .mei-link-a {
    grid-template-columns: 1.75rem 2rem 1fr;
    column-gap: 0.75rem;
  }

  .mei-link-avatar {
    width: 2rem;
    height: 2rem;
  }

  .mei-link-host {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-link-title,
  .mei-link-avatar img,
  .mei-link-n,
  .mei-link-host {
    transition: none;
  }
}
</style>
