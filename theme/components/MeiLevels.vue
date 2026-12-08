<script setup lang="ts">
/**
 * Experience as an energy-level diagram: every level a horizontal line, newest
 * on top, one column per track; transitions rise from level to level (an L
 * when they change track), and a level that gave off a `photon` sends a wave
 * along each transition leaving it. The ground state lies under everything.
 *
 * Pure CSS grid: each element carries its place for wide screens (`w`), narrow
 * screens (`n`) and paper (`p`) in custom properties, and media queries pick
 * one, so nothing is measured in the browser. Pointing at a level (or focusing
 * its link) lights it and its transitions. Screen readers get the levels as a
 * list in reading order; the strokes are decoration.
 */
import type { Level, ResumeMode, Transition } from '../composables'
import { computed, ref } from 'vue'
import { byRow, formatMonth, mediumClass, projectKeyOf, RESUME_MODES, useProjects, useResume } from '../composables'

const resume = useResume()
const projects = useProjects()

/** The project pages a level names in `project`; unknown slugs are left out. */
function projectsOf(level: Level) {
  return projects.value.filter(project => level.project.includes(projectKeyOf(project.path)))
}

/** Grid lines: line 1 holds the track heads, row `r` starts at line `r + 2`. */
const LINE = (row: number) => row + 2
const lane = (n: number) => `${(0.45 + n * 0.7).toFixed(2)}rem`

const containerStyle = computed(() => Object.fromEntries(RESUME_MODES.flatMap((m) => {
  const layout = resume.value.layouts[m]
  return [
    [`--cols-${m}`, layout.columns],
    [`--g-${m}`, `${(0.45 + layout.lanes * 0.7 + 0.5).toFixed(2)}rem`],
  ]
})))

function placed(fill: (m: ResumeMode) => Record<string, string | number> | null) {
  const style: Record<string, string | number> = {}
  const off: string[] = []
  for (const m of RESUME_MODES) {
    const vars = fill(m)
    if (vars)
      Object.assign(style, vars)
    else
      off.push(`off-${m}`)
  }
  return { style, off }
}

const levels = computed(() => resume.value.levels
  .filter(level => RESUME_MODES.some(m => resume.value.layouts[m].places.has(level.key)))
  .sort(byRow)
  .map(level => ({
    level,
    ...placed((m) => {
      const place = resume.value.layouts[m].places.get(level.key)
      return place ? { [`--r-${m}`]: LINE(place.row), [`--c-${m}`]: place.col + 1 } : null
    }),
  })))

const ground = computed(() => placed((m) => {
  const row = resume.value.layouts[m].groundRow
  return row === null ? null : { [`--r-${m}`]: LINE(row) }
}))

const heads = computed(() => RESUME_MODES.flatMap(m => resume.value.layouts[m].heads.map((head, i) => ({
  key: `${m}-${i}`,
  head,
  off: RESUME_MODES.filter(other => other !== m).map(other => `off-${other}`),
  style: { [`--c-${m}`]: i + 1 },
}))))

/** Every transition of any mode, with its place in each mode it appears in. */
const transitions = computed(() => {
  const keys = [...new Set(RESUME_MODES.flatMap(m => resume.value.layouts[m].transitions.map(t => t.key)))]
  const find = (m: ResumeMode, key: string) => resume.value.layouts[m].transitions.find(t => t.key === key)
  return keys.map((key) => {
    const any = RESUME_MODES.map(m => find(m, key)).find(Boolean)!
    const rise = placed((m) => {
      const t = find(m, key)
      return t ? { [`--rs-${m}`]: LINE(t.top), [`--re-${m}`]: LINE(t.bottom), [`--c-${m}`]: t.col + 1, [`--x-${m}`]: lane(t.lane) } : null
    })
    // The horizontal leg from the source column to the stroke, when the track changes.
    const leg = placed((m) => {
      const t = find(m, key)
      return t && t.col !== t.fromCol ? legVars(m, t) : null
    })
    return { key, from: any.from, to: any.to, photon: any.photon, rise, leg: leg.off.length < RESUME_MODES.length ? leg : null }
  })
})

function legVars(m: ResumeMode, t: Transition) {
  const k = Math.abs(t.col - t.fromCol) + 1
  const step = 100 / k
  const x = lane(t.lane)
  // Rightwards: from the end of the source column to the stroke; leftwards: from the stroke to the start of the source column.
  const [left, width] = t.col > t.fromCol
    ? [`${step}%`, `calc(${step * (k - 2)}% + ${x})`]
    : [x, `calc(${step * (k - 1)}% - ${x})`]
  return {
    [`--r-${m}`]: LINE(t.bottom),
    [`--cs-${m}`]: Math.min(t.col, t.fromCol) + 1,
    [`--ce-${m}`]: Math.max(t.col, t.fromCol) + 2,
    [`--hl-${m}`]: left,
    [`--hw-${m}`]: width,
  }
}

const active = ref<string | null>(null)
const isLit = (t: { from: string, to: string }) => active.value !== null && (t.from === active.value || t.to === active.value)

function dates(level: Level) {
  const start = level.start ? formatMonth(level.start) : ''
  const end = level.end ? formatMonth(level.end) : ''
  return { start, end }
}
</script>

<template>
  <div v-if="levels.length" class="mei-levels" role="list" :style="containerStyle">
    <p v-for="h in heads" :key="h.key" class="mei-levels-head mei-mono" :class="h.off" :style="h.style" aria-hidden="true">
      {{ h.head }}
    </p>

    <div
      v-for="{ level, style, off } in levels"
      :id="level.id ? `level-${level.id}` : undefined"
      :key="level.key"
      class="mei-level"
      :class="[off, { 'is-excited': !level.end, 'is-lit': active === level.key }]"
      :style="style"
      role="listitem"
      @pointerenter="active = level.key"
      @pointerleave="active = null"
      @focusin="active = level.key"
      @focusout="active = null"
    >
      <p class="mei-level-date mei-mono">
        <span v-if="level.track" class="mei-level-track">{{ level.track }}<span aria-hidden="true"> · </span></span>
        <template v-if="dates(level).start">
          {{ dates(level).start }} – {{ dates(level).end || $t('mei.present') }}
        </template>
      </p>
      <h3 class="mei-level-title">
        <a v-if="level.link" class="mei-focus" :href="level.link" target="_blank" rel="noopener">{{ level.title }}</a>
        <template v-else>
          {{ level.title }}
        </template>
      </h3>
      <p v-if="level.role" class="mei-level-role">
        {{ level.role }}
      </p>
      <p v-if="projectsOf(level).length" class="mei-level-projects mei-mono mei-print-hide">
        <RouterLink v-for="project in projectsOf(level)" :key="project.path" class="mei-focus" :to="project.path">
          <span aria-hidden="true">{{ project.symbol }}</span> {{ project.title }}
        </RouterLink>
      </p>
      <ul v-if="level.highlights.length" class="mei-level-points">
        <li v-for="(point, i) in level.highlights" :key="i" :class="mediumClass(point)">
          {{ point.text }}
        </li>
      </ul>
      <p v-if="level.photon" class="mei-level-photon">
        <svg class="mei-wave" viewBox="0 0 24 8" aria-hidden="true">
          <path d="M0 4 Q 1.5 0 3 4 T 6 4 T 9 4 T 12 4 T 15 4 T 18 4 T 21 4 T 24 4" />
        </svg>
        <span class="sr-only">{{ $t('mei.photon') }}: </span>{{ level.photon }}
      </p>
    </div>

    <div v-if="resume.ground" class="mei-level-ground" :class="ground.off" :style="ground.style">
      <p class="mei-mono">
        {{ resume.ground }}
      </p>
    </div>

    <template v-for="t in transitions" :key="t.key">
      <div class="mei-jump" :class="[t.rise.off, { 'is-lit': isLit(t) }]" :style="t.rise.style" aria-hidden="true">
        <svg v-if="t.photon" class="mei-wave mei-jump-wave" viewBox="0 0 24 8">
          <path d="M0 4 Q 1.5 0 3 4 T 6 4 T 9 4 T 12 4 T 15 4 T 18 4 T 21 4 T 24 4" />
        </svg>
      </div>
      <div v-if="t.leg" class="mei-jump-leg" :class="[t.leg.off, { 'is-lit': isLit(t) }]" :style="t.leg.style" aria-hidden="true" />
    </template>
  </div>
</template>

<style scoped>
.mei-levels {
  /* Where a level's line sits below the top of its row; the date rides above it. */
  --line: 1.4rem;
  --g: var(--g-w);

  display: grid;
  grid-template-columns: repeat(var(--cols-w), minmax(0, 1fr));
  column-gap: 0;
  margin: 0;
  padding: 0;
}

.mei-levels > * {
  grid-row: var(--r-w);
  grid-column: var(--c-w);
}

.mei-levels-head {
  grid-row: 1;
  margin: 0 0 0.75rem;
  padding-left: var(--g);
  font-size: 0.6875rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--mei-fg-2);
}

/* ── Levels ──────────────────────────────────────────────────────────────── */

.mei-level {
  position: relative;
  z-index: 1;
  min-width: 0;
  padding: 0 0.5rem 1.75rem var(--g);
  break-inside: avoid;
}

.mei-level::before {
  content: '';
  position: absolute;
  top: var(--line);
  left: 0;
  right: 0.5rem;
  border-top: 1px solid var(--mei-fg);
  transition: box-shadow 0.3s;
}

/* Still going on: an excited state, its line open to the right and flickering. */
.mei-level.is-excited::before {
  border-top-color: transparent;
  border-image: linear-gradient(to right, var(--mei-zone) 60%, transparent) 1;
  animation: mei-excited 2.4s ease-in-out infinite alternate;
}

@keyframes mei-excited {
  from {
    opacity: 1;
  }

  to {
    opacity: 0.55;
  }
}

.mei-level.is-lit::before {
  box-shadow:
    0 -2px 0 0 var(--mei-ch1),
    0 2px 0 0 var(--mei-ch3);
}

.mei-level-date {
  display: flex;
  justify-content: flex-end;
  gap: 0.25em;
  height: var(--line);
  margin: 0;
  padding-bottom: 0.2rem;
  align-items: flex-end;
  font-size: 0.6875rem;
  white-space: nowrap;
  color: var(--mei-fg-2);
}

/* Columns already name the track on wide screens; keep it for screen readers. */
.mei-level-track {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.mei-level-title {
  margin: 0.55rem 0 0;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.4;
}

.mei-level-title a {
  color: inherit;
  text-decoration: underline;
  text-decoration-color: var(--mei-line);
  text-underline-offset: 0.2em;
}

.mei-level-title a:hover {
  text-decoration-color: var(--mei-zone);
}

.mei-level-role {
  margin: 0.1rem 0 0;
  font-size: 0.875rem;
  color: var(--mei-fg-2);
}

.mei-level-projects {
  display: flex;
  flex-wrap: wrap;
  gap: 0.15rem 1rem;
  margin: 0.4rem 0 0;
  font-size: 0.75rem;
}

.mei-level-projects a {
  color: var(--mei-matter);
  text-decoration: none;
  border-bottom: 1px solid transparent;
}

.mei-level-projects a:hover {
  border-bottom-color: currentcolor;
}

.mei-level-points {
  margin: 0.5rem 0 0;
  padding-left: 1rem;
  list-style: disc;
  font-size: 0.875rem;
  line-height: 1.6;
}

.mei-level-points li::marker {
  color: var(--mei-zone);
}

.mei-level-photon {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  margin: 0.5rem 0 0;
  font-size: 0.8125rem;
  color: var(--mei-fg-2);
}

.mei-wave {
  flex: none;
  width: 1.5rem;
  height: 0.5rem;
  overflow: visible;
}

.mei-wave path {
  fill: none;
  stroke: var(--mei-zone);
  stroke-width: 1.2;
  vector-effect: non-scaling-stroke;
}

.mei-level-ground {
  grid-column: 1 / -1;
  position: relative;
  padding-top: var(--line);
}

.mei-level-ground::before {
  content: '';
  position: absolute;
  top: var(--line);
  left: 0;
  right: 0.5rem;
  height: 4px;
  border-top: 1px solid var(--mei-fg);
  background: repeating-linear-gradient(-45deg, var(--mei-line) 0 1px, transparent 1px 5px);
}

.mei-level-ground p {
  margin: 0.6rem 0 0;
  font-size: 0.6875rem;
  letter-spacing: 0.12em;
  color: var(--mei-fg-2);
}

/* ── Transitions ─────────────────────────────────────────────────────────── */

.mei-jump {
  --x: var(--x-w);

  grid-row: var(--rs-w) / var(--re-w);
  position: relative;
  z-index: 0;
  align-self: stretch;
  margin-top: var(--line);
  margin-bottom: calc(-1 * var(--line));
  pointer-events: none;
  color: var(--mei-fg-2);
  transition: color 0.3s;
}

/* The stroke, from the source line up to the target line… */
.mei-jump::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--x);
  border-left: 1px solid currentColor;
}

/* …ending in an arrowhead under the target line. */
.mei-jump::after {
  content: '';
  position: absolute;
  top: 1px;
  left: calc(var(--x) - 3.5px);
  border: 4px solid transparent;
  border-top: 0;
  border-bottom: 7px solid currentColor;
}

/* The photon rides the stroke as a wiggle, so it never reaches into the text. */
.mei-jump-wave {
  position: absolute;
  top: 50%;
  left: calc(var(--x) - 0.75rem + 0.5px);
  translate: 0 -50%;
  rotate: 90deg;
  background: var(--mei-bg);
}

.mei-jump-leg {
  --hl: var(--hl-w);
  --hw: var(--hw-w);

  grid-column: var(--cs-w) / var(--ce-w);
  position: relative;
  z-index: 0;
  align-self: start;
  height: 0;
  margin-top: var(--line);
  pointer-events: none;
  color: var(--mei-fg-2);
  transition: color 0.3s;
}

.mei-jump-leg::before {
  content: '';
  position: absolute;
  top: 0;
  left: var(--hl);
  width: var(--hw);
  border-top: 1px dashed currentColor;
}

.mei-jump.is-lit,
.mei-jump-leg.is-lit {
  color: var(--mei-zone);
}

/* ── Modes ───────────────────────────────────────────────────────────────── */

@media screen and (min-width: 640px) {
  .off-w {
    display: none;
  }
}

@media screen and (max-width: 639.98px) {
  .mei-levels {
    --g: var(--g-n);

    grid-template-columns: minmax(0, 1fr);
  }

  .mei-levels > * {
    grid-row: var(--r-n);
    grid-column: var(--c-n);
  }

  .mei-jump {
    --x: var(--x-n);

    grid-row: var(--rs-n) / var(--re-n);
  }

  .mei-level-ground {
    grid-column: 1 / -1;
  }

  .mei-level-date {
    justify-content: flex-start;
  }

  .mei-level-track {
    position: static;
    width: auto;
    height: auto;
    overflow: visible;
    clip-path: none;
  }

  .off-n {
    display: none;
  }
}

@media print {
  .mei-levels {
    --g: var(--g-p);

    grid-template-columns: repeat(var(--cols-p), minmax(0, 1fr));
  }

  .mei-levels > * {
    grid-row: var(--r-p);
    grid-column: var(--c-p);
  }

  .mei-levels-head {
    grid-row: 1;
  }

  .mei-jump {
    --x: var(--x-p);

    grid-row: var(--rs-p) / var(--re-p);
  }

  .mei-jump-leg {
    --hl: var(--hl-p);
    --hw: var(--hw-p);

    grid-column: var(--cs-p) / var(--ce-p);
  }

  .mei-level-ground {
    grid-column: 1 / -1;
  }

  .off-p {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-level::before,
  .mei-jump,
  .mei-jump-leg {
    transition: none;
  }

  .mei-level.is-excited::before {
    animation: none;
  }
}
</style>
