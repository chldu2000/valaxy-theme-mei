<script setup lang="ts">
/**
 * Project page frame: an element card (number, large dot-matrix symbol, state
 * texture) beside the title and a monospace spec sheet, then the page text,
 * then the neighbouring elements by number and the comments.
 */
import { useFrontmatter, useValaxyI18n } from 'valaxy'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { formatMass, formatNumber, projectKeyOf, provideCommentFrame, useCommentEnabled, useProjectAt } from '../composables'

const route = useRoute()
const frontmatter = useFrontmatter()
const { $tO } = useValaxyI18n()
const at = useProjectAt(() => route.path)
const project = computed(() => at.value.project)
const commentEnabled = useCommentEnabled()
provideCommentFrame()

const host = (url: string) => url.replace(/^[a-z][a-z\d+.-]*:\/\//i, '').replace(/\/$/, '')

const specs = computed(() => {
  const p = project.value
  if (!p)
    return []
  return [
    { key: 'state', value: `${p.state} · ${p.status}`, label: 'spec_state' },
    { key: 'year', value: p.year, label: 'spec_year' },
    { key: 'mass', value: formatMass(p.mass), label: 'spec_mass' },
    { key: 'link', value: p.link && host(p.link), href: p.link, label: 'spec_link' },
    { key: 'docs', value: p.docs && host(p.docs), href: p.docs, label: 'spec_docs' },
    { key: 'repo', value: p.repo && host(p.repo), href: p.repo, label: 'spec_repo' },
    { key: 'tags', value: p.tags.join(' · '), label: 'spec_tags' },
  ].filter(spec => spec.value)
})

const neighbours = computed(() => [
  { key: 'prev', project: at.value.prev, arrow: '←' },
  { key: 'next', project: at.value.next, arrow: '→' },
])
</script>

<template>
  <article class="mei-project">
    <header class="mei-project-header">
      <div v-if="project" class="mei-project-card" :class="`is-${project.state}`">
        <MeiStateTexture class="mei-project-card-texture" :state="project.state" />
        <span class="mei-mono mei-project-card-n" aria-hidden="true">{{ formatNumber(project.n) }}</span>
        <MeiElementSymbol class="mei-project-card-symbol" :symbol="project.symbol" :spread="3" />
        <span class="mei-mono mei-project-card-mass" aria-hidden="true">{{ formatMass(project.mass) }}</span>
      </div>

      <div class="mei-project-head">
        <h1 class="mei-project-title">
          {{ $tO(frontmatter.title) }}
        </h1>
        <p v-if="project?.description" class="mei-project-desc">
          {{ project.description }}
        </p>
        <dl v-if="specs.length" class="mei-project-specs mei-mono">
          <div v-if="project">
            <dt>{{ $t('mei.spec_element') }}</dt>
            <dd>{{ formatNumber(project.n) }} {{ project.symbol }}</dd>
          </div>
          <div v-for="spec in specs" :key="spec.key">
            <dt>{{ $t(`mei.${spec.label}`) }}</dt>
            <dd>
              <a v-if="spec.href" class="mei-focus" :href="spec.href" target="_blank" rel="noopener">{{ spec.value }}</a>
              <template v-else-if="spec.key === 'state' && project">
                {{ $t(`mei.state_${project.state}`) }} · {{ $t(`mei.status_${project.status}`) }}
              </template>
              <template v-else>
                {{ spec.value }}
              </template>
            </dd>
          </div>
        </dl>
      </div>
    </header>

    <div class="mei-project-content">
      <slot />
    </div>

    <MeiAspects v-if="project" zone="matter" :keys="[projectKeyOf(project.path)]" />

    <nav v-if="at.prev || at.next" class="mei-project-nav" :aria-label="$t('mei.project_nav')">
      <template v-for="item in neighbours" :key="item.key">
        <component
          :is="item.project.external ? 'a' : 'RouterLink'"
          v-if="item.project"
          class="mei-project-nav-link mei-focus"
          :class="`is-${item.key}`"
          v-bind="item.project.external ? { href: item.project.href, target: '_blank', rel: 'noopener' } : { to: item.project.href }"
        >
          <span class="mei-mono mei-project-nav-label">
            <span v-if="item.key === 'prev'" aria-hidden="true">{{ item.arrow }} </span>{{ formatNumber(item.project.n) }} {{ item.project.symbol }}<span v-if="item.key === 'next'" aria-hidden="true"> {{ item.arrow }}</span>
          </span>
          <span class="mei-project-nav-title">{{ item.project.title }}</span>
        </component>
        <span v-else aria-hidden="true" />
      </template>
    </nav>

    <MeiComment v-if="commentEnabled" />
  </article>
</template>

<style scoped>
.mei-project {
  padding-bottom: 4rem;
}

.mei-project-header {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: 2rem;
  max-width: 48rem;
  padding: 1rem 0 2.5rem;
}

.mei-project-card {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 9rem;
  aspect-ratio: 1;
  padding: 0.6rem 0.7rem;
  border: 1px solid var(--mei-zone, var(--mei-fg));
  overflow: hidden;
}

.mei-project-card-texture {
  color: var(--mei-zone, var(--mei-fg));
  opacity: 0.22;
}

.mei-project-card-n,
.mei-project-card-mass {
  position: relative;
  font-size: 0.75rem;
  color: var(--mei-fg-2);
}

.mei-project-card-mass {
  text-align: right;
}

.mei-project-card-symbol {
  position: relative;
  height: 3.75rem;
  font-size: 3.75rem;
}

.mei-project-title {
  margin: 0;
  font-size: clamp(1.75rem, 1.2rem + 2.2vw, 2.5rem);
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.01em;
  text-wrap: balance;
}

.mei-project-desc {
  margin: 0.75rem 0 0;
  color: var(--mei-fg-2);
}

/* A spec sheet: hairline rows, label left, value right. */
.mei-project-specs {
  margin: 1.25rem 0 0;
  font-size: 0.75rem;
  border-top: 1px solid var(--mei-line);
}

.mei-project-specs > div {
  display: grid;
  grid-template-columns: 6rem minmax(0, 1fr);
  gap: 1rem;
  padding: 0.4rem 0;
  border-bottom: 1px solid var(--mei-line);
}

.mei-project-specs dt {
  color: var(--mei-fg-2);
}

.mei-project-specs dd {
  margin: 0;
  overflow-wrap: anywhere;
}

.mei-project-specs a {
  color: inherit;
  text-decoration: none;
  border-bottom: 1px solid var(--mei-zone, var(--mei-fg));
}

.mei-project-content {
  max-width: 44rem;
}

.mei-project-nav {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  max-width: 44rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--mei-line);
}

.mei-project-nav-link {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  color: var(--mei-fg);
  text-decoration: none;
}

.mei-project-nav-link.is-next {
  align-items: flex-end;
  text-align: right;
}

.mei-project-nav-label {
  font-size: 0.6875rem;
  letter-spacing: 0.12em;
  color: var(--mei-fg-2);
  transition: color 0.2s;
}

.mei-project-nav-title {
  transition: text-shadow 0.25s;
}

.mei-project-nav-link:hover .mei-project-nav-label,
.mei-project-nav-link:focus-visible .mei-project-nav-label {
  color: var(--mei-zone, var(--mei-fg));
}

.mei-project-nav-link:hover .mei-project-nav-title,
.mei-project-nav-link:focus-visible .mei-project-nav-title {
  text-shadow:
    -1px 0 var(--mei-ch1),
    1px 0 var(--mei-ch3);
}

@media (max-width: 639.98px) {
  .mei-project-header {
    grid-template-columns: 1fr;
    gap: 1.25rem;
  }

  .mei-project-card {
    width: 7rem;
  }

  .mei-project-card-symbol {
    height: 2.75rem;
    font-size: 2.75rem;
  }

  .mei-project-nav {
    grid-template-columns: 1fr;
    gap: 1.25rem;
  }

  .mei-project-nav > span {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-project-nav-label,
  .mei-project-nav-title {
    transition: none;
  }
}
</style>
