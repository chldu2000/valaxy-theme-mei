<script setup lang="ts">
/**
 * The homepage triangle in miniature, kept in the corner of every zone page.
 * The current vertex is lit in its zone colour; the other two vertices lead to
 * their zones and the centre leads back home. It replaces a nav bar.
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

    <span class="mei-locator-hint mei-mono" aria-hidden="true">{{ hint.text.value }}</span>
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

/* Generous targets around each point; they overlap the edges but not each other. */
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

@media (prefers-reduced-motion: reduce) {
  .mei-locator-dot {
    transition: none;
  }
}
</style>
