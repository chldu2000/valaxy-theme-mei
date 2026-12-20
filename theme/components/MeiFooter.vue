<script lang="ts" setup>
import { normalizeRepositoryUrl } from '@valaxyjs/utils'
import { useSiteConfig, useValaxyConfig } from 'valaxy'
import pkg from 'valaxy/package.json'
import { computed } from 'vue'

import { useI18n } from 'vue-i18n'
import { useThemeConfig } from '../composables'

const { t } = useI18n()

const config = useValaxyConfig()
const siteConfig = useSiteConfig()
const themeConfig = useThemeConfig()

const year = new Date().getFullYear()

const since = computed(() => themeConfig.value.footer.since)
const showSince = computed(() => !!since.value && since.value !== year)

const poweredHtml = computed(() => t('footer.powered', [`<a href="${normalizeRepositoryUrl(pkg.repository.url)}" target="_blank" rel="noopener">Valaxy</a> v${pkg.version}`]))
const footerIcon = computed(() => themeConfig.value.footer.icon!)
// `mei` is the theme's own mark; any other name is an icon class.
const isMark = computed(() => footerIcon.value.name === 'mei')
// The mark animates by splitting on hover; icons pulse.
const pulse = computed(() => footerIcon.value.animated && !isMark.value)
</script>

<template>
  <footer class="va-footer p-4" text="center sm" style="color:var(--va-c-text-light)">
    <div v-if="themeConfig.footer.beian?.enable && themeConfig.footer.beian.icp" class="beian" m="y-2">
      <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">
        {{ themeConfig.footer.beian.icp }}
      </a>
    </div>

    <div class="copyright flex items-center justify-center" p="1">
      <span>
        &copy;
        <template v-if="showSince">
          {{ since }} -
        </template>
        {{ year }}
      </span>

      <a
        v-if="footerIcon.url"
        m="x-2" class="inline-flex"
        :class="{ 'animate-pulse': pulse }"
        :style="footerIcon.color ? { color: footerIcon.color } : undefined"
        :href="footerIcon.url" target="_blank" rel="noopener"
        :title="footerIcon.title" :aria-label="footerIcon.title"
      >
        <MeiMark v-if="isMark" :split="footerIcon.animated" />
        <div v-else :class="footerIcon.name" />
      </a>
      <span
        v-else
        m="x-2" class="inline-flex"
        :class="{ 'animate-pulse': pulse }"
        :style="footerIcon.color ? { color: footerIcon.color } : undefined"
        aria-hidden="true"
      >
        <MeiMark v-if="isMark" :split="footerIcon.animated" />
        <div v-else :class="footerIcon.name" />
      </span>

      <span>{{ siteConfig.author.name }}</span>
    </div>

    <div v-if="themeConfig.footer.powered" class="powered" m="2">
      <span v-html="poweredHtml" /> | <span>{{ t('footer.theme') }} - <a :href="themeConfig.pkg.homepage" :title="`valaxy-theme-${config.theme}`" target="_blank">{{ config.theme.toUpperCase() }}</a> v{{ themeConfig.pkg.version }}</span>
    </div>

    <slot />
  </footer>
</template>
