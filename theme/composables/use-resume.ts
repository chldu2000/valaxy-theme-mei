import type { ResumeFrontMatter } from '../types'
import type { LevelLayout } from './resume'
import { useFrontmatter, useSiteConfig } from 'valaxy'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { layoutLevels, normalizeContacts, normalizeLevels, normalizeSkills } from './resume'

/** Layout modes of the energy-level diagram: wide web, narrow web, paper. */
export type ResumeMode = 'w' | 'n' | 'p'
export const RESUME_MODES: ResumeMode[] = ['w', 'n', 'p']

/**
 * The résumé on the current page (`resume` frontmatter), with the site's
 * author and social links as defaults. The diagram is laid out once per mode,
 * so an entry left out of one medium leaves no gap there.
 */
export function useResume() {
  const frontmatter = useFrontmatter<ResumeFrontMatter>()
  const siteConfig = useSiteConfig()
  const { t } = useI18n()

  return computed(() => {
    const resume = frontmatter.value.resume ?? {}
    const author = siteConfig.value.author
    const levels = normalizeLevels(resume.levels)
    const ground = resume.ground !== false
    const options = { tracks: resume.tracks, ground }
    const layouts: Record<ResumeMode, LevelLayout> = {
      w: layoutLevels(levels, { ...options, medium: 'web' }),
      n: layoutLevels(levels, { ...options, medium: 'web', single: true }),
      p: layoutLevels(levels, { ...options, medium: 'print' }),
    }

    return {
      name: resume.name ?? author?.name ?? '',
      role: resume.role ?? author?.intro ?? '',
      contacts: normalizeContacts(resume.contact, siteConfig.value.social),
      levels,
      layouts,
      ground: ground ? (typeof resume.ground === 'string' && resume.ground) || t('mei.ground') : '',
      ...normalizeSkills(resume.skills),
    }
  })
}
