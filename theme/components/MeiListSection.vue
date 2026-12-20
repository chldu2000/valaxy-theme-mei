<script setup lang="ts">
/**
 * One list section, drawn in its chosen style with its chosen encoding
 * (see composables/list.ts). The list under the drawing is the full record and
 * the accessible part; the drawing repeats it and stays out of the tab order.
 * White light at rest: only items in progress and the one pointed at split
 * into their spectrum.
 */
import type { ListItem, ListSection } from '../composables'
import { computed, ref, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import { AGE_TICKS, channelValues, hashOf, redshift, shownFields, useNowMs, WAVELENGTHS } from '../composables'

const props = defineProps<{ section: ListSection }>()

const { t } = useI18n()

const items = computed(() => props.section.items)
const now = useNowMs(() => items.value)
const values = (channel: Parameters<typeof channelValues>[1]) => computed(() => channelValues(props.section, channel, now.value))

const active = ref(-1)
const activeItem = computed<ListItem | undefined>(() => items.value[active.value])
const lit = (i: number) => items.value[i]?.now || i === active.value

const fields = computed(() => shownFields(props.section))
const progressText = (item: ListItem) => item.progress === null ? '' : `${Math.round(item.progress * 100)}%`
function fieldText(item: ListItem) {
  return fields.value
    .filter(f => item.values[f.field] !== undefined)
    .map(f => `${item.values[f.field]}${f.unit}`)
    .join(' · ')
}

const pct = (x: number) => `${(x * 100).toFixed(3)}%`
const anchor = (x: number) => ({ left: pct(x), translate: `-${pct(x)} 0` })
// A lit spine's dots, one pattern per wavelength.
const CHANNELS = WAVELENGTHS.map((w, i) => ({ color: `var(--mei-w${i + 1})`, dx: w.k * 0.45 }))

// ── spectrum ───────────────────────────────────────────────────────────
const position = values('position')
const lineWidth = values('width')
const depth = values('depth')
const positions = computed(() => position.value.map(v => 0.03 + 0.94 * (v ?? 0.5)))
const ticks = computed(() => {
  const encoding = props.section.encode.position
  if (!encoding || encoding.field === 'age')
    return AGE_TICKS.map(tick => ({ label: t(`mei.${tick.label}`), x: redshift(tick.days) }))
  // Another field: its two ends, in its own units.
  const nums = items.value.map(i => i.values[encoding.field]).filter(v => v !== undefined)
  const [lo, hi] = encoding.domain ?? [Math.min(...nums), Math.max(...nums)]
  const unit = encoding.unit ?? ''
  return [{ label: `${lo}${unit}`, x: 0.03 }, { label: `${hi}${unit}`, x: 0.97 }]
})

const band = ref<HTMLElement>()
function pick(event: PointerEvent) {
  const rect = band.value!.getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width
  let best = -1
  let dist = Infinity
  positions.value.forEach((p, i) => {
    if (Math.abs(p - x) < dist) {
      dist = Math.abs(p - x)
      best = i
    }
  })
  active.value = best
}

// ── shelf ──────────────────────────────────────────────────────────────
const SPINE_H = 150
const uid = useId()
const spineWidth = values('width')
const density = values('density')
const fill = values('fill')
const spines = computed(() => items.value.map((_, i) => {
  const w = Math.round(7 + 19 * Math.sqrt(spineWidth.value[i] ?? 0.25))
  // Dense (pitch 2.6) at 1, nearly empty (pitch 11) at 0.
  const pitch = 2.6 + 8.4 * (1 - (density.value[i] ?? 1))
  const filled = fill.value[i] ?? 1
  return { w, pitch, filledY: SPINE_H * (1 - filled), id: `${uid}-s${i}` }
}))

// ── wave ───────────────────────────────────────────────────────────────
const WAVE_W = 200
const WAVE_H = 40
const amplitude = values('amplitude')
const frequency = values('frequency')
const waves = computed(() => items.value.map((item, i) => {
  const h = hashOf(item.title + item.by)
  // Cycles from the data when encoded, otherwise a stable shape from the hash.
  const f = frequency.value[i]
  const cycles = f === null ? 3 + (h % 5) : 2 + Math.round(f * 8)
  const lambda = WAVE_W / cycles
  const phase = ((h >>> 8) % 628) / 100
  const a = Math.max(0.03, amplitude.value[i] ?? 1) * (WAVE_H / 2 - 3)
  let d = ''
  for (let x = 0; x <= WAVE_W + lambda; x += 2) {
    const y = WAVE_H / 2 - a * Math.sin((2 * Math.PI * x) / lambda + phase)
    d += `${x === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(2)}`
  }
  return { d, lambda, a }
}))
</script>

<template>
  <section class="mei-list-section" :class="`is-${section.style}`">
    <h2 v-if="section.title" class="mei-list-heading mei-mono">
      {{ section.title }}
    </h2>

    <!-- spectrum -->
    <div v-if="section.style === 'spectrum'">
      <div class="mei-list-readout" aria-hidden="true">
        <span v-if="activeItem" class="mei-mono" :style="anchor(positions[active])">
          <span class="mei-list-readout-date">{{ activeItem.now ? progressText(activeItem) || '·' : activeItem.date }}</span>
          {{ activeItem.title }}
        </span>
      </div>
      <div ref="band" class="mei-list-band" aria-hidden="true" @pointermove="pick" @pointerdown="pick" @pointerleave="active = -1">
        <span
          v-for="(_, i) in items"
          :key="i"
          class="mei-list-line"
          :class="{ 'is-lit': lit(i), 'is-partial': (depth[i] ?? 1) < 1 }"
          :style="{
            left: pct(positions[i]),
            width: `${1.5 + 3 * Math.sqrt(lineWidth[i] ?? 0.1)}px`,
            height: pct(depth[i] ?? 1),
            opacity: section.encode.position?.field === 'age' ? 1 - 0.6 * (position[i] ?? 0) : 1,
          }"
        />
      </div>
      <div class="mei-list-ticks" aria-hidden="true">
        <span v-for="tick in ticks" :key="tick.label" class="mei-mono" :style="anchor(tick.x)">{{ tick.label }}</span>
      </div>
    </div>

    <!-- shelf -->
    <div v-else-if="section.style === 'shelf'">
      <div class="mei-list-readout" aria-hidden="true">
        <span v-if="activeItem" class="mei-mono mei-list-readout-left">
          <span class="mei-list-readout-date">{{ activeItem.now ? progressText(activeItem) || '·' : activeItem.date }}</span>
          {{ activeItem.title }}<template v-if="activeItem.by"> · {{ activeItem.by }}</template>
        </span>
      </div>
      <div class="mei-list-shelf" aria-hidden="true" @pointerleave="active = -1">
        <svg
          v-for="(spine, i) in spines"
          :key="i"
          class="mei-list-spine"
          :class="{ 'is-lit': lit(i) }"
          :width="spine.w"
          :height="SPINE_H"
          :viewBox="`0 0 ${spine.w} ${SPINE_H}`"
          @pointerenter="active = i"
        >
          <defs>
            <pattern
              v-for="(ch, c) in CHANNELS"
              :id="`${spine.id}-${c}`"
              :key="c"
              :width="spine.pitch"
              :height="spine.pitch"
              patternUnits="userSpaceOnUse"
              :x="(spine.w % spine.pitch) / 2"
            >
              <circle :cx="spine.pitch / 2" :cy="spine.pitch / 2" r="0.85" :style="{ fill: lit(i) ? ch.color : 'var(--mei-fg)' }" />
            </pattern>
          </defs>
          <rect class="mei-list-spine-edge" x="0.5" y="0.5" :width="spine.w - 1" :height="SPINE_H - 1" />
          <template v-if="lit(i)">
            <rect
              v-for="(ch, c) in CHANNELS"
              :key="c"
              class="mei-list-blend"
              :x="ch.dx"
              :y="spine.filledY"
              :width="spine.w"
              :height="SPINE_H - spine.filledY"
              :fill="`url(#${spine.id}-${c})`"
            />
          </template>
          <rect v-else :y="spine.filledY" :width="spine.w" :height="SPINE_H - spine.filledY" :fill="`url(#${spine.id}-1)`" />
        </svg>
      </div>
    </div>

    <!-- list (wave rows carry their own drawing) -->
    <ol class="mei-list-list" :class="{ 'is-wave': section.style === 'wave' }" role="list">
      <li
        v-for="(item, i) in items"
        :key="i"
        class="mei-list-row"
        :class="{ 'is-active': i === active, 'is-now': item.now }"
        @pointerenter="active = i"
        @pointerleave="active = -1"
        @focusin="active = i"
        @focusout="active = -1"
      >
        <svg v-if="section.style === 'wave'" class="mei-list-wave" :viewBox="`0 0 ${WAVE_W} ${WAVE_H}`" :width="WAVE_W" :height="WAVE_H" aria-hidden="true">
          <line class="mei-list-envelope" x1="0" :x2="WAVE_W" :y1="WAVE_H / 2 - waves[i].a" :y2="WAVE_H / 2 - waves[i].a" />
          <line class="mei-list-envelope" x1="0" :x2="WAVE_W" :y1="WAVE_H / 2 + waves[i].a" :y2="WAVE_H / 2 + waves[i].a" />
          <g :class="{ 'mei-list-drive': item.now }" :style="{ '--mei-list-lambda': `${-waves[i].lambda}px` }">
            <MeiSpectral v-if="lit(i)" :spread="1.2">
              <path :d="waves[i].d" stroke="currentColor" />
            </MeiSpectral>
            <path v-else :d="waves[i].d" style="stroke: var(--mei-fg)" />
          </g>
        </svg>
        <span class="mei-list-date mei-mono">{{ item.now ? `${t('mei.in_progress')}${item.progress !== null ? ` ${progressText(item)}` : ''}` : item.date }}</span>
        <span class="mei-list-main">
          <a v-if="item.link" class="mei-list-title mei-focus" :href="item.link" target="_blank" rel="noopener">{{ item.title }}</a>
          <span v-else class="mei-list-title">{{ item.title }}</span>
          <span v-if="item.by" class="mei-list-by"> · {{ item.by }}</span>
          <span v-if="fieldText(item)" class="mei-list-values mei-mono">{{ fieldText(item) }}</span>
          <span v-if="item.note" class="mei-list-note">{{ item.note }}</span>
        </span>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.mei-list-section {
  margin: 2rem 0 3rem;
}

.mei-list-heading {
  margin: 0 0 0.5rem;
  font-size: 0.75rem;
  font-weight: 400;
  letter-spacing: 0.16em;
  color: var(--mei-fg-2);
}

.mei-list-readout {
  position: relative;
  height: 1.75rem;
  user-select: none;
}

.mei-list-readout > span {
  position: absolute;
  bottom: 0.4rem;
  max-width: 100%;
  overflow: hidden;
  font-size: 0.75rem;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.mei-list-readout-left {
  left: 0;
}

.mei-list-readout-date {
  margin-right: 0.5em;
  color: var(--mei-zone, var(--mei-fg-2));
}

/*
 * Blue on the left, red on the right in both modes. Dark mode adds light
 * (B, G, R and their sums); light mode prints ink, so blue is cyan + magenta
 * and red is magenta + yellow.
 */
.mei-list-band {
  --mei-list-blue: var(--mei-ch3);
  --mei-list-cyan: color-mix(in oklab, var(--mei-ch3), var(--mei-ch2));
  --mei-list-green: var(--mei-ch2);
  --mei-list-yellow: color-mix(in oklab, var(--mei-ch2), var(--mei-ch1));
  --mei-list-red: var(--mei-ch1);

  position: relative;
  height: 2.5rem;
  cursor: crosshair;
  touch-action: pan-y;
  background: linear-gradient(
    90deg,
    var(--mei-list-blue),
    var(--mei-list-cyan) 25%,
    var(--mei-list-green) 50%,
    var(--mei-list-yellow) 75%,
    var(--mei-list-red)
  );
  opacity: 0.9;
  mask-image: linear-gradient(90deg, transparent, #000 2%, #000 96%, transparent);
}

html:not(.dark) .mei-list-band {
  --mei-list-blue: color-mix(in oklab, var(--mei-ch1), var(--mei-ch2));
  --mei-list-cyan: var(--mei-ch1);
  --mei-list-green: color-mix(in oklab, var(--mei-ch1), var(--mei-ch3));
  --mei-list-yellow: var(--mei-ch3);
  --mei-list-red: color-mix(in oklab, var(--mei-ch2), var(--mei-ch3));
}

.mei-list-line {
  position: absolute;
  top: 0;
  translate: -50% 0;
  background: var(--mei-bg);
  transition: box-shadow 0.15s;
}

.mei-list-line.is-lit {
  opacity: 1 !important;
  box-shadow:
    -1.5px 0 0 0 var(--mei-w1),
    -0.9px 0 0 0 var(--mei-w3),
    0.9px 0 0 0 var(--mei-w5),
    1.5px 0 0 0 var(--mei-w7),
    0 0 0 1px var(--mei-fg);
}

.mei-list-ticks {
  position: relative;
  height: 1.75rem;
  border-top: 1px solid var(--mei-line);
}

.mei-list-ticks span {
  position: absolute;
  top: 0;
  padding-top: 0.45rem;
  font-size: 0.6875rem;
  letter-spacing: 0.08em;
  white-space: nowrap;
  color: var(--mei-fg-2);
}

.mei-list-shelf {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  overflow-x: auto;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--mei-line);
}

.mei-list-spine {
  flex: none;
  overflow: visible;
}

.mei-list-spine-edge {
  fill: none;
  stroke: var(--mei-line);
  stroke-width: 1;
}

.mei-list-spine.is-lit .mei-list-spine-edge {
  stroke: var(--mei-fg);
}

.mei-list-blend {
  opacity: var(--mei-w-alpha);
  mix-blend-mode: var(--mei-blend);
}

.mei-list-list {
  margin: 1.5rem 0 0;
  padding: 0;
  list-style: none;
}

.mei-list-row {
  display: grid;
  grid-template-columns: 6.5rem minmax(0, 1fr);
  gap: 0.75rem;
  align-items: baseline;
  padding: 0.45rem 0;
  border-bottom: 1px dotted var(--mei-line);
}

.mei-list-list.is-wave .mei-list-row {
  grid-template-columns: 200px 6.5rem minmax(0, 1fr);
  align-items: center;
  gap: 1rem;
}

.mei-list-date {
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  color: var(--mei-fg-2);
}

.mei-list-row.is-now .mei-list-date {
  color: var(--mei-zone, var(--mei-fg));
}

.mei-list-title {
  color: var(--mei-fg);
  text-decoration: none;
  transition: text-shadow 0.7s var(--mei-spring);
}

.mei-list-row.is-active .mei-list-title,
.mei-list-row.is-now .mei-list-title {
  text-shadow: var(--mei-text-split);
}

.mei-list-by {
  color: var(--mei-fg-2);
}

.mei-list-values {
  margin-left: 0.6rem;
  font-size: 0.75rem;
  color: var(--mei-fg-2);
  white-space: nowrap;
}

.mei-list-note {
  display: block;
  margin-top: 0.15rem;
  font-size: 0.875rem;
  color: var(--mei-fg-2);
}

.mei-list-wave {
  overflow: hidden;
}

.mei-list-wave path {
  fill: none;
  stroke-width: 1.25;
}

.mei-list-envelope {
  stroke: var(--mei-line);
  stroke-width: 1;
  stroke-dasharray: 1 3;
}

.mei-list-drive {
  animation: mei-list-drive 2.4s linear infinite;
}

@keyframes mei-list-drive {
  to {
    transform: translateX(var(--mei-list-lambda));
  }
}

@media (max-width: 639.98px) {
  .mei-list-row,
  .mei-list-list.is-wave .mei-list-row {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.1rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-list-drive {
    animation: none;
  }

  .mei-list-line,
  .mei-list-title {
    transition: none;
  }
}
</style>
