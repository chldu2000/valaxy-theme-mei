<script setup lang="ts">
/**
 * Zone page title as a dot-matrix word. When the page was entered through a
 * vertex, it picks up where the homepage left off: the vertex word flickers
 * and scrambles into the page name (MATTER → PROJECTS).
 * Screen readers get the plain `label`; text without dot glyphs (e.g. CJK)
 * falls back to ordinary type.
 */
import { computed, onMounted, shallowRef, watch } from 'vue'
import { canDrawDots, DOT_NOISE, useScrambleText } from '../composables'

const props = defineProps<{
  /** Dot-matrix text, e.g. "Projects". */
  text: string
  /** Accessible title, e.g. the page's frontmatter title. */
  label: string
  /** The homepage word to scramble from, e.g. "Matter". */
  from?: string
  entering?: boolean
}>()

const word = useScrambleText(props.text, { glyphs: DOT_NOISE })
const drawable = computed(() => canDrawDots(props.text))
const el = shallowRef<HTMLElement>()

function play() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!props.entering || !props.from || reduced || !drawable.value) {
    word.to(props.text, { instant: true })
    return
  }
  word.text.value = props.from
  el.value?.animate(
    [0.4, 1, 0.12, 1, 0.3, 1].map(opacity => ({ opacity, easing: 'steps(1, end)' })),
    { duration: 240 },
  )
  word.to(props.text, { delay: 160, duration: 620 })
}

onMounted(play)
watch(() => [props.text, props.entering], play)
</script>

<template>
  <h1 class="mei-page-title">
    <template v-if="drawable">
      <span class="sr-only">{{ label }}</span>
      <span ref="el" class="mei-page-title-word">
        <MeiDotWord :text="word.text.value" accent="var(--mei-zone)" :spread="3" />
      </span>
    </template>
    <span v-else class="mei-page-title-plain">{{ label }}</span>
  </h1>
</template>

<style scoped>
.mei-page-title {
  margin: 0;
  line-height: 1;
  color: var(--mei-fg);
}

.mei-page-title-word {
  display: flex;
  height: clamp(2rem, 6vw, 3.25rem);
}

.mei-page-title-plain {
  font-size: clamp(1.75rem, 5vw, 2.75rem);
  font-weight: 700;
  letter-spacing: 0.02em;
}
</style>
