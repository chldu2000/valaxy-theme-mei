import type { InjectionKey } from 'vue'
import type { CommentFrontmatter } from './comment'
import { useFrontmatter, useRuntimeConfig, useSiteConfig } from 'valaxy'
import { computed, inject, provide } from 'vue'
import { showsComments } from './comment'

/**
 * Comment systems Mei renders on its own. Each is a Valaxy addon whose
 * `components/` folder Valaxy registers globally, so the theme needs no
 * dependency on it. Other systems go in the `MeiComment` default slot.
 */
export const COMMENT_ADDONS = {
  twikoo: 'valaxy-addon-twikoo',
} as const

export type CommentProvider = keyof typeof COMMENT_ADDONS

/** Site switch plus the page's `comment: false` (or `comments: false`). */
export function useCommentEnabled() {
  const siteConfig = useSiteConfig()
  const frontmatter = useFrontmatter<CommentFrontmatter>()
  return computed(() => showsComments(siteConfig.value.comment?.enable, frontmatter.value))
}

/** Installed comment addons, in `COMMENT_ADDONS` order. */
export function useCommentProviders() {
  const runtimeConfig = useRuntimeConfig()
  return computed(() => (Object.keys(COMMENT_ADDONS) as CommentProvider[])
    .filter(key => runtimeConfig.value.addons?.[COMMENT_ADDONS[key]]))
}

const framedKey: InjectionKey<true> = Symbol('mei-comment-framed')

/**
 * Called by page frames (post, project) that place the comments themselves,
 * after their footer. `ValaxyMain` then leaves its comment slot empty.
 */
export function provideCommentFrame() {
  provide(framedKey, true)
}

export function useCommentFramed() {
  return inject(framedKey, false)
}
