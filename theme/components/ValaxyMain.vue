<script lang="ts" setup>
import type { PageData, Post } from 'valaxy'
import { useCommentEnabled, useCommentFramed } from '../composables'

defineProps<{
  frontmatter: Post
  data?: PageData
}>()
const commentEnabled = useCommentEnabled()
// Post and project frames place the comments after their own footer.
const commentFramed = useCommentFramed()
</script>

<template>
  <main>
    <!-- A column: navigation, comments and footer follow the text, never sit beside it. -->
    <div w="full" flex="~ col">
      <slot name="main">
        <div class="content" flex="~ col grow" w="full">
          <slot name="main-header" />
          <slot name="main-header-after" />

          <slot name="main-content">
            <div class="markdown-body max-w-none pb-8 prose dark:prose-invert">
              <ValaxyMd :frontmatter="frontmatter">
                <slot name="main-content-md" />
                <slot />
              </ValaxyMd>
            </div>
            <slot name="main-content-after" />
          </slot>
        </div>

        <slot name="main-nav-before" />

        <slot name="main-nav" />

        <slot name="main-nav-after" />

        <slot v-if="commentEnabled && !commentFramed" name="comment">
          <MeiComment />
        </slot>

        <slot name="footer" />
      </slot>
    </div>

    <slot name="aside" />
  </main>
</template>
