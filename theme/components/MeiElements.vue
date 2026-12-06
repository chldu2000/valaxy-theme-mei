<script setup lang="ts">
/**
 * Matter landing page: every project as an element, in element order, then a
 * one-line key to the states of matter that appear.
 */
import { computed } from 'vue'
import { PROJECT_STATES, PROJECT_STATUSES, useProjects } from '../composables'

const projects = useProjects()
const present = computed(() => PROJECT_STATUSES.filter(status => projects.value.some(p => p.status === status)))
</script>

<template>
  <div class="mei-elements pb-16">
    <ol v-if="projects.length" class="mei-elements-grid">
      <MeiElement v-for="project in projects" :key="project.path" :project="project" />
    </ol>
    <p v-else class="mei-mono mei-elements-empty">
      {{ $t('mei.no_matter') }}
    </p>

    <ul v-if="present.length" class="mei-elements-key mei-mono" :aria-label="$t('mei.states')">
      <li v-for="status in present" :key="status">
        <span class="mei-elements-swatch" aria-hidden="true">
          <MeiStateTexture :state="PROJECT_STATES[status]" />
        </span>
        {{ $t(`mei.state_${PROJECT_STATES[status]}`) }} · {{ $t(`mei.status_${status}`) }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.mei-elements-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(10.5rem, 1fr));
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.mei-elements-empty {
  font-size: 0.8125rem;
  color: var(--mei-fg-2);
}

.mei-elements-key {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
  margin: 1.5rem 0 0;
  padding: 0;
  list-style: none;
  font-size: 0.6875rem;
  color: var(--mei-fg-2);
}

.mei-elements-key li {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.mei-elements-swatch {
  position: relative;
  width: 1.25rem;
  height: 0.75rem;
  overflow: hidden;
  border: 1px solid var(--mei-line);
  color: var(--mei-zone, var(--mei-fg));
}

@media (max-width: 639.98px) {
  .mei-elements-grid {
    grid-template-columns: repeat(auto-fill, minmax(9.25rem, 1fr));
    gap: 0.5rem;
  }
}
</style>
