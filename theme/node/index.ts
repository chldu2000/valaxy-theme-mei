import type { ResolvedValaxyOptions } from 'valaxy'
import type { Plugin } from 'vite'
import type { ThemeConfig } from '../types'

/**
 * Default Config
 */
export const defaultThemeConfig: ThemeConfig = {
  valaxyDarkOptions: {
    circleTransition: true,
  },

  colors: {
    primary: '#0078E7',
  },

  footer: {
    icon: {
      name: 'mei',
      animated: true,
    },

    powered: true,

    beian: {
      enable: false,
      icp: '',
    },
  },

  field: {
    matter: { link: '/projects' },
    energy: { link: '/about' },
    information: { link: '/posts' },
  },

  posts: {
    excerpt: 'reveal',
    landauer: true,
  },
}

// write a vite plugin
// https://vitejs.dev/guide/api-plugin.html
export function themePlugin(options: ResolvedValaxyOptions<ThemeConfig>): Plugin {
  const themeConfig = options.config.themeConfig || {}

  return {
    name: 'valaxy-theme-mei',

    config() {
      return {
        css: {
          preprocessorOptions: {
            scss: {
              additionalData: `$c-primary: ${themeConfig.colors?.primary || '#0078E7'} !default;`,
            },
          },
        },

        valaxy: {},
      }
    },
  }
}

/**
 * generateSafelist by config
 * @param themeConfig
 */
export function generateSafelist(themeConfig: ThemeConfig) {
  const safelist: string[] = []

  const footerIcon = themeConfig.footer?.icon?.name
  // `mei` is the theme's mark (MeiMark), not an icon class.
  if (footerIcon && footerIcon !== 'mei')
    safelist.push(footerIcon)

  return safelist
}
