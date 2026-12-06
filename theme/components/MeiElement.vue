<script setup lang="ts">
/**
 * One project as an element tile: number, dot-matrix symbol, name, year and
 * mass, over a texture for its state of matter. Pointing at it (or focusing
 * it) splits the symbol into its channels and scrambles the name into the
 * project's one-line description. Touch screens show the description below
 * the name instead. Screen readers get the full text, never the noise.
 */
import type { Project } from '../composables'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { formatMass, formatNumber, useScrambleText } from '../composables'

const props = defineProps<{ project: Project }>()

const name = useScrambleText(props.project.title)
const mass = computed(() => formatMass(props.project.mass))

function reveal(open: boolean) {
  if (!props.project.description || !window.matchMedia('(hover: hover)').matches)
    return
  const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  name.to(open ? props.project.description : props.project.title, { instant, duration: open ? 560 : 360 })
}
</script>

<template>
  <li class="mei-element" :class="`is-${project.state}`">
    <component
      :is="project.external ? 'a' : RouterLink"
      class="mei-element-link mei-focus"
      v-bind="project.external ? { href: project.href, target: '_blank', rel: 'noopener' } : { to: project.href }"
      @pointerenter="reveal(true)"
      @pointerleave="reveal(false)"
      @focus="reveal(true)"
      @blur="reveal(false)"
    >
      <MeiStateTexture class="mei-element-texture" :state="project.state" />

      <span class="mei-element-top mei-mono" aria-hidden="true">
        <span>{{ formatNumber(project.n) }}</span>
        <span v-if="project.external">↗</span>
      </span>

      <MeiElementSymbol class="mei-element-symbol" :symbol="project.symbol" />

      <span class="mei-element-name" aria-hidden="true">{{ name.text.value }}</span>
      <span v-if="project.description" class="mei-element-desc" aria-hidden="true">{{ project.description }}</span>

      <span class="mei-element-bottom mei-mono" aria-hidden="true">
        <span>{{ project.year }}</span>
        <span>{{ mass }}</span>
      </span>

      <span class="sr-only">
        {{ project.title }}<template v-if="project.description">. {{ project.description }}</template>.
        {{ $t(`mei.status_${project.status}`) }}<template v-if="project.year">, {{ project.year }}</template><template v-if="project.external">. {{ $t('mei.external') }}</template>
      </span>
    </component>
  </li>
</template>

<style scoped>
.mei-element-link {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  height: 100%;
  min-height: 12.5rem;
  padding: 0.75rem 0.85rem;
  border: 1px solid var(--mei-line);
  color: var(--mei-fg);
  text-decoration: none;
  overflow: hidden;
  transition: border-color 0.25s;
}

.mei-element-texture {
  color: var(--mei-fg);
  opacity: 0.13;
  transition:
    color 0.25s,
    opacity 0.25s;
}

.mei-element-top,
.mei-element-bottom {
  position: relative;
  display: flex;
  justify-content: space-between;
  font-size: 0.6875rem;
  font-variant-numeric: tabular-nums;
  color: var(--mei-fg-2);
  transition: color 0.25s;
}

.mei-element-bottom {
  margin-top: auto;
}

.mei-element-symbol {
  position: relative;
  height: 2.75rem;
  font-size: 2.75rem;
  margin-top: 0.25rem;
}

/* Name and description share a fixed box, so scrambling never moves the tile. */
.mei-element-name {
  position: relative;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
  min-height: calc(3 * 1.35em);
  font-size: 0.9375rem;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.mei-element-desc {
  display: none;
}

.mei-element-link:hover,
.mei-element-link:focus-visible {
  border-color: var(--mei-zone, var(--mei-fg));
}

.mei-element-link:hover .mei-element-texture,
.mei-element-link:focus-visible .mei-element-texture {
  color: var(--mei-zone, var(--mei-fg));
  opacity: 0.32;
}

.mei-element-link:hover :is(.mei-element-top, .mei-element-bottom),
.mei-element-link:focus-visible :is(.mei-element-top, .mei-element-bottom) {
  color: var(--mei-zone, var(--mei-fg));
}

.mei-element-link:hover :deep(.mei-spectral),
.mei-element-link:focus-visible :deep(.mei-spectral) {
  --mei-boost: 2.6;
}

/* No hover on touch screens: the description sits under the name. */
@media (hover: none) {
  .mei-element-name {
    min-height: 0;
    -webkit-line-clamp: 2;
  }

  .mei-element-desc {
    position: relative;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    overflow: hidden;
    font-size: 0.8125rem;
    line-height: 1.4;
    color: var(--mei-fg-2);
  }
}

@media (max-width: 639.98px) {
  .mei-element-link {
    min-height: 11rem;
    padding: 0.65rem 0.7rem;
  }

  .mei-element-symbol {
    height: 2.25rem;
    font-size: 2.25rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-element-link,
  .mei-element-texture,
  .mei-element-top,
  .mei-element-bottom {
    transition: none;
  }
}
</style>
