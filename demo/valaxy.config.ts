import type { ThemeConfig } from 'valaxy-theme-mei'
import { defineValaxyConfig } from 'valaxy'

/**
 * User Config
 * do not use export const config to avoid defu conflict
 */
export default defineValaxyConfig<ThemeConfig>({
  theme: 'mei',

  themeConfig: {
    // colors: {
    //   primary: 'red',
    // },

    // Homepage M·E·I field: where each vertex leads.
    field: {
      matter: { link: '/projects' },
      energy: { link: '/about' },
      information: { link: '/posts' },
    },

    // Information landing page: excerpts show on hover / focus.
    // Posts end with the least energy needed to erase them (Landauer).
    posts: {
      excerpt: 'reveal',
      landauer: true,
      links: [{ text: 'Links', link: '/links' }],
    },

    footer: {
      since: 2016,
    },
  },
})
