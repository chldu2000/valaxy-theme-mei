<script setup lang="ts">
/**
 * Existence (`layout: now`): the centroid of the triangle. Gathers what is
 * in progress at each vertex: active projects and list items marked `now`
 * on Matter pages (M); résumé levels without an end and `now` items on
 * Energy pages (E); `now` items on Information pages and the latest post (I).
 *
 * Drawn as the field itself: each item sits on its vertex's median, nearer
 * the vertex the longer it has been going on (the lists' log scale); fresh
 * things hug the centre. Everything here is happening, so the centroid and
 * the items split into their spectrum. Below 900px the labels no longer fit:
 * the triangle keeps its points and three rows (E, M, I) carry the names.
 */
import type { MeiKey } from '../composables'
import { usePostList, useValaxyI18n } from 'valaxy'
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { FIELD_CENTROID, FIELD_HEIGHT, FIELD_VERTICES, FIELD_WIDTH, formatMonth, listItems, normalizeLevels, normalizePath, redshift, useProjects, useThemeConfig, VISIBLE_DAYS } from '../composables'

interface NowItem {
  meta: string
  title: string
  note: string
  href: string
  /** When it started, ms; NaN when unknown. */
  since: number
}

const router = useRouter()
const themeConfig = useThemeConfig()
const projects = useProjects()
const posts = usePostList()
const { $tO } = useValaxyI18n()
const { t } = useI18n()

const KEYS: MeiKey[] = ['energy', 'matter', 'information']
const LETTERS = { matter: 'M', energy: 'E', information: 'I' } as const

const nowMs = ref(0)
onMounted(() => {
  nowMs.value = Date.now()
})

const rows = computed<Record<MeiKey, NowItem[]>>(() => {
  const energyLink = themeConfig.value.field?.energy?.link ?? '/about'
  const routes = router.getRoutes().filter(route => !route.aliasOf && route.meta?.frontmatter)
  const energyPage = routes.find(route => normalizePath(route.path) === normalizePath(energyLink))
  const levels = normalizeLevels((energyPage?.meta.frontmatter as { resume?: { levels?: unknown } } | undefined)?.resume?.levels)

  const lists = routes
    .filter(route => route.meta.layout === 'list')
    .map((route) => {
      const fm = route.meta.frontmatter as { title?: unknown, zone?: unknown, list?: unknown }
      const zone = (['matter', 'energy', 'information'] as const).find(k => k === fm.zone) ?? 'information'
      return {
        zone,
        items: listItems(fm.list)
          .filter(item => item.now)
          .map(item => ({
            meta: $tO(fm.title as string) || route.path,
            title: item.title,
            note: [item.by, item.progress === null ? '' : `${Math.round(item.progress * 100)}%`].filter(Boolean).join(' · '),
            href: route.path,
            since: item.time,
          })),
      }
    })
  const listIn = (zone: MeiKey) => lists.filter(page => page.zone === zone).flatMap(page => page.items)

  const latest = posts.value[0]
  return {
    matter: [
      ...projects.value
        .filter(project => project.status === 'active')
        .map(project => ({ meta: project.symbol, title: project.title, note: '', href: project.href, since: project.year ? Date.UTC(Number(project.year), 0, 1) : Number.NaN })),
      ...listIn('matter'),
    ],
    energy: [
      ...levels
        .filter(level => level.web && !level.end)
        .map(level => ({
          meta: level.start ? `${formatMonth(level.start)} –` : '',
          title: level.title,
          note: level.role,
          href: level.id ? `${energyLink}#level-${level.id}` : energyLink,
          since: level.start ? Date.UTC(level.start.year, (level.start.month || 6) - 1, 15) : Number.NaN,
        })),
      ...listIn('energy'),
    ],
    information: [
      ...listIn('information'),
      ...(latest
        ? [{ meta: t('mei.latest'), title: $tO(latest.title) || latest.path || '', note: '', href: latest.path || '', since: latest.date ? new Date(latest.date).getTime() : Number.NaN }]
        : []),
    ],
  }
})

// ── positions on the medians ──────────────────────────────────────────
const W = FIELD_WIDTH
const H = FIELD_HEIGHT
const G = FIELD_CENTROID
const placed = computed(() => KEYS.flatMap((key) => {
  const v = FIELD_VERTICES[key]
  const list = rows.value[key]
  const ts: number[] = []
  return list.map((item, k) => {
    // Distance from the centroid grows with how long it has been going on
    // (the same log scale as the 清单 redshift); unknown → halfway.
    const days = nowMs.value && !Number.isNaN(item.since) ? Math.max(0, (nowMs.value - item.since) / 86_400_000) : Number.NaN
    let t = Number.isNaN(days) ? 0.45 + 0.1 * k : 0.14 + 0.66 * (redshift(Math.min(days, VISIBLE_DAYS)) - 0.03) / 0.94
    // Keep labels apart along the median.
    while (ts.some(other => Math.abs(other - t) < 0.17))
      t += 0.17
    t = Math.min(t, 0.92)
    ts.push(t)
    return { key, item, x: G.x + (v.x - G.x) * t, y: G.y + (v.y - G.y) * t }
  })
}))
const pctX = (x: number) => `${(x / W) * 100}%`
const pctY = (y: number) => `${(y / H) * 100}%`
const fieldLink = (key: MeiKey) => themeConfig.value.field?.[key]?.link ?? '/'
const trianglePath = `M${FIELD_VERTICES.matter.x} ${FIELD_VERTICES.matter.y} L${FIELD_VERTICES.energy.x} ${FIELD_VERTICES.energy.y} L${FIELD_VERTICES.information.x} ${FIELD_VERTICES.information.y} Z`

const hovered = ref<string | null>(null)
</script>

<template>
  <section class="mei-ex">
    <div class="mei-ex-field" @pointerleave="hovered = null">
      <svg :viewBox="`0 0 ${W} ${H}`" class="mei-ex-field-svg" aria-hidden="true">
        <path :d="trianglePath" class="mei-ex-edge" />
        <line
          v-for="key in KEYS"
          :key="key"
          class="mei-ex-median"
          :x1="FIELD_VERTICES[key].x"
          :y1="FIELD_VERTICES[key].y"
          :x2="G.x"
          :y2="G.y"
        />
        <line
          v-for="p in placed"
          :key="`l-${p.item.href}-${p.item.title}`"
          class="mei-ex-pull"
          :class="{ 'is-hovered': hovered === p.item.title }"
          :style="{ stroke: `var(--mei-${p.key})` }"
          :x1="p.x"
          :y1="p.y"
          :x2="G.x"
          :y2="G.y"
        />
        <MeiSpectral v-for="p in placed" :key="`d-${p.item.href}-${p.item.title}`" :spread="1.2">
          <circle :cx="p.x" :cy="p.y" r="5" fill="currentColor" />
        </MeiSpectral>
        <circle v-for="key in KEYS" :key="key" class="mei-ex-vertex" :cx="FIELD_VERTICES[key].x" :cy="FIELD_VERTICES[key].y" r="9" :style="{ stroke: `var(--mei-${key})` }" />
        <MeiSpectral :spread="1.8">
          <circle :cx="G.x" :cy="G.y" r="11" fill="currentColor" />
        </MeiSpectral>
      </svg>

      <RouterLink
        v-for="key in KEYS"
        :key="key"
        class="mei-ex-letter mei-mono mei-focus"
        :class="`is-${key}`"
        :to="fieldLink(key)"
        :style="{ left: pctX(FIELD_VERTICES[key].x), top: pctY(FIELD_VERTICES[key].y) }"
        :aria-label="t(`mei.${key}`)"
      >
        {{ LETTERS[key] }}
      </RouterLink>

      <RouterLink
        v-for="p in placed"
        :key="`t-${p.item.href}-${p.item.title}`"
        class="mei-ex-label mei-focus"
        :class="`is-${p.key}`"
        :to="p.item.href"
        :style="{ left: pctX(p.x), top: pctY(p.y) }"
        @pointerenter="hovered = p.item.title"
        @focus="hovered = p.item.title"
        @blur="hovered = null"
      >
        <span v-if="p.item.meta" class="mei-ex-meta mei-mono">{{ p.item.meta }}</span>
        <span class="mei-ex-title">{{ p.item.title }}</span>
        <span v-if="p.item.note" class="mei-ex-note">{{ p.item.note }}</span>
      </RouterLink>
    </div>

    <!-- Narrow screens: the names, one row per vertex. -->
    <div class="mei-ex-rows-wrap">
      <ul class="mei-ex-rows" role="list">
        <li v-for="key in KEYS" :key="key" class="mei-ex-row" :class="`is-${key}`">
          <RouterLink class="mei-ex-row-letter mei-mono mei-focus" :to="fieldLink(key)" :aria-label="t(`mei.${key}`)">
            {{ LETTERS[key] }}
          </RouterLink>
          <ul v-if="rows[key].length" class="mei-ex-items" role="list">
            <li v-for="(item, i) in rows[key]" :key="i">
              <RouterLink class="mei-ex-item mei-focus" :to="item.href">
                <span v-if="item.meta" class="mei-ex-meta mei-mono">{{ item.meta }}</span>
                <span class="mei-ex-title">{{ item.title }}</span>
                <span v-if="item.note" class="mei-ex-note"> · {{ item.note }}</span>
              </RouterLink>
            </li>
          </ul>
          <span v-else class="mei-ex-empty mei-mono">—</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.mei-ex {
  margin: 1.5rem 0 2.5rem;
}

/* ── rows ── */
.mei-ex-rows-wrap {
  display: flex;
  gap: 1.25rem;
  align-items: flex-start;
}

.mei-ex-rows,
.mei-ex-items {
  margin: 0;
  padding: 0;
  list-style: none;
}

.mei-ex-rows {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
  flex: 1;
}

.mei-ex-row {
  display: grid;
  grid-template-columns: 1.5rem minmax(0, 1fr);
  align-items: baseline;
  padding-bottom: 1rem;
  border-bottom: 1px dotted var(--mei-line);
}

.mei-ex-row.is-matter {
  --v: var(--mei-matter);
}

.mei-ex-row.is-energy {
  --v: var(--mei-energy);
}

.mei-ex-row.is-information {
  --v: var(--mei-information);
}

.mei-ex-row-letter {
  font-size: 0.8125rem;
  color: var(--v);
  text-decoration: none;
}

.mei-ex-items {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.mei-ex-item {
  color: var(--mei-fg);
  text-decoration: none;
}

/* Everything here is happening, but quieter than pointing at it. */
.mei-ex-item .mei-ex-title {
  text-shadow:
    -0.5px 0 var(--mei-w1),
    0.5px 0 var(--mei-w7);
}

.mei-ex-item:hover .mei-ex-title,
.mei-ex-item:focus-visible .mei-ex-title {
  text-shadow: var(--mei-text-split);
}

.mei-ex-meta {
  margin-right: 0.75rem;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  color: var(--mei-fg-2);
}

.mei-ex-note,
.mei-ex-empty {
  color: var(--mei-fg-2);
}

/* ── field ── */
.mei-ex-field {
  position: relative;
  aspect-ratio: 1000 / 770;
  margin-bottom: 2rem;
}

.mei-ex-field-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.mei-ex-edge {
  fill: none;
  stroke: var(--mei-line);
  stroke-width: 1.5;
}

.mei-ex-median {
  stroke: var(--mei-line);
  stroke-width: 1;
  stroke-dasharray: 2 6;
}

.mei-ex-pull {
  stroke-width: 1.5;
  opacity: 0.5;
  transition: opacity 0.2s;
}

.mei-ex-pull.is-hovered {
  opacity: 1;
}

.mei-ex-vertex {
  fill: var(--mei-bg);
  stroke-width: 2;
}

.mei-ex-letter {
  position: absolute;
  translate: -50% -50%;
  padding: 0.6rem;
  font-size: 0.8125rem;
  color: var(--mei-fg);
  text-decoration: none;
}

.mei-ex-letter.is-energy {
  translate: -50% -160%;
}

.mei-ex-letter.is-matter {
  translate: -160% 10%;
}

.mei-ex-letter.is-information {
  translate: 60% 10%;
}

.mei-ex-label {
  position: absolute;
  max-width: 15rem;
  translate: 0.9rem -50%;
  display: flex;
  flex-direction: column;
  font-size: 0.875rem;
  line-height: 1.35;
  color: var(--mei-fg);
  text-decoration: none;
}

/* M sits on the left: its labels hang to the left of their dots. */
.mei-ex-label.is-matter {
  translate: calc(-100% - 0.9rem) -50%;
  align-items: flex-end;
  text-align: right;
}

.mei-ex-label .mei-ex-meta {
  margin: 0;
  font-size: 0.6875rem;
}

.mei-ex-label .mei-ex-note {
  font-size: 0.75rem;
}

.mei-ex-label:hover .mei-ex-title,
.mei-ex-label:focus-visible .mei-ex-title {
  text-shadow: var(--mei-text-split);
}

.mei-ex-rows-wrap {
  display: none;
}

@media (max-width: 899.98px) {
  .mei-ex-label {
    display: none;
  }

  .mei-ex-rows-wrap {
    display: flex;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-ex-pull {
    transition: none;
  }
}
</style>
