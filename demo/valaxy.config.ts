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

    nav: [
      { text: 'Documentation', link: 'https://example.com/docs/' },
      {
        text: 'GitHub',
        link: 'https://github.com/chldu2000/valaxy-theme-mei',
      },
      {
        text: 'RSS',
        link: 'https://example.com/atom.xml',
      },
      {
        text: 'Discord',
        link: 'https://discord.gg/sGe4U4p4CK',
      },
      {
        text: 'Valaxy →',
        link: 'https://github.com/YunYouJun/valaxy',
      },
    ],

    footer: {
      since: 2016,
    },
  },
})
