<script setup lang="ts">
/**
 * Absorption spectrum of the blog: time runs along a continuous spectrum, oldest
 * to newest, and every post is a dark (Fraunhofer) line in it, so busy periods
 * show as dense bands. Pointing at the spectrum reads out the nearest post;
 * clicking opens it. On touch, a tap reads out and the readout is the link.
 *
 * The lines repeat the list below, so they stay out of the tab order and away
 * from screen readers; the year marks under the spectrum are the accessible
 * part and jump to each year in the list.
 */
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { nearestLine, spectrumPosition } from '../composables'

export interface SpectrumLine {
  path: string
  title: string
  time: number
  /** Readout date, e.g. 2022-03-22. */
  date: string
}

const props = defineProps<{
  lines: SpectrumLine[]
  /** Years present in the list, each with an anchor `#year-YYYY`. */
  years: string[]
}>()

const router = useRouter()

const range = computed(() => {
  const times = props.lines.map(line => line.time)
  return { start: Math.min(...times), end: Math.max(...times) }
})
const at = (time: number) => spectrumPosition(time, range.value.start, range.value.end)

const positions = computed(() => props.lines.map(line => at(line.time)))

// A year mark sits on 1 January, or where the spectrum starts for the first year.
const marks = computed(() => props.years.map(year => ({
  year,
  x: at(Math.max(range.value.start, Date.UTC(Number(year), 0, 1))),
})))

const active = ref(-1)
const activeLine = computed(() => props.lines[active.value])
let pointerType = 'mouse'

const band = ref<HTMLElement>()
function pick(event: PointerEvent) {
  pointerType = event.pointerType
  const rect = band.value!.getBoundingClientRect()
  active.value = nearestLine(positions.value, (event.clientX - rect.left) / rect.width)
}

function leave(event: PointerEvent) {
  if (event.pointerType === 'mouse')
    active.value = -1
}

function open() {
  if (pointerType !== 'touch' && activeLine.value)
    router.push(activeLine.value.path)
}

const pct = (x: number) => `${(x * 100).toFixed(3)}%`
// Anchor a label at x and shift it by the same fraction of its own width, so
// labels at either end stay inside the spectrum.
const anchor = (x: number) => ({ left: pct(x), translate: `-${pct(x)} 0` })
</script>

<template>
  <div class="mei-spectrum">
    <div class="mei-spectrum-readout" aria-hidden="true">
      <RouterLink
        v-if="activeLine"
        class="mei-mono"
        :to="activeLine.path"
        tabindex="-1"
        :style="anchor(positions[active])"
      >
        <span class="mei-spectrum-readout-date">{{ activeLine.date }}</span>
        {{ activeLine.title }}
      </RouterLink>
    </div>

    <div
      ref="band"
      class="mei-spectrum-band"
      aria-hidden="true"
      @pointermove="pick"
      @pointerdown="pick"
      @pointerleave="leave"
      @click="open"
    >
      <span
        v-for="(line, i) in lines"
        :key="line.path"
        class="mei-spectrum-line"
        :class="{ 'is-active': i === active }"
        :style="{ left: pct(positions[i]) }"
      />
    </div>

    <nav class="mei-spectrum-years" :aria-label="$t('mei.years')">
      <a
        v-for="mark in marks"
        :key="mark.year"
        class="mei-mono mei-focus"
        :href="`#year-${mark.year}`"
        :aria-label="mark.year"
        :style="anchor(mark.x)"
      >
        <span class="mei-spectrum-year-full">{{ mark.year }}</span>
        <span class="mei-spectrum-year-short" aria-hidden="true">’{{ mark.year.slice(-2) }}</span>
      </a>
    </nav>
  </div>
</template>

<style scoped>
.mei-spectrum {
  position: relative;
  margin-top: 0.5rem;
  user-select: none;
}

.mei-spectrum-readout {
  position: relative;
  height: 1.75rem;
}

.mei-spectrum-readout a {
  position: absolute;
  bottom: 0.4rem;
  max-width: 100%;
  overflow: hidden;
  font-size: 0.75rem;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: var(--mei-fg);
  text-decoration: none;
}

.mei-spectrum-readout-date {
  margin-right: 0.5em;
  color: var(--mei-zone, var(--mei-fg-2));
}

/*
 * The continuum is the palette's three channels: RGB light on black in dark
 * mode, CMY ink on paper in light mode. Absorption lines take the page colour,
 * so they read as missing light (dark) or missing ink (light).
 */
.mei-spectrum-band {
  position: relative;
  height: 2.25rem;
  cursor: crosshair;
  touch-action: pan-y;
  background: linear-gradient(90deg, var(--mei-ch3), var(--mei-ch2) 50%, var(--mei-ch1));
  opacity: 0.9;
  mask-image: linear-gradient(90deg, transparent, #000 2%, #000 98%, transparent);
}

.mei-spectrum-line {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  translate: -50% 0;
  background: var(--mei-bg);
  transition:
    width 0.15s,
    box-shadow 0.15s;
}

.mei-spectrum-line.is-active {
  width: 3px;
  box-shadow: 0 0 0 1px var(--mei-fg);
}

.mei-spectrum-years {
  position: relative;
  height: 1.75rem;
  border-top: 1px solid var(--mei-line);
}

.mei-spectrum-years a {
  position: absolute;
  top: 0;
  padding-top: 0.45rem;
  font-size: 0.6875rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.08em;
  color: var(--mei-fg-2);
  text-decoration: none;
  transition: color 0.2s;
}

.mei-spectrum-years a:hover {
  color: var(--mei-fg);
}

.mei-spectrum-year-short {
  display: none;
}

@media (max-width: 639.98px) {
  .mei-spectrum-band {
    height: 1.75rem;
  }

  .mei-spectrum-year-full {
    display: none;
  }

  .mei-spectrum-year-short {
    display: inline;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-spectrum-line,
  .mei-spectrum-years a {
    transition: none;
  }
}
</style>
