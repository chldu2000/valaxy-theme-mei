<script setup lang="ts">
/**
 * The homepage triangle in miniature, kept in the corner of every zone page.
 * The current vertex is lit in its zone colour; the other two vertices lead to
 * their zones and the centre leads back home. It replaces a nav bar.
 *
 * Pointer targets cover the whole triangle (and a margin around it): lines from
 * the centre to the edge midpoints split it into three regions, one per vertex.
 * On touch screens the triangle is larger and names the current zone.
 *
 * It opens up into MeiLocatorPanel, the triangle drawn large with every
 * destination named:
 * - mouse: resting on the triangle opens it and leaving closes it; a quick
 *   click still goes straight to the vertex under the pointer;
 * - touch: a tap opens it, the next tap picks a destination;
 * - keyboard: the triangle is one button (aria-expanded); Enter or Space opens
 *   the panel on its first link, Tab and the arrow keys move through it, and
 *   Escape closes it and returns to the button.
 * Clicking outside, tabbing out and navigating close it too.
 */
import type { MeiKey } from '../composables'
import type { LocatorDestination } from './MeiLocatorPanel.vue'
import { onClickOutside, useEventListener } from '@vueuse/core'
import { computed, nextTick, ref, useId, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { FIELD_TARGETS, FIELD_WORDS, isExternalLink, markZoneEntry, useThemeConfig, ZONE_KEYS } from '../composables'

const props = defineProps<{
  zone: MeiKey
  /** The page is the zone's landing page. */
  root?: boolean
}>()

const { t } = useI18n()
const route = useRoute()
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
    hint: `${FIELD_WORDS[key][0]} · ${entry.text || FIELD_TARGETS[key]}`,
  }
}))

const here = computed(() => entries.value.find(e => e.key === props.zone)!)
const hovered = ref<MeiKey | 'home' | null>(null)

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

function go(e: MouseEvent, entry: { key: MeiKey | 'home', link: string, external: boolean }) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || entry.external)
    return
  e.preventDefault()
  hide()
  if (entry.key !== 'home')
    markZoneEntry(entry.key)
  router.push(entry.link)
}

// ---- Opening up ----

/** Width of the panel's triangle and its padding, in px (MeiLocatorPanel). */
const PANEL_TRIANGLE = 168
const PANEL_PAD = 20
const HOVER_OPEN = 260
const HOVER_CLOSE = 320

const panelId = `mei-locator-${useId()}`
const rootEl = useTemplateRef<HTMLElement>('rootEl')
const frameEl = useTemplateRef<HTMLElement>('frameEl')
const toggleEl = useTemplateRef<HTMLButtonElement>('toggleEl')

// Mouse hover intent.
let enterTimer: ReturnType<typeof setTimeout> | undefined
let leaveTimer: ReturnType<typeof setTimeout> | undefined

const open = ref(false)
const byKeyboard = ref(false)
const from = ref(0.33)
const offset = ref({ x: -PANEL_PAD, y: -PANEL_PAD })

const destinations = computed<LocatorDestination[]>(() => [
  ...entries.value.map(({ key, link, href, external, target }) => ({ key, link, href, external, target })),
  { key: 'home', link: '/', href: router.resolve('/').href, external: false, target: t('mei.home') },
])

function panelLinks() {
  return [...rootEl.value?.querySelectorAll<HTMLElement>('.mei-locator-panel-link') ?? []]
}

function show(keyboard = false) {
  const frame = frameEl.value?.getBoundingClientRect()
  if (frame) {
    from.value = frame.width / PANEL_TRIANGLE
    // Over the small triangle, but kept on screen near the window's edge.
    offset.value = { x: Math.max(-PANEL_PAD, 6 - frame.left), y: Math.max(-PANEL_PAD, 6 - frame.top) }
  }
  byKeyboard.value = keyboard
  open.value = true
  if (keyboard)
    nextTick(() => panelLinks()[0]?.focus())
}

function hide(returnFocus = false) {
  clearTimeout(enterTimer)
  clearTimeout(leaveTimer)
  if (!open.value)
    return
  open.value = false
  if (returnFocus)
    toggleEl.value?.focus()
}

// Mouse: rest to open, leave to close.

function onPointerEnter(e: PointerEvent) {
  if (e.pointerType !== 'mouse')
    return
  clearTimeout(leaveTimer)
  if (!open.value)
    enterTimer = setTimeout(show, HOVER_OPEN)
}

function onPointerLeave(e: PointerEvent) {
  if (e.pointerType !== 'mouse')
    return
  clearTimeout(enterTimer)
  if (open.value && !byKeyboard.value)
    leaveTimer = setTimeout(hide, HOVER_CLOSE)
}

// Touch and pen: the first tap on the small triangle opens instead of leaving.
let pointerType = 'mouse'

function onPointerDown(e: PointerEvent) {
  pointerType = e.pointerType
}

function onClickCapture(e: MouseEvent) {
  if (open.value || pointerType === 'mouse' || !frameEl.value?.contains(e.target as Node))
    return
  e.preventDefault()
  e.stopPropagation()
  show()
}

// Keyboard.
function onToggle() {
  if (open.value)
    hide()
  else
    show(true)
}

function onKeydown(e: KeyboardEvent) {
  if (!open.value)
    return
  if (e.key === 'Escape') {
    e.preventDefault()
    hide(rootEl.value?.contains(document.activeElement) ?? false)
    return
  }
  const links = panelLinks()
  const i = links.indexOf(document.activeElement as HTMLElement)
  if (i < 0)
    return
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
  const to = e.key === 'Home' ? 0 : e.key === 'End' ? links.length - 1 : step ? (i + step + links.length) % links.length : -1
  if (to < 0)
    return
  e.preventDefault()
  links[to].focus()
}

function onFocusOut(e: FocusEvent) {
  const next = e.relatedTarget as Node | null
  if (open.value && next && !rootEl.value?.contains(next))
    hide()
}

onClickOutside(rootEl, () => hide())
useEventListener('keydown', (e: KeyboardEvent) => {
  // Escape works wherever focus is while the panel is open by hover or tap.
  if (e.key === 'Escape' && open.value && !rootEl.value?.contains(document.activeElement))
    hide()
})
watch(() => route.fullPath, () => hide())
</script>

<template>
  <nav
    ref="rootEl"
    class="mei-locator"
    :class="{ 'is-open': open }"
    :aria-label="t('mei.locator')"
    @pointerenter="onPointerEnter"
    @pointerleave="onPointerLeave"
    @pointerdown.capture="onPointerDown"
    @click.capture="onClickCapture"
    @keydown="onKeydown"
    @focusout="onFocusOut"
  >
    <div ref="frameEl" class="mei-locator-frame">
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

      <!-- Pointer-only regions and points; keyboard and screen readers use the button and the panel. -->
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
        class="mei-locator-hit"
        :style="at(V[entry.key])"
        :href="entry.href"
        :target="entry.external ? '_blank' : undefined"
        :rel="entry.external ? 'noopener' : undefined"
        tabindex="-1"
        aria-hidden="true"
        @mouseenter="hovered = entry.key"
        @mouseleave="hovered = null"
        @click="go($event, entry)"
      />

      <RouterLink
        class="mei-locator-hit mei-locator-home"
        :style="at(C)"
        to="/"
        tabindex="-1"
        aria-hidden="true"
        @mouseenter="hovered = 'home'"
        @mouseleave="hovered = null"
      />

      <!-- The keyboard's way in; the pointer passes through it to the regions. -->
      <button
        ref="toggleEl"
        type="button"
        class="mei-locator-toggle mei-focus"
        :aria-label="t('mei.locator')"
        :aria-expanded="open"
        :aria-controls="panelId"
        @click="onToggle"
      />

      <Transition name="mei-locator-panel">
        <MeiLocatorPanel
          v-if="open"
          :id="panelId"
          :zone="zone"
          :root="root"
          :entries="destinations"
          :from="from"
          :offset="offset"
          @go="go"
        />
      </Transition>
    </div>

    <span class="mei-locator-hint mei-mono" aria-hidden="true">
      <span class="mei-locator-here" :style="{ color: `var(--mei-${zone})` }">{{ here.hint }}</span>
    </span>
  </nav>
</template>

<style scoped>
.mei-locator {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

/* Open, the panel lies over whatever follows the triangle. */
.mei-locator.is-open {
  z-index: 50;
}

.mei-locator-toggle {
  position: absolute;
  inset: -6px;
  border-radius: 4px;
  pointer-events: none;
}

.mei-locator-frame {
  position: relative;
  width: var(--mei-locator-w);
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

/* Touch: a bigger triangle (every region over 44px; see --mei-locator-w) that names where you are. */
@media (pointer: coarse) {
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
