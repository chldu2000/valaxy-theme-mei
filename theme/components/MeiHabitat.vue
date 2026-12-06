<script setup lang="ts">
/**
 * Space habitat behind a zone page, drawn like a technical engraving:
 * M · Bernal sphere, E · Stanford torus, I · O'Neill cylinder.
 *
 * The static structure (`HABITAT_ART`) is projected from 3D surfaces with
 * hidden lines and hatched shading. Only the heavy outlines go through
 * MeiSpectral; seams, hidden lines and hatching are a single ink.
 *
 * Moving parts sit on top. Two inherited CSS numbers run 0 → 1:
 * `--mei-spin` loops over time, `--mei-roll` follows page scroll
 * (`animation-timeline: scroll()`, static where unsupported). A part at angle
 * θ on a turning surface is placed at r·sin θ and fades as cos θ goes negative.
 *
 * Large and faint behind the content on wide screens; a small header
 * illustration on narrow ones.
 */
import type { MeiKey } from '../composables'
import { HABITAT_ART, radials, steps } from '../composables/habitat'

withDefaults(defineProps<{
  kind: MeiKey
  /** Unfold from the zone's corner (the page was entered through a vertex). */
  entering?: boolean
}>(), { entering: false })

const M = HABITAT_ART.matter
const E = HABITAT_ART.energy
const I = HABITAT_ART.information

const COS13 = Math.cos((13 * Math.PI) / 180)
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

// Bernal: twelve meridians round a full turn; windows on the equator;
// a turning dashed band on top of each agricultural ring.
const meridians = range(12).map(i => i / 12)
const equatorWindows = range(18).map(i => i / 18)
const farms = [1, -1].flatMap(sgn => range(5).map(i => ({
  cy: Math.round((100 - (sgn * (70 + i * 4.6) + 2.2) * COS13) * 10) / 10,
  phase: (i % 2) * 0.5 + i * 0.13,
})))

// Cylinder: pods ringing the sun end; end-cap spokes turning with the barrel.
const pods = range(12).map(i => i / 12)
const capSpokes = radials(steps(0, 300, 5), 6, 34)
</script>

<template>
  <svg
    class="mei-habitat"
    :class="[`is-${kind}`, { 'is-entering': entering }]"
    viewBox="0 0 200 200"
    fill="none"
    stroke="currentColor"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <g class="mei-habitat-spin">
      <g class="mei-habitat-roll">
        <!-- M · Bernal sphere -->
        <template v-if="kind === 'matter'">
          <path class="mei-hab-hatch" :d="M.hatch" />
          <path class="mei-hab-hidden" :d="M.hidden" />
          <path class="mei-hab-seam" :d="M.seam" />

          <g transform="translate(100 0)">
            <path
              v-for="(p, i) in meridians" :key="`m${i}`"
              class="mei-hab-meridian" d="M0 43.5A58 56.5 0 0 1 0 156.5"
              :style="{ '--phase': p }"
            />
          </g>
          <line
            v-for="(p, i) in equatorWindows" :key="`w${i}`"
            class="mei-hab-window" x1="100" y1="98" x2="100" y2="102"
            :style="{ '--phase': p }"
          />
          <ellipse
            v-for="(r, i) in farms" :key="`f${i}`"
            class="mei-hab-farm" cx="100" :cy="r.cy" rx="20" ry="4.5"
            :style="{ '--phase': r.phase }"
          />

          <MeiSpectral :spread="0.5">
            <path class="mei-hab-edge" :d="M.edge" />
            <circle class="mei-hab-edge is-heavy" cx="100" cy="100" r="58" />
          </MeiSpectral>

          <path
            v-for="(s, i) in M.ships" :key="`s${i}`"
            class="mei-hab-shuttle mei-hab-seam" :d="s.d"
            :style="{ '--from': s.from, '--delay': s.delay }"
          />
        </template>

        <!-- E · Stanford torus -->
        <template v-else-if="kind === 'energy'">
          <!-- Sunlight onto the primary mirror, down to the secondary mirror ring. -->
          <path class="mei-hab-ray" d="M-14 -8L62 39L28 99M4 -16L86 36L58 104" />

          <path class="mei-hab-hatch" :d="E.hatch" />
          <path class="mei-hab-hidden" :d="E.hidden" />
          <path class="mei-hab-seam" :d="E.seam" />

          <g transform="translate(100 34) rotate(-7) scale(1 0.16)">
            <path class="mei-hab-hatch" :d="E.mirror.glint" />
            <path class="mei-hab-seam" :d="E.mirror.seam" />
            <MeiSpectral :spread="0.5">
              <path class="mei-hab-edge" :d="E.mirror.edge" />
            </MeiSpectral>
          </g>
          <path class="mei-hab-hidden" d="M44.4 40.8L100 110M155.6 27.2L100 110" />

          <g transform="translate(100 101) scale(1 0.36)">
            <path class="mei-hab-seam" :d="E.secondary" />
          </g>

          <g transform="translate(100 114) scale(1 0.36)">
            <g class="mei-hab-wheel">
              <path class="mei-hab-seam" :d="E.spokes" />
            </g>
          </g>
          <g transform="translate(100 105.6) scale(1 0.36)">
            <circle class="mei-hab-flow" r="73" />
          </g>

          <MeiSpectral :spread="0.5">
            <path class="mei-hab-edge" :d="E.edge" />
            <rect class="mei-hab-edge" x="96" y="151" width="8" height="4" />
          </MeiSpectral>
          <path class="mei-hab-seam" :d="E.solar" />

          <path
            v-for="(s, i) in E.ships" :key="`s${i}`"
            class="mei-hab-shuttle mei-hab-seam" :d="s.d"
            :style="{ '--from': s.from, '--delay': s.delay }"
          />
        </template>

        <!-- I · O'Neill cylinder -->
        <template v-else>
          <!-- Sunlight along the axis, reflected through the windows (by day only). -->
          <g class="mei-hab-sun">
            <path class="mei-hab-ray" d="M206 50H110L96 80M206 39H84L74 74M206 150H110L96 120M206 161H84L74 126" />
          </g>

          <path class="mei-hab-hatch" :d="I.hatch" />
          <path class="mei-hab-hidden" :d="I.hidden" />

          <!-- Land and window strips rolling round the barrel. -->
          <g transform="translate(0 100)">
            <g
              v-for="(b, i) in I.bands" :key="`b${i}`"
              class="mei-hab-band" :class="{ 'is-window': b.window }"
              :style="{ '--phase': b.phase }"
            >
              <path :d="b.d" />
            </g>
          </g>
          <path class="mei-hab-seam" :d="I.seam" />

          <g transform="translate(150 100) scale(0.294 1)">
            <path class="mei-hab-seam" :d="I.cap.seam" />
            <path class="mei-hab-cap mei-hab-seam" :d="capSpokes" />
          </g>

          <!-- Hinged mirrors: open by day (light), folded against the barrel at night (dark). -->
          <g v-for="m in [{ side: 'is-top', art: I.mirrorTop }, { side: 'is-bottom', art: I.mirrorBottom }]" :key="m.side" class="mei-hab-mirror" :class="m.side">
            <path class="mei-hab-hatch" :d="m.art.fine" />
            <path class="mei-hab-seam" :d="m.art.seam" />
            <MeiSpectral :spread="0.5">
              <path class="mei-hab-edge" :d="m.art.edge" />
            </MeiSpectral>
          </g>

          <!-- Axis, docking port, agricultural pods and the power station. -->
          <path class="mei-hab-seam" d="M6 100H50M150 100H192M150 68L168 56M150 132L168 144" />
          <rect class="mei-hab-seam" x="2" y="98" width="4" height="4" />
          <ellipse class="mei-hab-seam" cx="168" cy="100" rx="5" ry="46" />
          <path
            v-for="(p, i) in pods" :key="`p${i}`"
            class="mei-hab-pod" :d="I.pod"
            :style="{ '--phase': p }"
          />
          <path class="mei-hab-seam" :d="I.station" />

          <MeiSpectral :spread="0.5">
            <path class="mei-hab-edge" :d="I.edge" />
          </MeiSpectral>

          <path
            v-for="(s, i) in I.ships" :key="`s${i}`"
            class="mei-hab-shuttle mei-hab-seam" :d="s.d"
            :style="{ '--from': s.from, '--delay': s.delay }"
          />
        </template>
      </g>
    </g>
  </svg>
</template>

<style>
@property --mei-spin {
  syntax: '<number>';
  inherits: true;
  initial-value: 0;
}

@property --mei-roll {
  syntax: '<number>';
  inherits: true;
  initial-value: 0;
}

@keyframes mei-spin {
  to {
    --mei-spin: 1;
  }
}

@keyframes mei-roll {
  to {
    --mei-roll: 1;
  }
}
</style>

<style scoped>
.mei-habitat {
  --mei-from: 0 0;

  display: block;
  pointer-events: none;
  overflow: visible;
  color: var(--mei-fg);
}

.mei-habitat * {
  vector-effect: non-scaling-stroke;
}

.mei-habitat-spin {
  animation: mei-spin 48s linear infinite;
}

.mei-habitat-roll {
  animation: mei-roll linear both;
  animation-duration: auto;
  animation-timeline: scroll(root block);
}

/* Ink weights: heavy outlines, plating seams, hidden lines, hatching. */
.mei-hab-edge {
  stroke-width: 1.3;
}

.mei-hab-edge.is-heavy {
  stroke-width: 1.9;
}

.mei-hab-seam {
  stroke-width: 0.8;
  stroke-opacity: 0.75;
}

.mei-hab-hidden {
  stroke-width: 0.7;
  stroke-dasharray: 2 3;
  stroke-opacity: 0.3;
}

.mei-hab-hatch {
  stroke-width: 0.5;
  stroke-opacity: 0.55;
}

/* Moving parts. Turn counts are whole numbers so the loop wraps seamlessly. */

/* A meridian is a half ellipse: x = r·sin θ, bright in front, faint behind. */
.mei-hab-meridian {
  --a: calc((var(--phase) + var(--mei-spin) + var(--mei-roll) * 2) * 1turn);

  scale: calc(sin(var(--a))) 1;
  stroke-width: 0.8;
  stroke-opacity: calc(0.06 + 0.64 * max(0, cos(var(--a))));
}

/* Windows ride the equator with the meridians; hidden while behind the sphere. */
.mei-hab-window {
  --a: calc((var(--phase) + var(--mei-spin) + var(--mei-roll) * 2) * 1turn);

  translate: calc(sin(var(--a)) * 58px) calc(cos(var(--a)) * 13px);
  stroke-width: 0.9;
  stroke-opacity: calc(0.9 * max(0, cos(var(--a))));
}

/* Agricultural rings turn as dashed bands, each a quarter of a dash out of step. */
.mei-hab-farm {
  stroke-width: 0.8;
  stroke-dasharray: 3 5;
  stroke-dashoffset: calc((var(--phase) + var(--mei-spin) * 16 + var(--mei-roll) * 24) * 8px);
}

.mei-hab-wheel {
  transform-box: fill-box;
  transform-origin: center;
  rotate: calc((var(--mei-spin) + var(--mei-roll) * 3) * 1turn);
}

/* Windows along the top of the torus tube. */
.mei-hab-flow {
  stroke-width: 0.9;
  stroke-dasharray: 1 3;
  stroke-dashoffset: calc((var(--mei-spin) * 80 + var(--mei-roll) * 40) * -4px);
  stroke-opacity: 0.8;
}

/*
 * Strips span 60° of the barrel. One centred at θ projects to a band at
 * y = r·cos 30°·sin θ, cos θ times its face-on height (local ±17 = r·sin 30°).
 */
.mei-hab-band {
  --a: calc((var(--phase) + var(--mei-spin) * 2 + var(--mei-roll) * 3) * 1turn);

  translate: 0 calc(sin(var(--a)) * 29.44px);
  scale: 1 calc(cos(var(--a)));
  stroke-width: 0.6;
  stroke-opacity: calc(0.05 + 0.8 * max(0, cos(var(--a))));
}

.mei-hab-band.is-window {
  stroke-width: 0.8;
}

/* Pods circle the sun end with the barrel. */
.mei-hab-pod {
  --a: calc((var(--phase) + var(--mei-spin) * 2 + var(--mei-roll) * 3) * 1turn);

  translate: calc(cos(var(--a)) * 5px) calc(sin(var(--a)) * 46px);
  stroke-width: 0.8;
  stroke-opacity: calc(0.15 + 0.75 * max(0, cos(var(--a))));
}

.mei-hab-cap {
  transform-box: fill-box;
  transform-origin: center;
  rotate: calc((var(--mei-spin) * 2 + var(--mei-roll) * 3) * 1turn);
}

/* Light travels along the rays. */
.mei-hab-ray {
  stroke-width: 0.7;
  stroke-opacity: 0.45;
  stroke-dasharray: 2 6;
  stroke-dashoffset: calc(var(--mei-spin) * -1600px);
}

.mei-hab-sun {
  transition: opacity 1.4s;
}

.mei-hab-sun:where(html.dark *) {
  opacity: 0;
}

/* A shuttle drifts in, docks, and fades; then the next one. */
.mei-hab-shuttle {
  animation: mei-hab-dock 16s cubic-bezier(0.3, 0, 0.2, 1) var(--delay, 0s) infinite;
}

@keyframes mei-hab-dock {
  0% {
    translate: var(--from);
    opacity: 0;
  }

  12% {
    opacity: 1;
  }

  60% {
    translate: 0 0;
    opacity: 1;
  }

  75%,
  100% {
    translate: 0 0;
    opacity: 0;
  }
}

/* Mirrors swing about their hinge on the barrel's sun-end rim. */
.mei-hab-mirror {
  transform-box: view-box;
  transition: rotate 1.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.mei-hab-mirror.is-top {
  transform-origin: 150px 66px;
}

.mei-hab-mirror.is-bottom {
  transform-origin: 150px 134px;
}

.mei-hab-mirror.is-top:where(html.dark *) {
  rotate: -22deg;
}

.mei-hab-mirror.is-bottom:where(html.dark *) {
  rotate: 22deg;
}

/* Narrow screens: a header illustration beside the title. */
.mei-habitat {
  width: clamp(6.5rem, 30vw, 9rem);
  aspect-ratio: 1;
  opacity: 0.5;
}

/*
 * Wide screens: large and faint, fixed to the right of the page, below the
 * header row (`--mei-head`). `--mei-reach` is how far a drawing extends above
 * its viewBox, as a fraction of its size; that much more is kept clear.
 */
@media (min-width: 768px) {
  .mei-habitat {
    --mei-head: 7.5rem;
    --mei-reach: 0.12;
    --size: min(58vw, (100vh - var(--mei-head)) / (1.04 + var(--mei-reach)));

    position: fixed;
    z-index: -1;
    top: max(50% - var(--size) / 2, var(--mei-head) + var(--size) * var(--mei-reach));
    right: calc(var(--size) * var(--mei-overhang, -0.1));
    width: var(--size);
    opacity: 0.13;
  }

  /* Start where the homepage vertex was: M bottom-left, E top, I bottom-right. */
  /* The torus's top shuttle docks above the viewBox, arriving from higher still. */
  .mei-habitat.is-matter {
    --mei-from: -70vw 45vh;
    --mei-reach: 0.19;
  }

  .mei-habitat.is-energy {
    --mei-from: -35vw -55vh;
    --mei-overhang: -0.06;
  }

  /* The cylinder is the widest drawing: keep its sun end on screen. */
  .mei-habitat.is-information {
    --mei-from: 0 55vh;
    --mei-overhang: -0.02;
  }

  .mei-habitat:where(html.dark *) {
    opacity: 0.2;
  }
}

/* From 1200px the header row is shorter (see MeiZoneHeader). */
@media (min-width: 1200px) {
  .mei-habitat {
    --mei-head: 6.5rem;
  }
}

.mei-habitat.is-entering {
  animation: mei-habitat-enter 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

@keyframes mei-habitat-enter {
  from {
    opacity: 0;
    translate: var(--mei-from);
    scale: 0.35;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-habitat-spin,
  .mei-habitat-roll,
  .mei-habitat.is-entering,
  .mei-hab-shuttle {
    animation: none;
  }

  .mei-hab-mirror,
  .mei-hab-sun {
    transition: none;
  }
}
</style>
