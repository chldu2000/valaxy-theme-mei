<script setup lang="ts">
/**
 * The homepage triangle in miniature, kept in the corner of every zone page.
 * The current vertex is lit in its zone colour; the other two vertices lead to
 * their zones and the centre leads back home. It replaces a nav bar.
 *
 * Pointer targets cover the whole triangle (and a margin around it): lines from
 * the centre to the edge midpoints split it into three regions, one per vertex.
 * The links on the vertices and centre stay the keyboard and screen-reader
 * targets. On touch screens the triangle is larger and names the current zone.
 */
import type { MeiKey } from '../composables'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { FIELD_TARGETS, FIELD_WORDS, isExternalLink, markZoneEntry, useScrambleText, useThemeConfig, ZONE_KEYS } from '../composables'

const props = defineProps<{
  zone: MeiKey
  /** The page is the zone's landing page. */
  root?: boolean
}>()

const { t } = useI18n()
const router = useRouter()
const themeConfig = useThemeConfig()

// Equilateral triangle, side 50, in a 64 × 58 box: E apex, M bottom-left, I bottom-right.
const W = 64
const H = 58
const V: Record<MeiKey, { x: number, y: number }> = {
  energy: { x: 32, y: 6.7 },
  matter: { x: 7, y: 50 },
  information: { x: 57, y: 50 },
}
const C = { x: 32, y: (6.7 + 50 + 50) / 3 }
const EDGES: [MeiKey, MeiKey][] = [['matter', 'energy'], ['energy', 'information'], ['information', 'matter']]

const at = (p: { x: number, y: number }) => ({ left: `${p.x / W * 100}%`, top: `${p.y / H * 100}%` })

// Pointer regions: vertex, the two neighbouring edge midpoints and the centre,
// with the outer corners pushed out so the margin round the triangle counts too.
const GROW = 1.65
const PAD = 12
const out = (p: { x: number, y: number }) => ({ x: C.x + (p.x - C.x) * GROW, y: C.y + (p.y - C.y) * GROW })
const mid = (a: MeiKey, b: MeiKey) => out({ x: (V[a].x + V[b].x) / 2, y: (V[a].y + V[b].y) / 2 })
const regions = Object.fromEntries(ZONE_KEYS.map((key) => {
  const [a, b] = ZONE_KEYS.filter(k => k !== key)
  const pts = [out(V[key]), mid(key, a), C, mid(key, b)]
  return [key, pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')]
})) as Record<MeiKey, string>
const hitBox = {
  left: `${-PAD / W * 100}%`,
  top: `${-PAD / H * 100}%`,
  width: `${(W + 2 * PAD) / W * 100}%`,
  height: `${(H + 2 * PAD) / H * 100}%`,
}

const entries = computed(() => ZONE_KEYS.map((key) => {
  const entry = themeConfig.value.field?.[key] ?? { link: '/' }
  const external = isExternalLink(entry.link)
  const target = entry.text || t(`mei.${key}_page`)
  return {
    key,
    link: entry.link,
    href: external ? entry.link : router.resolve(entry.link).href,
    external,
    target,
    label: `${FIELD_WORDS[key]} · ${t(`mei.${key}`)} — ${target}`,
    hint: `${FIELD_WORDS[key][0]} · ${entry.text || FIELD_TARGETS[key]}`,
  }
}))

const here = computed(() => entries.value.find(e => e.key === props.zone)!)
const hovered = ref<MeiKey | 'home' | null>(null)
const hint = useScrambleText('')

watch(hovered, (key) => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const text = key === 'home' ? 'Home' : key ? entries.value.find(e => e.key === key)!.hint : ''
  hint.to(text, { duration: key ? 380 : 220, instant: reduced })
})

function lit(key: MeiKey) {
  return key === props.zone || key === hovered.value
}

/** A region is not a link, so modified clicks open the destination by hand. */
function goFromRegion(e: MouseEvent, entry: (typeof entries.value)[number]) {
  if (entry.external || e.metaKey || e.ctrlKey || e.shiftKey) {
    window.open(entry.href, '_blank', 'noopener')
    return
  }
  go(e, entry)
}

function go(e: MouseEvent, entry: (typeof entries.value)[number]) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || entry.external)
    return
  e.preventDefault()
  markZoneEntry(entry.key)
  router.push(entry.link)
}
</script>

<template>
  <nav class="mei-locator" :aria-label="t('mei.locator')">
    <div class="mei-locator-frame">
      <svg class="absolute inset-0 h-full w-full overflow-visible" :viewBox="`0 0 ${W} ${H}`" fill="none" stroke="currentColor" aria-hidden="true">
        <MeiSpectral :spread="0.7">
          <line
            v-for="[a, b] in EDGES" :key="a + b"
            class="mei-locator-edge" :class="{ 'is-lit': a === zone || b === zone }"
            :x1="V[a].x" :y1="V[a].y" :x2="V[b].x" :y2="V[b].y"
          />
        </MeiSpectral>

        <g v-for="key in ZONE_KEYS" :key="key" :style="{ color: lit(key) ? `var(--mei-${key})` : 'var(--mei-fg)' }">
          <circle
            class="mei-locator-dot" :class="{ 'is-current': key === zone, 'is-hover': key === hovered }"
            :cx="V[key].x" :cy="V[key].y" r="4.2" fill="currentColor" stroke="none"
          />
          <circle v-if="key === zone" :cx="V[key].x" :cy="V[key].y" r="8" stroke-opacity="0.6" />
        </g>

        <circle class="mei-locator-dot" :class="{ 'is-hover': hovered === 'home' }" :cx="C.x" :cy="C.y" r="2.6" fill="currentColor" stroke="none" />
      </svg>

      <!-- Pointer-only regions; keyboard users reach the same links below. -->
      <svg class="mei-locator-regions" :style="hitBox" :viewBox="`${-PAD} ${-PAD} ${W + 2 * PAD} ${H + 2 * PAD}`" aria-hidden="true">
        <polygon
          v-for="entry in entries" :key="entry.key"
          :points="regions[entry.key]"
          @mouseenter="hovered = entry.key"
          @mouseleave="hovered = null"
          @click="goFromRegion($event, entry)"
        />
      </svg>

      <a
        v-for="entry in entries" :key="entry.key"
        class="mei-locator-hit mei-focus"
        :style="at(V[entry.key])"
        :href="entry.href"
        :target="entry.external ? '_blank' : undefined"
        :rel="entry.external ? 'noopener' : undefined"
        :aria-label="entry.label"
        :aria-current="entry.key === zone && root ? 'page' : undefined"
        @mouseenter="hovered = entry.key"
        @mouseleave="hovered = null"
        @focus="hovered = entry.key"
        @blur="hovered = null"
        @click="go($event, entry)"
      />

      <RouterLink
        class="mei-locator-hit mei-locator-home mei-focus"
        :style="at(C)"
        to="/"
        :aria-label="t('mei.home')"
        @mouseenter="hovered = 'home'"
        @mouseleave="hovered = null"
        @focus="hovered = 'home'"
        @blur="hovered = null"
      />
    </div>

    <span class="mei-locator-hint mei-mono" aria-hidden="true">
      <template v-if="hint.text.value">{{ hint.text.value }}</template>
      <span v-else class="mei-locator-here" :style="{ color: `var(--mei-${zone})` }">{{ here.hint }}</span>
    </span>
  </nav>
</template>

<style scoped>
.mei-locator {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.mei-locator-frame {
  position: relative;
  width: 3.5rem;
  aspect-ratio: 64 / 58;
  flex-shrink: 0;
}

.mei-locator-edge {
  stroke-width: 1;
  stroke-opacity: 0.45;
  vector-effect: non-scaling-stroke;
}

.mei-locator-edge.is-lit {
  stroke-opacity: 1;
}

.mei-locator-dot {
  transform-box: fill-box;
  transform-origin: center;
  scale: 0.55;
  opacity: 0.55;
  transition:
    scale 0.3s cubic-bezier(0.2, 0.7, 0.2, 1),
    opacity 0.3s;
}

.mei-locator-dot.is-current,
.mei-locator-dot.is-hover {
  scale: 1;
  opacity: 1;
}

.mei-locator-regions {
  position: absolute;
  overflow: visible;
}

.mei-locator-regions polygon {
  fill: transparent;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

/* Focusable links on the points, above the regions. */
.mei-locator-hit {
  position: absolute;
  width: 1.6rem;
  aspect-ratio: 1;
  border-radius: 50%;
  translate: -50% -50%;
}

.mei-locator-home {
  width: 1.25rem;
}

.mei-locator-hint {
  min-width: 10ch;
  font-size: 0.75rem;
  white-space: pre;
  color: var(--mei-fg-2);
}

/* With a mouse, the hint only answers hovering. */
.mei-locator-here {
  display: none;
}

/* Touch: a bigger triangle (every region over 44px) that names where you are. */
@media (pointer: coarse) {
  .mei-locator-frame {
    width: 4.75rem;
  }

  .mei-locator-hit {
    width: 2rem;
  }

  .mei-locator-home {
    width: 2rem;
  }

  .mei-locator-here {
    display: inline;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-locator-dot {
    transition: none;
  }
}
</style>
