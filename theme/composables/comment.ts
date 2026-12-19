/**
 * Whether a page shows comments. Pure helpers only, so they can be tested
 * without a Vue app.
 */

export interface CommentFrontmatter {
  /** `false` hides the page's comments. */
  comment?: boolean
  /** Same as `comment`; `comment` wins when both are set. */
  comments?: boolean
}

/** The page's own setting: `comment`, else `comments`; `undefined` when neither is a boolean. */
export function pageCommentSetting(frontmatter: CommentFrontmatter = {}) {
  for (const value of [frontmatter.comment, frontmatter.comments]) {
    if (typeof value === 'boolean')
      return value
  }
  return undefined
}

/** Site switch first, then the page may turn its comments off. */
export function showsComments(siteEnabled: boolean | undefined, frontmatter?: CommentFrontmatter) {
  return !!siteEnabled && pageCommentSetting(frontmatter) !== false
}
