import type { DefaultTheme } from 'valaxy'

export namespace MeiTheme {
  export type Config = ThemeConfig
  export type Sidebar = any
}

/**
 * Theme Config
 */
export interface ThemeConfig extends DefaultTheme.Config {
  colors: {
    /**
     * primary color
     * @default '#0078E7'
     */
    primary: string
  }

  /**
   * footer
   */
  footer: Partial<{
    /**
     * 建站于
     */
    since: number

    /**
     * Icon between year and copyright info.
     */
    icon: {
      /**
       * icon name, i-xxx
       */
      name: string
      animated: boolean
      color: string
      url: string
      title: string
    }

    /**
     * Powered by valaxy & valaxy-theme-${name}, default is yun
     */
    powered: boolean

    /**
     * Chinese Users | 中国用户
     * 备案 ICP
     * 国内用户需要在网站页脚展示备案 ICP 号
     * https://beian.miit.gov.cn/
     */
    beian: {
      enable: boolean
      /**
       * 苏ICP备xxxxxxxx号
       */
      icp: string
    }
  }>

  /**
   * navbar
   */
  nav: NavItem[]

  /**
   * Homepage M·E·I field: where each vertex of the triangle leads.
   */
  field: {
    /** M · 物质, e.g. projects */
    matter: FieldEntry
    /** E · 能量, e.g. résumé / about */
    energy: FieldEntry
    /** I · 信息, e.g. blog / archives */
    information: FieldEntry
  }

  /**
   * Information landing page (`/posts`) and archives.
   */
  posts: {
    /**
     * When a post's excerpt shows in the list:
     * - `reveal`: on hover or keyboard focus (titles only at rest)
     * - `always`: under every title
     * - `never`: titles only
     * @default 'reveal'
     */
    excerpt: 'reveal' | 'always' | 'never'
    /**
     * End each post with the least energy needed to erase it
     * (Landauer's principle, kT ln 2 per bit at 300 K).
     * @default true
     */
    landauer: boolean
  }
}

export interface FieldEntry {
  /**
   * Route or external URL.
   */
  link: string
  /**
   * Destination label; defaults to the theme locale (项目 / 简历 / 博客).
   */
  text?: string
}

export interface NavItem {
  text: string
  link: string
  icon?: string
}

export type ThemeUserConfig = Partial<ThemeConfig>
