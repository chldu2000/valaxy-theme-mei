<script setup lang="ts">
/**
 * Tags as an emission spectrum: each tag is a bright line at its own fixed
 * wavelength (see `tagWavelength`), coloured by the spectrum at that place and
 * thicker the more posts carry it. Together they read as a barcode.
 *
 * Pointing reads out the nearest tag and clicking selects it. Like the posts
 * spectrum, the lines are pointer-only; the tag list beside it is the
 * keyboard and screen-reader route.
 */
import { computed, ref, useId } from 'vue'
import { nearestLine, tagWavelength, tagWeight } from '../composables'

const props = defineProps<{
  tags: { name: string, label: string, count: number }[]
  selected?: string
}>()

const emit = defineEmits<{
  select: [name: string]
}>()

const gradient = `mei-barcode-${useId()}`
const W = 1000

const lines = computed(() => props.tags.map(tag => ({
  ...tag,
  x: tagWavelength(tag.name),
  weight: tagWeight(tag.count),
})))

const active = ref(-1)
const activeLine = computed(() => lines.value[active.value])
let pointerType = 'mouse'

const band = ref<SVGSVGElement>()
function pick(event: PointerEvent) {
  pointerType = event.pointerType
  const rect = band.value!.getBoundingClientRect()
  active.value = nearestLine(lines.value.map(line => line.x), (event.clientX - rect.left) / rect.width)
}

function leave(event: PointerEvent) {
  if (event.pointerType === 'mouse')
    active.value = -1
}

function choose() {
  if (pointerType !== 'touch' && activeLine.value)
    emit('select', activeLine.value.name)
}

const pct = (x: number) => `${(x * 100).toFixed(3)}%`
</script>

<template>
  <div class="mei-barcode" aria-hidden="true">
    <div class="mei-barcode-readout">
      <button
        v-if="activeLine"
        type="button"
        class="mei-mono"
        tabindex="-1"
        :style="{ left: pct(activeLine.x), translate: `-${pct(activeLine.x)} 0` }"
        @click="emit('select', activeLine.name)"
      >
        {{ activeLine.label }} <span class="mei-barcode-count">{{ activeLine.count }}</span>
      </button>
    </div>

    <svg
      ref="band"
      class="mei-barcode-band"
      :viewBox="`0 0 ${W} 10`"
      preserveAspectRatio="none"
      @pointermove="pick"
      @pointerdown="pick"
      @pointerleave="leave"
      @click="choose"
    >
      <defs>
        <linearGradient :id="gradient" gradientUnits="userSpaceOnUse" x1="0" y1="0" :x2="W" y2="0">
          <stop offset="0" style="stop-color: var(--mei-ch3)" />
          <stop offset="0.5" style="stop-color: var(--mei-ch2)" />
          <stop offset="1" style="stop-color: var(--mei-ch1)" />
        </linearGradient>
      </defs>
      <line
        v-for="(line, i) in lines"
        :key="line.name"
        class="mei-barcode-line"
        :class="{ 'is-active': i === active, 'is-selected': line.name === selected, 'is-dimmed': selected && line.name !== selected }"
        :x1="line.x * W"
        :x2="line.x * W"
        y1="0"
        y2="10"
        :stroke="`url(#${gradient})`"
        :stroke-width="line.weight"
        vector-effect="non-scaling-stroke"
      />
    </svg>
  </div>
</template>

<style scoped>
.mei-barcode {
  user-select: none;
}

.mei-barcode-readout {
  position: relative;
  height: 1.75rem;
}

.mei-barcode-readout button {
  position: absolute;
  bottom: 0.4rem;
  max-width: 100%;
  padding: 0;
  overflow: hidden;
  font-size: 0.75rem;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: var(--mei-fg);
  background: none;
  border: 0;
  cursor: pointer;
}

.mei-barcode-count {
  color: var(--mei-fg-2);
}

.mei-barcode-band {
  display: block;
  width: 100%;
  height: 3rem;
  cursor: crosshair;
  touch-action: pan-y;
  border-bottom: 1px solid var(--mei-line);
}

.mei-barcode-line {
  transition:
    opacity 0.2s,
    stroke-width 0.15s;
}

.mei-barcode-line.is-dimmed {
  opacity: 0.45;
}

.mei-barcode-line.is-active,
.mei-barcode-line.is-selected {
  opacity: 1;
  stroke-width: 6;
}

@media (max-width: 639.98px) {
  .mei-barcode-band {
    height: 2.25rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-barcode-line {
    transition: none;
  }
}
</style>
