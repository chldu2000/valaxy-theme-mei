<script setup lang="ts">
/**
 * Skills as an emission spectrum: each group owns a band, each skill is a
 * bright line at a fixed place in it (see `normalizeSkills`), brighter and
 * thicker the better it is known. Pointing at the band reads out the nearest
 * line. The list under it is the keyboard, screen-reader and paper route;
 * pointing at or focusing an item lights its line.
 */
import type { Skill } from '../composables'
import { computed, ref, useId } from 'vue'
import { mediumClass, nearestLine, SKILL_LEVELS, useResume } from '../composables'

const resume = useResume()
const gradient = `mei-skills-${useId()}`
const W = 1000

const skills = computed(() => resume.value.skills)
const groups = computed(() => resume.value.groups.map((name, i) => ({
  name,
  center: (i + 0.5) / resume.value.groups.length,
  skills: skills.value.filter(skill => skill.group === name),
})))

const WEIGHT = { familiar: 1.5, proficient: 2.5, expert: 4 }
const OPACITY = { familiar: 0.4, proficient: 0.7, expert: 1 }
const dots = (skill: Skill) => SKILL_LEVELS.indexOf(skill.level) + 1

const active = ref<string | null>(null)
const activeSkill = computed(() => skills.value.find(skill => skill.name === active.value))

const band = ref<SVGSVGElement>()
function pick(event: PointerEvent) {
  const rect = band.value!.getBoundingClientRect()
  const i = nearestLine(skills.value.map(skill => skill.x), (event.clientX - rect.left) / rect.width)
  active.value = skills.value[i]?.name ?? null
}

const pct = (x: number) => `${(x * 100).toFixed(3)}%`
</script>

<template>
  <div v-if="skills.length" class="mei-skills">
    <div class="mei-skills-readout mei-web-only" aria-hidden="true">
      <span v-if="activeSkill" class="mei-mono" :style="{ left: pct(activeSkill.x), translate: `-${pct(activeSkill.x)} 0` }">
        {{ activeSkill.name }}
      </span>
    </div>

    <svg
      ref="band"
      class="mei-skills-band"
      :viewBox="`0 0 ${W} 10`"
      preserveAspectRatio="none"
      aria-hidden="true"
      @pointermove="pick"
      @pointerdown="pick"
      @pointerleave="active = null"
    >
      <defs>
        <linearGradient :id="gradient" gradientUnits="userSpaceOnUse" x1="0" y1="0" :x2="W" y2="0">
          <stop offset="0" style="stop-color: var(--mei-ch1)" />
          <stop offset="0.5" style="stop-color: var(--mei-ch2)" />
          <stop offset="1" style="stop-color: var(--mei-ch3)" />
        </linearGradient>
      </defs>
      <line
        v-for="(_, i) in groups.slice(1)"
        :key="`edge-${i}`"
        class="mei-skills-edge"
        :x1="(i + 1) / groups.length * W"
        :x2="(i + 1) / groups.length * W"
        y1="7"
        y2="10"
        vector-effect="non-scaling-stroke"
      />
      <line
        v-for="skill in skills"
        :key="skill.name"
        class="mei-skills-line"
        :class="[mediumClass(skill), { 'is-lit': skill.name === active, 'is-dimmed': active && skill.name !== active }]"
        :x1="skill.x * W"
        :x2="skill.x * W"
        y1="0"
        y2="10"
        :stroke="`url(#${gradient})`"
        :stroke-width="WEIGHT[skill.level]"
        :stroke-opacity="OPACITY[skill.level]"
        vector-effect="non-scaling-stroke"
      />
    </svg>

    <div class="mei-skills-groups">
      <section v-for="group in groups" :key="group.name" class="mei-skills-group">
        <h3 v-if="group.name" class="mei-mono">
          {{ group.name }}
        </h3>
        <ul>
          <li
            v-for="skill in group.skills"
            :key="skill.name"
            :class="[mediumClass(skill), { 'is-lit': skill.name === active }]"
            tabindex="0"
            class="mei-focus"
            @pointerenter="active = skill.name"
            @pointerleave="active = null"
            @focus="active = skill.name"
            @blur="active = null"
          >
            {{ skill.name }}
            <span class="mei-skills-dots" aria-hidden="true">
              <i v-for="n in 3" :key="n" :class="{ 'is-on': n <= dots(skill) }" />
            </span>
            <span class="sr-only">, {{ $t(`mei.skill_${skill.level}`) }}</span>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
.mei-skills {
  user-select: none;
}

.mei-skills-readout {
  position: relative;
  height: 1.5rem;
}

.mei-skills-readout span {
  position: absolute;
  bottom: 0.35rem;
  max-width: 100%;
  overflow: hidden;
  font-size: 0.75rem;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.mei-skills-band {
  display: block;
  width: 100%;
  height: 3rem;
  cursor: crosshair;
  touch-action: pan-y;
  border-bottom: 1px solid var(--mei-line);
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

.mei-skills-edge {
  stroke: var(--mei-fg-2);
  stroke-width: 1;
}

.mei-skills-line {
  transition:
    opacity 0.2s,
    stroke-width 0.15s;
}

.mei-skills-line.is-dimmed {
  opacity: 0.4;
}

.mei-skills-line.is-lit {
  stroke-width: 6;
  stroke-opacity: 1;
}

.mei-skills-groups {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  gap: 1rem 1.5rem;
  margin-top: 1rem;
}

.mei-skills-group h3 {
  margin: 0 0 0.4rem;
  font-size: 0.6875rem;
  font-weight: 400;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--mei-fg-2);
}

.mei-skills-group ul {
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.875rem;
  line-height: 1.8;
  user-select: text;
}

.mei-skills-group li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  outline-offset: 2px;
}

.mei-skills-group li.is-lit {
  color: var(--mei-zone);
}

.mei-skills-dots {
  display: inline-flex;
  gap: 3px;
}

.mei-skills-dots i {
  width: 5px;
  height: 5px;
  border: 1px solid var(--mei-fg-2);
  border-radius: 50%;
}

.mei-skills-dots i.is-on {
  background: currentColor;
  border-color: currentColor;
}

@media (max-width: 639.98px) {
  .mei-skills-band {
    height: 2.25rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-skills-line {
    transition: none;
  }
}
</style>
