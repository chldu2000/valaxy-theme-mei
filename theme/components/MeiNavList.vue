<script setup lang="ts">
/**
 * The locator's destinations as a labelled list. Each row carries the
 * triangle as an icon, lit where the row leads: one vertex for a zone, every
 * vertex and edge for the Existence page, the centre point for home. With `tree`, each zone
 * also lists its own pages (main pages, a dotted rule, extra pages) — a site map.
 */
import type { MeiKey, MeiNavTop } from '../composables'
import { computed } from 'vue'
import { markZoneEntry, useMeiNav, ZONE_KEYS } from '../composables'

const props = defineProps<{
  /** The zone being read, or null (the Existence page, other pages). */
  zone: MeiKey | null
  tree?: boolean
  /** The destination pointed at in MeiNavField; its row lights up. */
  hot?: MeiNavTop['key'] | null
}>()

const emit = defineEmits<{ pick: [], hover: [key: MeiNavTop['key'] | null] }>()

const { itemsOf, tops } = useMeiNav()

const zoneRows = computed(() => tops.value.filter(r => ZONE_KEYS.includes(r.key as MeiKey)))
const restRows = computed(() => tops.value.filter(r => !ZONE_KEYS.includes(r.key as MeiKey)))

/** A zone's own pages, without the one its row already leads to. */
function childrenOf(row: MeiNavTop) {
  if (!props.tree)
    return []
  return itemsOf(row.key as MeiKey).filter(i => i.link !== row.link)
}
const children = computed(() => Object.fromEntries(zoneRows.value.map(r => [r.key, childrenOf(r)])))

const isZone = (key: MeiNavTop['key']): key is MeiKey => ZONE_KEYS.includes(key as MeiKey)

function pick(row: { key?: MeiNavTop['key'] }) {
  if (row.key && isZone(row.key))
    markZoneEntry(row.key)
  emit('pick')
}

// The locator's triangle, 64 × 58.
const V: Record<MeiKey, { x: number, y: number }> = {
  energy: { x: 32, y: 6.7 },
  matter: { x: 7, y: 50 },
  information: { x: 57, y: 50 },
}
const C = { x: 32, y: (6.7 + 50 + 50) / 3 }
const EDGES: [MeiKey, MeiKey][] = [['matter', 'energy'], ['energy', 'information'], ['information', 'matter']]
const edgeLit = (key: MeiNavTop['key'], a: MeiKey, b: MeiKey) => key === 'now' || key === a || key === b
const dotLit = (key: MeiNavTop['key'], v: MeiKey) => key === 'now' || key === v
</script>

<template>
  <ul class="mei-nl" role="list">
    <li v-for="row in zoneRows" :key="row.key" class="mei-nl-group">
      <component
        :is="row.external ? 'a' : 'RouterLink'"
        class="mei-nl-row mei-focus"
        :class="{ 'is-here': row.key === zone, 'is-hot': row.key === hot }"
        :style="{ '--mei-nl-c': `var(--mei-${row.key})` }"
        v-bind="row.external ? { href: row.link, target: '_blank', rel: 'noopener' } : { to: row.link }"
        :aria-current="row.current ? 'page' : undefined"
        @pointerenter="emit('hover', row.key)"
        @pointerleave="emit('hover', null)"
        @focus="emit('hover', row.key)"
        @blur="emit('hover', null)"
        @click="pick(row)"
      >
        <svg class="mei-nl-glyph" viewBox="0 0 64 58" fill="none" stroke="currentColor" aria-hidden="true">
          <line
            v-for="[a, b] in EDGES" :key="a + b"
            :class="{ 'is-lit': edgeLit(row.key, a, b) }"
            :x1="V[a].x" :y1="V[a].y" :x2="V[b].x" :y2="V[b].y"
          />
          <circle
            v-for="v in ZONE_KEYS" :key="v"
            :cx="V[v].x" :cy="V[v].y" :r="dotLit(row.key, v) ? 7 : 3.5"
            :fill="dotLit(row.key, v) ? `var(--mei-${v})` : 'currentColor'"
            :fill-opacity="dotLit(row.key, v) ? 1 : 0.4"
            stroke="none"
          />
        </svg>
        <span class="mei-nl-text">{{ row.text }}</span>
      </component>
      <ul v-if="children[row.key]?.length" class="mei-nl-children mei-mono" role="list">
        <template v-for="(item, i) in children[row.key]" :key="item.link">
          <li v-if="item.kind === 'extra' && i > 0 && children[row.key][i - 1].kind === 'main'" class="mei-nl-rule" aria-hidden="true" />
          <li>
            <component
              :is="item.external ? 'a' : 'RouterLink'"
              class="mei-nl-child mei-focus"
              :class="{ 'is-here': item.current || item.within }"
              :style="{ '--mei-nl-c': `var(--mei-${row.key})` }"
              v-bind="item.external ? { href: item.link, target: '_blank', rel: 'noopener' } : { to: item.link }"
              :aria-current="item.current ? 'page' : undefined"
              @pointerenter="emit('hover', row.key)"
              @pointerleave="emit('hover', null)"
              @focus="emit('hover', row.key)"
              @blur="emit('hover', null)"
              @click="pick(row)"
            >
              {{ item.text }}
            </component>
          </li>
        </template>
      </ul>
    </li>

    <li class="mei-nl-rule mei-nl-rule-top" aria-hidden="true" />

    <li v-for="row in restRows" :key="row.key">
      <RouterLink
        class="mei-nl-row mei-focus"
        :class="{ 'is-here': row.current, 'is-hot': row.key === hot }"
        :style="{ '--mei-nl-c': 'var(--mei-fg)' }"
        :to="row.link"
        :aria-current="row.current ? 'page' : undefined"
        @pointerenter="emit('hover', row.key)"
        @pointerleave="emit('hover', null)"
        @focus="emit('hover', row.key)"
        @blur="emit('hover', null)"
        @click="pick(row)"
      >
        <svg class="mei-nl-glyph" viewBox="0 0 64 58" fill="none" stroke="currentColor" aria-hidden="true">
          <line
            v-for="[a, b] in EDGES" :key="a + b"
            :class="{ 'is-lit': edgeLit(row.key, a, b) }"
            :x1="V[a].x" :y1="V[a].y" :x2="V[b].x" :y2="V[b].y"
          />
          <template v-if="row.key === 'now'">
            <circle v-for="v in ZONE_KEYS" :key="v" :cx="V[v].x" :cy="V[v].y" r="7" :fill="`var(--mei-${v})`" stroke="none" />
          </template>
          <circle :cx="C.x" :cy="C.y" :r="row.key === 'home' ? 6 : 3.5" fill="currentColor" :fill-opacity="row.key === 'home' ? 1 : 0.4" stroke="none" />
        </svg>
        <span class="mei-nl-text">{{ row.text }}</span>
      </RouterLink>
    </li>
  </ul>
</template>

<style scoped>
.mei-nl {
  margin: 0;
  padding: 0;
  list-style: none;
}

.mei-nl ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Each row is a 44px target. */
.mei-nl-row {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  min-height: 2.75rem;
  color: var(--mei-fg-2);
  text-decoration: none;
  transition: color 0.2s;
}

.mei-nl-row:hover,
.mei-nl-row.is-hot,
.mei-nl-row:focus-visible,
.mei-nl-row.is-here {
  color: var(--mei-fg);
}

.mei-nl-glyph {
  flex: none;
  width: 1.4rem;
  overflow: visible;
}

.mei-nl-glyph line {
  stroke-width: 1;
  stroke-opacity: 0.35;
  vector-effect: non-scaling-stroke;
}

.mei-nl-glyph line.is-lit {
  stroke-opacity: 1;
}

.mei-nl-text {
  position: relative;
  font-size: 0.9375rem;
  letter-spacing: 0.08em;
  white-space: nowrap;
}

/* Where the reader is: underlined in the zone's colour, like the rail's links. */
.mei-nl-row.is-here .mei-nl-text::after,
.mei-nl-child.is-here::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0.08em;
  bottom: -0.15rem;
  height: 2px;
  background: var(--mei-nl-c);
}

.mei-nl-children {
  margin: -0.2rem 0 0.4rem calc(1.4rem + 0.85rem) !important;
}

.mei-nl-child {
  position: relative;
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  font-size: 0.75rem;
  letter-spacing: 0.12em;
  color: var(--mei-fg-2);
  text-decoration: none;
  transition: color 0.2s;
}

.mei-nl-child:hover,
.mei-nl-child:focus-visible,
.mei-nl-child.is-here {
  color: var(--mei-fg);
}

.mei-nl-child.is-here::after {
  bottom: 0.35rem;
}

.mei-nl-rule {
  width: 1.25rem;
  margin: 0.3rem 0;
  border-top: 1px dotted var(--mei-line);
}

.mei-nl-rule-top {
  width: 100%;
  margin: 0.4rem 0;
}

@media (prefers-reduced-motion: reduce) {
  .mei-nl-row,
  .mei-nl-child {
    transition: none;
  }
}
</style>
