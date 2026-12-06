<script setup lang="ts">
/**
 * A project's state of matter as a texture, painted in `currentColor`:
 * solid = dense dot lattice, liquid = drifting waves, gas = sparse scattered
 * dots, plasma = flickering dots. Decorative; fills its container.
 */
import type { ProjectState } from '../composables'

defineProps<{ state: ProjectState }>()
</script>

<template>
  <span class="mei-state-texture" :class="`is-${state}`" aria-hidden="true" />
</template>

<style scoped>
.mei-state-texture {
  position: absolute;
  inset: 0;
  display: block;
  pointer-events: none;
}

.mei-state-texture::before,
.mei-state-texture::after {
  content: '';
  position: absolute;
  inset: 0;
}

/* Solid: a dense, regular lattice. */
.is-solid::before {
  background-image: radial-gradient(circle, currentColor 0.9px, transparent 1.3px);
  background-size: 5px 5px;
}

/* Liquid: waves drifting sideways. */
.is-liquid::before {
  background-color: currentColor;
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='8' viewBox='0 0 24 8'%3E%3Cpath d='M0 4 Q6 0.5 12 4 T24 4' fill='none' stroke='black' stroke-width='0.9'/%3E%3C/svg%3E");
  mask-size: 24px 8px;
  animation: mei-liquid 9s linear infinite;
}

@keyframes mei-liquid {
  to {
    mask-position: 24px 0;
  }
}

/* Gas: a few dots, scattered by two lattices that never line up. */
.is-gas::before {
  background-image:
    radial-gradient(circle, currentColor 0.9px, transparent 1.3px),
    radial-gradient(circle, currentColor 0.7px, transparent 1.1px);
  background-size:
    23px 19px,
    17px 29px;
  background-position:
    3px 5px,
    11px 13px;
}

/* Plasma: two offset lattices flickering out of step. */
.is-plasma::before,
.is-plasma::after {
  background-image: radial-gradient(circle, currentColor 1px, transparent 1.4px);
  background-size: 9px 9px;
  animation: mei-plasma 1.7s steps(1, end) infinite;
}

.is-plasma::after {
  background-position: 4.5px 4.5px;
  animation-duration: 2.3s;
  animation-delay: -0.6s;
}

@keyframes mei-plasma {
  0%,
  100% {
    opacity: 1;
  }

  20% {
    opacity: 0.25;
  }

  35% {
    opacity: 0.8;
  }

  60% {
    opacity: 0.1;
  }

  75% {
    opacity: 0.6;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-state-texture::before,
  .mei-state-texture::after {
    animation: none;
  }
}
</style>
