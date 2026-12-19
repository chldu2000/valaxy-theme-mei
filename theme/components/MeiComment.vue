<script setup lang="ts">
/**
 * Comments at the end of a page. Renders the installed comment addon (see
 * `COMMENT_ADDONS`) and anything passed in the default slot. The widget mounts
 * only when the section nears the viewport, so readers who stop before the
 * end never download the comment SDK.
 */
import { useIntersectionObserver } from '@vueuse/core'
import { ref, useId } from 'vue'
import { useCommentProviders } from '../composables'

const providers = useCommentProviders()
const headingId = useId()

const section = ref<HTMLElement>()
const near = ref(false)
const { stop } = useIntersectionObserver(section, ([entry]) => {
  if (entry?.isIntersecting) {
    near.value = true
    stop()
  }
}, { rootMargin: '600px 0px' })
</script>

<template>
  <section
    v-if="providers.length || $slots.default"
    ref="section"
    class="mei-comment mei-print-hide"
    :aria-labelledby="headingId"
  >
    <h2 :id="headingId" class="mei-mono mei-comment-label">
      {{ $t('mei.comments') }}
    </h2>
    <ClientOnly>
      <!-- `.comment` is the Twikoo addon's default mount selector. -->
      <div v-if="near" class="comment mei-comment-body">
        <TwikooClient v-if="providers.includes('twikoo')" />
        <slot />
      </div>
    </ClientOnly>
  </section>
</template>

<style scoped>
.mei-comment {
  max-width: 44rem;
  min-height: 12rem;
  margin-top: 3rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--mei-line);
}

.mei-comment-label {
  margin: 0 0 1.5rem;
  font-size: 0.6875rem;
  font-weight: 400;
  letter-spacing: 0.2em;
  color: var(--mei-fg-2);
}

/* Twikoo ships rounded grey boxes and a blue accent; redraw them as hairlines in the zone colour. */
.mei-comment-body :deep(#twikoo) {
  --mei-accent: var(--mei-zone, var(--mei-fg));
  color: var(--mei-fg);
  font-size: 0.9375rem;
}

.mei-comment-body :deep(#twikoo .tk-input__inner),
.mei-comment-body :deep(#twikoo .tk-textarea__inner),
.mei-comment-body :deep(#twikoo .tk-input-group__prepend) {
  border-color: var(--mei-line);
  border-radius: 0;
  background: transparent;
  color: var(--mei-fg);
}

.mei-comment-body :deep(#twikoo .tk-input-group__prepend) {
  color: var(--mei-fg-2);
  font-family: ui-monospace, 'SFMono-Regular', 'JetBrains Mono', Menlo, Consolas, monospace;
  font-size: 0.75rem;
  letter-spacing: 0.1em;
}

.mei-comment-body :deep(#twikoo .tk-input__inner:focus),
.mei-comment-body :deep(#twikoo .tk-textarea__inner:focus) {
  border-color: var(--mei-accent);
}

.mei-comment-body :deep(#twikoo .tk-button) {
  border-color: var(--mei-line);
  border-radius: 0;
  background: transparent;
  color: var(--mei-fg);
}

.mei-comment-body :deep(#twikoo .tk-button--primary:not(.is-disabled)) {
  border-color: var(--mei-accent);
  background: var(--mei-accent);
  color: var(--mei-bg);
}

.mei-comment-body :deep(#twikoo .tk-button.is-disabled) {
  opacity: 0.4;
}

.mei-comment-body :deep(#twikoo .tk-button:focus-visible),
.mei-comment-body :deep(#twikoo a:focus-visible) {
  outline: 1px solid var(--mei-fg);
  outline-offset: 3px;
}

.mei-comment-body :deep(#twikoo a) {
  color: var(--mei-accent);
}
</style>
