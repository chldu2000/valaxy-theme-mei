<script setup lang="ts">
/**
 * Homepage M·E·I field.
 *
 * The triangle is the navigation: each vertex leads to a section, each edge
 * carries the relation between two vertices, and the interior is a halftone
 * field that condenses around a single point — 存在 (existence).
 *
 * - The existence point follows the pointer inside the triangle; dots gather
 *   and split into a spectrum around it, wider while the pointer moves.
 * - Hovering or focusing a vertex draws the point toward it and lights its
 *   two edges; an edge's formula appears when the pointer comes near it.
 * - Activating a vertex collapses the field into it before navigating.
 * - The centroid is a fourth target, the Existence page, when the blog has
 *   a `layout: now` page. Pointing at it pulls the point
 *   back to the centre and lights all three edges and vertices at once.
 *
 * The SVG frame and links render on the server; the canvas field is client-only.
 */
import type { MeiKey, Point } from '../composables'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useId, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import {
  clampToField,
  distanceToSegment,
  DOT_NOISE,
  edgeTextPath,
  FIELD_CENTROID,
  FIELD_EDGES,
  FIELD_HEIGHT,
  FIELD_KEYS,
  FIELD_TARGETS,
  FIELD_VERTICES,
  FIELD_WIDTH,
  FIELD_WORDS,
  fieldDots,
  isExternalLink,
  isInsideField,
  lerpPoint,
  markZoneEntry,
  motion,
  onMotion,
  useExistencePath,
  useScrambleText,
  useThemeConfig,
  WAVELENGTHS,
} from '../composables'

const { t } = useI18n()
const router = useRouter()
const themeConfig = useThemeConfig()
const uid = useId()

const W = FIELD_WIDTH
const H = FIELD_HEIGHT
const V = FIELD_VERTICES
const EDGE_REVEAL_DISTANCE = 48
const COLLAPSE_MS = 420

const entries = computed(() => FIELD_KEYS.map((key) => {
  const entry = themeConfig.value.field?.[key] ?? { link: '/' }
  const external = isExternalLink(entry.link)
  return {
    key,
    word: FIELD_WORDS[key],
    target: entry.text || FIELD_TARGETS[key],
    label: `${FIELD_WORDS[key]} · ${t(`mei.${key}`)} — ${entry.text || t(`mei.${key}_page`)}`,
    link: entry.link,
    href: external ? entry.link : router.resolve(entry.link).href,
    external,
  }
}))

// Formulas sit just outside the triangle, along each edge.
const edgePaths = FIELD_EDGES.map(edge => ({
  id: `${uid}-${edge.from}-${edge.to}`,
  d: edgeTextPath(V[edge.from], V[edge.to]),
}))

const trianglePoints = FIELD_KEYS.map(key => `${V[key].x},${V[key].y}`).join(' ')

// Each word is centred on its vertex: E above the apex, M and I below the base.
// 1cqi is 10 viewBox units, so a 2.6cqi gap clears the vertex ring (r = 17).
function anchorAt(key: MeiKey, above: boolean) {
  return {
    left: `${V[key].x / W * 100}%`,
    top: `${V[key].y / H * 100}%`,
    transform: above ? 'translate(-50%, calc(-100% - 2.6cqi))' : 'translate(-50%, 2.6cqi)',
  }
}
const labelStyle: Record<MeiKey, Record<string, string>> = {
  energy: anchorAt('energy', true),
  matter: anchorAt('matter', false),
  information: anchorAt('information', false),
}
const fieldStyle = {
  '--mei-field-ratio': `${W} / ${H}`,
  '--mei-field-aspect': `${W / H}`,
}

const active = ref<MeiKey | null>(null)

// The centroid target: the Existence page.
const nowPath = useExistencePath()
const centreOn = ref(false)
const centreStyle = {
  left: `${FIELD_CENTROID.x / W * 100}%`,
  top: `${FIELD_CENTROID.y / H * 100}%`,
}
const nearEdge = ref(-1)
let reducedMotion = false

// --- vertex words: dim at rest, flicker then scramble into the destination ---

const words = Object.fromEntries(FIELD_KEYS.map(key => [key, useScrambleText(FIELD_WORDS[key], { glyphs: DOT_NOISE })])) as Record<MeiKey, ReturnType<typeof useScrambleText>>
const wordEls: Partial<Record<MeiKey, HTMLElement>> = {}
const FLICKER_MS = 240

function flicker(el?: HTMLElement) {
  el?.animate(
    [0.4, 1, 0.12, 1, 0.3, 1].map(opacity => ({ opacity, easing: 'steps(1, end)' })),
    { duration: FLICKER_MS },
  )
}

watch(active, (key, prev) => {
  if (prev)
    words[prev].to(FIELD_WORDS[prev], { duration: 380, instant: reducedMotion })
  if (key) {
    const entry = entries.value.find(e => e.key === key)!
    if (!reducedMotion)
      flicker(wordEls[key])
    words[key].to(entry.target, { delay: reducedMotion ? 0 : FLICKER_MS * 0.6, instant: reducedMotion })
  }
})

function isEdgeLit(i: number) {
  return nearEdge.value === i
    || centreOn.value
    || (active.value !== null && (FIELD_EDGES[i].from === active.value || FIELD_EDGES[i].to === active.value))
}

// --- canvas field --------------------------------------------------------

const wrapper = shallowRef<HTMLElement>()
const canvas = shallowRef<HTMLCanvasElement>()

const dots = fieldDots()
let ctx: CanvasRenderingContext2D | null = null
let scale = 1
let dpr = 1
let raf = 0
let palette = { fg: '#000', waves: [] as { color: string, k: number }[], alpha: 1, blend: 'source-over' as GlobalCompositeOperation }

let pointer: Point | null = null
const current: Point = { ...FIELD_CENTROID }
let collapseTo: Point | null = null
let collapse = 0

function target(): Point {
  if (collapseTo)
    return collapseTo
  if (centreOn.value)
    return FIELD_CENTROID
  if (active.value)
    return lerpPoint(FIELD_CENTROID, V[active.value], 0.62)
  if (pointer)
    return clampToField(pointer)
  return FIELD_CENTROID
}

function readPalette() {
  const style = getComputedStyle(document.documentElement)
  const read = (name: string) => style.getPropertyValue(name).trim()
  palette = {
    fg: read('--mei-fg') || '#000',
    waves: WAVELENGTHS.map((w, i) => ({ color: read(`--mei-w${i + 1}`), k: w.k })),
    alpha: Number(read('--mei-w-alpha')) || 1,
    blend: (read('--mei-blend') || 'source-over') as GlobalCompositeOperation,
  }
}

function draw() {
  if (!ctx)
    return
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0)
  ctx.clearRect(0, 0, W, H)

  const radius = 170 * (1 - 0.55 * collapse)
  const gravity = 0.1 + 0.85 * collapse

  // One pass per wavelength: split radially round the point, and along the motion.
  ctx.globalCompositeOperation = palette.blend
  ctx.globalAlpha = palette.alpha
  for (const wave of palette.waves) {
    const shift = wave.k * (3.2 + 10 * collapse)
    const mx = wave.k * motion.x * 4
    const my = wave.k * motion.y * 4
    ctx.fillStyle = wave.color
    ctx.beginPath()
    for (const d of dots) {
      const dx = current.x - d.x
      const dy = current.y - d.y
      const dist = Math.hypot(dx, dy) || 1
      const k = Math.exp(-((dist / radius) ** 2))
      const pull = gravity * (collapse > 0 ? Math.max(k, collapse * 0.6) : k)
      const s = shift * k
      const x = d.x + dx * pull - (dx / dist) * s + mx
      const y = d.y + dy * pull - (dy / dist) * s + my
      const r = 0.7 + 2.8 * k
      ctx.moveTo(x + r, y)
      ctx.arc(x, y, r, 0, Math.PI * 2)
    }
    ctx.fill()
  }

  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = palette.fg
  ctx.strokeStyle = palette.fg
  ctx.beginPath()
  ctx.arc(current.x, current.y, 4.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 0.45 * (1 - collapse)
  ctx.lineWidth = 1 / scale
  ctx.beginPath()
  ctx.arc(current.x, current.y, 16, 0, Math.PI * 2)
  ctx.stroke()
  ctx.globalAlpha = 1
}

function frame() {
  raf = 0
  const to = target()
  const ease = reducedMotion ? 1 : 0.12
  current.x += (to.x - current.x) * ease
  current.y += (to.y - current.y) * ease
  if (collapseTo)
    collapse += (1 - collapse) * (reducedMotion ? 1 : 0.14)
  draw()
  if (Math.abs(to.x - current.x) > 0.2 || Math.abs(to.y - current.y) > 0.2 || (collapseTo && collapse < 0.99))
    schedule()
}

function schedule() {
  if (!raf && ctx)
    raf = requestAnimationFrame(frame)
}

function resize() {
  if (!wrapper.value || !canvas.value)
    return
  const { width } = wrapper.value.getBoundingClientRect()
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  scale = width / W
  canvas.value.width = Math.round(width * dpr)
  canvas.value.height = Math.round(width * H / W * dpr)
  draw()
}

function toField(e: PointerEvent): Point | null {
  const rect = wrapper.value?.getBoundingClientRect()
  if (!rect)
    return null
  return { x: (e.clientX - rect.left) / rect.width * W, y: (e.clientY - rect.top) / rect.height * H }
}

function onPointerMove(e: PointerEvent) {
  const p = toField(e)
  if (!p)
    return
  pointer = isInsideField(p, 0.08) ? p : null
  let edge = -1
  FIELD_EDGES.forEach((ed, i) => {
    if (distanceToSegment(p, V[ed.from], V[ed.to]) < EDGE_REVEAL_DISTANCE)
      edge = i
  })
  nearEdge.value = edge
  schedule()
}

function onPointerLeave() {
  pointer = null
  nearEdge.value = -1
  schedule()
}

function setActive(key: MeiKey | null) {
  if (collapseTo)
    return
  active.value = key
  schedule()
}

// A vertex and its word act as one target. Leaving is deferred briefly so
// moving between them does not scramble the word out and back in.
let leaveTimer: ReturnType<typeof setTimeout> | undefined

function hover(key: MeiKey) {
  clearTimeout(leaveTimer)
  setActive(key)
}

function unhover() {
  clearTimeout(leaveTimer)
  leaveTimer = setTimeout(() => setActive(null), 80)
}

/** The vertex hit area is not a link, so open new tabs / external links by hand. */
function enterFromVertex(e: MouseEvent, entry: (typeof entries.value)[number]) {
  if (entry.external || e.metaKey || e.ctrlKey || e.shiftKey) {
    window.open(entry.href, '_blank', 'noopener')
    return
  }
  enter(e, entry)
}

function enter(e: MouseEvent, entry: (typeof entries.value)[number]) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || entry.external)
    return
  e.preventDefault()
  if (collapseTo)
    return
  active.value = entry.key
  collapseTo = V[entry.key]
  markZoneEntry(entry.key)
  schedule()
  setTimeout(() => router.push(entry.link), reducedMotion || !ctx ? 0 : COLLAPSE_MS)
}

// The centroid target.
let centreTimer: ReturnType<typeof setTimeout> | undefined
function hoverCentre(on: boolean) {
  clearTimeout(centreTimer)
  if (collapseTo)
    return
  if (on)
    centreOn.value = true
  else
    centreTimer = setTimeout(() => (centreOn.value = false), 80)
  schedule()
}
function enterCentre(e: MouseEvent) {
  if (!nowPath.value || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
    return
  e.preventDefault()
  if (collapseTo)
    return
  centreOn.value = true
  collapseTo = FIELD_CENTROID
  schedule()
  setTimeout(() => router.push(nowPath.value!), reducedMotion || !ctx ? 0 : COLLAPSE_MS)
}

let resizeObserver: ResizeObserver | undefined
let themeObserver: MutationObserver | undefined
let offMotion: (() => void) | undefined

onMounted(() => {
  ctx = canvas.value?.getContext('2d', { colorSpace: 'display-p3' }) ?? null
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  readPalette()
  resize()
  resizeObserver = new ResizeObserver(resize)
  if (wrapper.value)
    resizeObserver.observe(wrapper.value)
  themeObserver = new MutationObserver(() => {
    readPalette()
    draw()
  })
  offMotion = onMotion(schedule)
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  clearTimeout(centreTimer)
  clearTimeout(leaveTimer)
  resizeObserver?.disconnect()
  themeObserver?.disconnect()
  offMotion?.()
})
</script>

<template>
  <nav
    ref="wrapper"
    class="mei-field relative mx-auto"
    :style="fieldStyle"
    :aria-label="t('mei.label')"
    @pointermove="onPointerMove"
    @pointerdown="onPointerMove"
    @pointerleave="onPointerLeave"
  >
    <!-- Masks the page backdrop so only the field's own dots show inside the triangle. -->
    <svg class="pointer-events-none absolute inset-0 h-full w-full" :viewBox="`0 0 ${W} ${H}`" aria-hidden="true">
      <polygon :points="trianglePoints" fill="var(--mei-bg)" />
    </svg>

    <canvas ref="canvas" class="absolute inset-0 h-full w-full" aria-hidden="true" />

    <svg class="pointer-events-none absolute inset-0 h-full w-full" :viewBox="`0 0 ${W} ${H}`" fill="none" stroke="currentColor" aria-hidden="true">
      <defs>
        <path v-for="p in edgePaths" :id="p.id" :key="p.id" :d="p.d" />
      </defs>

      <MeiSpectral v-for="(edge, i) in FIELD_EDGES" :key="edge.formula" :spread="isEdgeLit(i) ? 2.4 : 1.2">
        <line
          class="mei-field-edge" :class="{ 'is-lit': isEdgeLit(i) }"
          :x1="V[edge.from].x" :y1="V[edge.from].y" :x2="V[edge.to].x" :y2="V[edge.to].y"
          stroke-linecap="round"
        />
      </MeiSpectral>

      <text
        v-for="(edge, i) in FIELD_EDGES" :key="`f-${edge.formula}`"
        class="mei-mono mei-field-formula" :class="{ 'is-visible': isEdgeLit(i) }"
        fill="currentColor" stroke="none"
      >
        <textPath :href="`#${edgePaths[i].id}`" startOffset="50%" text-anchor="middle">{{ edge.formula }}</textPath>
      </text>

      <g v-for="key in FIELD_KEYS" :key="key" :style="{ color: `var(--mei-${key})` }">
        <circle :cx="V[key].x" :cy="V[key].y" r="7" fill="currentColor" stroke="none" />
        <circle class="mei-field-ring" :class="{ 'is-active': active === key || centreOn }" :cx="V[key].x" :cy="V[key].y" r="17" stroke-opacity="0.6" />
      </g>
    </svg>

    <!-- Pointer targets on the vertices; keyboard users reach the same entries through the links below. -->
    <span
      v-for="entry in entries" :key="`hit-${entry.key}`"
      class="mei-field-hit"
      :style="{ left: `${V[entry.key].x / W * 100}%`, top: `${V[entry.key].y / H * 100}%` }"
      aria-hidden="true"
      @mouseenter="hover(entry.key)"
      @mouseleave="unhover"
      @click="enterFromVertex($event, entry)"
    />

    <!-- The centroid: the Existence page. -->
    <template v-if="nowPath">
      <span
        class="mei-field-hit mei-field-hit-centre"
        :style="centreStyle"
        aria-hidden="true"
        @mouseenter="hoverCentre(true)"
        @mouseleave="hoverCentre(false)"
        @click="enterCentre"
      />
      <a
        class="mei-field-entry mei-field-centre mei-focus absolute"
        :class="{ 'is-active': centreOn }"
        :style="centreStyle"
        :href="router.resolve(nowPath).href"
        :aria-label="t('mei.existence_page')"
        @mouseenter="hoverCentre(true)"
        @mouseleave="hoverCentre(false)"
        @focus="hoverCentre(true)"
        @blur="hoverCentre(false)"
        @click="enterCentre"
      >
        <span class="mei-field-word">
          <MeiDotWord text="Existence" accent="var(--mei-fg)" :spread="centreOn ? 4 : 2" />
        </span>
      </a>
    </template>

    <a
      v-for="entry in entries" :key="entry.key"
      class="mei-field-entry mei-focus absolute"
      :class="{ 'is-active': active === entry.key }"
      :style="labelStyle[entry.key]"
      :href="entry.href"
      :target="entry.external ? '_blank' : undefined"
      :rel="entry.external ? 'noopener' : undefined"
      :aria-label="entry.label"
      @mouseenter="hover(entry.key)"
      @mouseleave="unhover"
      @focus="setActive(entry.key)"
      @blur="setActive(null)"
      @click="enter($event, entry)"
    >
      <span
        :ref="(el) => { wordEls[entry.key] = (el as HTMLElement) ?? undefined }"
        class="mei-field-word"
      >
        <MeiDotWord
          :text="words[entry.key].text.value"
          :accent="`var(--mei-${entry.key})`"
          :spread="active === entry.key ? 4 : 2"
        />
      </span>
    </a>
  </nav>
</template>

<style scoped>
.mei-field {
  width: min(100%, calc((100svh - 13rem) * var(--mei-field-aspect)));
  min-width: min(100%, 18rem);
  aspect-ratio: var(--mei-field-ratio);
  container-type: inline-size;
  touch-action: manipulation;
}

.mei-field-edge {
  stroke-width: 1.5;
  transition: stroke-width 0.3s;
  vector-effect: non-scaling-stroke;
}

.mei-field-edge.is-lit {
  stroke-width: 2.25;
}

.mei-field-formula {
  font-size: 17px;
  opacity: 0;
  transition: opacity 0.35s;
}

.mei-field-formula.is-visible {
  opacity: 1;
}

.mei-field-ring {
  transform-box: fill-box;
  transform-origin: center;
  transition: scale 0.35s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.mei-field-ring.is-active {
  scale: 1.6;
}

.mei-field-hit {
  position: absolute;
  width: max(2.75rem, 6cqi);
  aspect-ratio: 1;
  border-radius: 50%;
  translate: -50% -50%;
  cursor: pointer;
}

.mei-field-entry {
  white-space: nowrap;
  color: var(--mei-fg);
  line-height: 1;
}

.mei-field-word {
  display: flex;
  height: 3.9cqi;
  opacity: 0.4;
  transition: opacity 0.3s;
}

.mei-field-entry.is-active .mei-field-word {
  opacity: 1;
}

/* The centroid's word sits under the point and shows only when pointed at. */
.mei-field-hit-centre {
  width: max(2.25rem, 5cqi);
}

.mei-field-centre {
  transform: translate(-50%, 3.2cqi);
}

.mei-field-centre .mei-field-word {
  height: 2.6cqi;
  opacity: 0;
}

.mei-field-centre.is-active .mei-field-word,
.mei-field-centre:focus-visible .mei-field-word {
  opacity: 1;
}

/* No hover on touch screens: keep the words legible at rest. */
@media (hover: none) {
  .mei-field-word {
    opacity: 0.7;
  }

  .mei-field-centre .mei-field-word {
    opacity: 0.35;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-field-edge,
  .mei-field-formula,
  .mei-field-ring,
  .mei-field-word {
    transition: none;
  }
}
</style>
