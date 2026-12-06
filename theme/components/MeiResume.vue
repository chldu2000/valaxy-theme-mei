<script setup lang="ts">
/**
 * Energy landing page: who (name, one line, contact), then experience as an
 * energy-level diagram and skills as an emission spectrum. The page's own
 * Markdown follows. On paper the zone chrome falls away and this block heads
 * the page (see `mei-print-*` in styles/print.scss).
 */
import { mediumClass, printableLink, useResume } from '../composables'

const resume = useResume()
</script>

<template>
  <div class="mei-resume">
    <header v-if="resume.name || resume.role || resume.contacts.length" class="mei-resume-who">
      <p v-if="resume.name" class="mei-resume-name">
        {{ resume.name }}
      </p>
      <p v-if="resume.role" class="mei-resume-role">
        {{ resume.role }}
      </p>
      <ul v-if="resume.contacts.length" class="mei-resume-contact mei-mono" :aria-label="$t('mei.contact')">
        <li v-for="(c, i) in resume.contacts" :key="i" :class="mediumClass(c)">
          <template v-if="c.text">
            <span v-if="c.name" class="mei-resume-contact-name">{{ c.name }}</span>
            <a v-if="c.link" class="mei-focus" :href="c.link" target="_blank" rel="noopener">{{ c.text }}</a>
            <span v-else>{{ c.text }}</span>
          </template>
          <template v-else-if="c.link">
            <a class="mei-focus mei-web-only" :href="c.link" target="_blank" rel="noopener">{{ c.name }}</a>
            <span class="mei-print-only">
              <span class="mei-resume-contact-name">{{ c.name }}</span>{{ printableLink(c.link) }}
            </span>
          </template>
          <span v-else>{{ c.name }}</span>
        </li>
      </ul>
    </header>

    <section v-if="resume.levels.length" class="mei-resume-section" aria-labelledby="mei-resume-levels">
      <h2 id="mei-resume-levels" class="mei-resume-heading mei-mono">
        {{ $t('mei.experience') }}
      </h2>
      <MeiLevels />
    </section>

    <section v-if="resume.skills.length" class="mei-resume-section" aria-labelledby="mei-resume-skills">
      <h2 id="mei-resume-skills" class="mei-resume-heading mei-mono">
        {{ $t('mei.skills') }}
      </h2>
      <MeiSkills />
    </section>
  </div>
</template>

<style scoped>
.mei-resume {
  padding-bottom: 2rem;
}

.mei-resume-who {
  margin-bottom: 3rem;
}

.mei-resume-name {
  margin: 0;
  font-size: 1.375rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.mei-resume-role {
  margin: 0.25rem 0 0;
  color: var(--mei-fg-2);
}

.mei-resume-contact {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 1.25rem;
  margin: 0.9rem 0 0;
  padding: 0;
  list-style: none;
  font-size: 0.75rem;
}

.mei-resume-contact a {
  color: var(--mei-fg);
  text-decoration: none;
  border-bottom: 1px solid var(--mei-line);
  transition: border-color 0.2s;
}

.mei-resume-contact a:hover {
  border-color: var(--mei-zone);
}

.mei-resume-contact-name {
  margin-right: 0.5em;
  color: var(--mei-fg-2);
}

.mei-resume-section + .mei-resume-section {
  margin-top: 3.5rem;
}

.mei-resume-heading {
  margin: 0 0 1.25rem;
  font-size: 0.75rem;
  font-weight: 400;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--mei-fg-2);
}

/* The zone header is gone on paper: the name heads the page. */
@media print {
  .mei-resume-who {
    margin-bottom: 2rem;
  }

  .mei-resume-name {
    font-size: 1.75rem;
  }

  .mei-resume-section + .mei-resume-section {
    margin-top: 2rem;
    break-inside: avoid;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-resume-contact a {
    transition: none;
  }
}
</style>
