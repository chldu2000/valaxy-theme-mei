<template>
  <Layout>
    <div class="mei-lost mei-mono">
      <RouterLink class="mei-lost-void mei-focus" to="/" :aria-label="$t('mei.home')">
        <MeiDotWord text="VOID" :spread="2.5" />
      </RouterLink>
      <p>{{ $t('mei.not_found') }}</p>
      <RouterLink class="mei-focus" to="/">
        {{ $t('mei.back_to_existence') }}
      </RouterLink>
    </div>
  </Layout>
</template>

<style scoped>
.mei-lost {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.25rem;
  padding: 4rem 0 8rem;
  font-size: 0.875rem;
}

/* The 404 page has nothing to be the title of: a dot-matrix word stands there instead. */
.mei-lost-void {
  display: flex;
  height: 2.5rem;
  border-bottom: 0 !important;
}

.mei-lost-void:hover :deep(.mei-spectral),
.mei-lost-void:focus-visible :deep(.mei-spectral) {
  --mei-boost: 2.5;
}

.mei-lost p {
  margin: 0;
  color: var(--mei-fg-2);
}

.mei-lost a {
  color: var(--mei-fg);
  text-decoration: none;
  border-bottom: 1px solid var(--mei-line);
  transition: border-color 0.2s;
}

.mei-lost a:hover {
  border-bottom-color: var(--mei-fg);
}

@media (prefers-reduced-motion: reduce) {
  .mei-lost a {
    transition: none;
  }
}
</style>
