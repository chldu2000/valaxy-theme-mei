<script setup lang="ts">
/**
 * End-of-post note: the least energy needed to erase this post, by Landauer's
 * principle (kT ln 2 per bit at 300 K), counting the rendered text as UTF-8.
 * It echoes the formula on the homepage's E–I edge. Measured in the browser
 * after the content renders, so it is absent from the prerendered HTML.
 */
import { onContentUpdated } from 'valaxy'
import { computed, ref } from 'vue'
import { landauerEnergy, ROOM_TEMPERATURE, scientific, superscript, utf8Bits } from '../composables'

const root = ref<HTMLElement>()
const bits = ref(0)

onContentUpdated(() => {
  const body = root.value?.closest('.mei-article')?.querySelector('.markdown-body')
  bits.value = body ? utf8Bits(body.textContent?.trim() || '') : 0
})

const energy = computed(() => {
  const { mantissa, exponent } = scientific(landauerEnergy(bits.value))
  return `${mantissa} × 10${superscript(exponent)} J`
})
</script>

<template>
  <div ref="root" class="mei-landauer">
    <p v-if="bits" class="mei-landauer-line">
      <span>{{ $t('mei.landauer') }}</span>
      <span class="mei-landauer-energy">≈ {{ energy }}</span>
      <span class="mei-mono mei-landauer-terms">kT ln 2 × {{ bits.toLocaleString('en') }} bit · {{ ROOM_TEMPERATURE }} K</span>
    </p>
  </div>
</template>

<style scoped>
.mei-landauer-line {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 0.6rem;
  margin: 0;
  font-size: 0.8125rem;
  color: var(--mei-fg-2);
}

.mei-landauer-energy {
  font-variant-numeric: tabular-nums;
  color: var(--mei-fg);
}

.mei-landauer-terms {
  font-size: 0.6875rem;
}
</style>
