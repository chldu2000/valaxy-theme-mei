<script setup lang="ts">
/**
 * "The same thing from the other vertices": a small triangle with the current
 * vertex lit, and under it what the other two vertices hold for the same
 * project key (a project, résumé levels, posts). Vertices with nothing stay
 * dark; with nothing anywhere, nothing is drawn. Pointing at a row lights its
 * vertex.
 */
import type { MeiKey } from '../composables'
import { computed } from 'vue'
import { useAspects } from '../composables'

const props = defineProps<{
  /** The vertex this page belongs to. */
  zone: MeiKey
  /** Project slugs the page is about. */
  keys: string[]
}>()

const aspects = useAspects(() => props.keys)

const MAX_POSTS = 3

interface Item {
  /** Small monospace lead: a symbol or a period. */
  meta: string
  title: string
  /** Quiet trailing text, e.g. the role. */
  note: string
  href: string
}

const items = computed<Record<MeiKey, Item[]>>(() => ({
  matter: aspects.value.matter.map(p => ({ meta: p.symbol, title: p.title, note: '', href: p.href })),
  energy: aspects.value.energy.map(l => ({ meta: l.period, title: l.title, note: l.role, href: l.href })),
  information: aspects.value.information.slice(0, MAX_POSTS).map(p => ({ meta: '', title: p.title, note: '', href: p.href })),
}))

const rows = computed(() => (['matter', 'energy', 'information'] as const)
  .filter(key => key !== props.zone && items.value[key].length)
  .map(key => ({ key, items: items.value[key] })))

const present = computed(() => new Set<MeiKey>([props.zone, ...rows.value.map(row => row.key)]))
const letters = { matter: 'M', energy: 'E', information: 'I' } as const
</script>

<template>
  <section v-if="rows.length" class="mei-aspects" :aria-label="$t('mei.aspects')">
    <svg class="mei-aspects-mark" viewBox="0 0 40 36" width="40" height="36" aria-hidden="true">
      <path d="M4 32 L20 4 L36 32 Z" fill="none" stroke="var(--mei-line)" stroke-width="1" />
      <circle class="v-matter" :class="{ 'is-on': present.has('matter'), 'is-here': zone === 'matter' }" cx="4" cy="32" r="3.5" />
      <circle class="v-energy" :class="{ 'is-on': present.has('energy'), 'is-here': zone === 'energy' }" cx="20" cy="4" r="3.5" />
      <circle class="v-information" :class="{ 'is-on': present.has('information'), 'is-here': zone === 'information' }" cx="36" cy="32" r="3.5" />
    </svg>

    <ul class="mei-aspects-list" role="list">
      <li v-for="row in rows" :key="row.key" class="mei-aspect" :class="`is-${row.key}`">
        <span class="mei-mono mei-aspect-letter" aria-hidden="true">{{ letters[row.key] }}</span>
        <ul class="mei-aspect-items" role="list">
          <li v-for="(item, i) in row.items" :key="i">
            <RouterLink class="mei-aspect-link mei-focus" :to="item.href">
              <span v-if="item.meta" class="mei-mono mei-aspect-meta">{{ item.meta }}</span>{{ item.title }}<span v-if="item.note" class="mei-aspect-note"> · {{ item.note }}</span>
            </RouterLink>
          </li>
        </ul>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.mei-aspects {
  display: flex;
  gap: 1.25rem;
  align-items: flex-start;
  margin-top: 3rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--mei-line);
}

.mei-aspects-mark {
  flex: none;
  margin-top: 0.15rem;
}

.mei-aspects-mark circle {
  fill: var(--mei-bg);
  stroke: var(--mei-line);
  transition:
    fill 0.2s,
    stroke 0.2s;
}

.v-matter {
  --v: var(--mei-matter);
}

.v-energy {
  --v: var(--mei-energy);
}

.v-information {
  --v: var(--mei-information);
}

.mei-aspects-mark circle.is-on {
  stroke: var(--v);
}

.mei-aspects-mark circle.is-here {
  fill: var(--v);
}

/* Pointing at a row lights its vertex. */
.mei-aspects:has(.mei-aspect.is-matter:hover, .mei-aspect.is-matter:focus-within) .v-matter,
.mei-aspects:has(.mei-aspect.is-energy:hover, .mei-aspect.is-energy:focus-within) .v-energy,
.mei-aspects:has(.mei-aspect.is-information:hover, .mei-aspect.is-information:focus-within) .v-information {
  fill: var(--v);
}

.mei-aspects-list,
.mei-aspect-items {
  margin: 0;
  padding: 0;
  list-style: none;
}

.mei-aspects-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  min-width: 0;
}

.mei-aspect {
  display: grid;
  grid-template-columns: 1.25rem minmax(0, 1fr);
  align-items: baseline;
}

.mei-aspect.is-matter {
  --v: var(--mei-matter);
}

.mei-aspect.is-energy {
  --v: var(--mei-energy);
}

.mei-aspect.is-information {
  --v: var(--mei-information);
}

.mei-aspect-letter {
  font-size: 0.75rem;
  color: var(--v);
}

.mei-aspect-items {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.mei-aspect-link {
  color: var(--mei-fg);
  font-size: 0.9375rem;
  text-decoration: none;
  transition: text-shadow 0.25s;
}

.mei-aspect-link:hover,
.mei-aspect-link:focus-visible {
  text-shadow:
    -1px 0 var(--mei-ch1),
    1px 0 var(--mei-ch3);
}

.mei-aspect-meta {
  margin-right: 0.75rem;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  color: var(--mei-fg-2);
}

.mei-aspect-note {
  color: var(--mei-fg-2);
}

/* Narrow: the lead (symbol or period) gets its own line, so titles do not wrap around it. */
@media (max-width: 639.98px) {
  .mei-aspect-meta {
    display: block;
    margin: 0 0 0.1rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-aspects-mark circle,
  .mei-aspect-link {
    transition: none;
  }
}
</style>
