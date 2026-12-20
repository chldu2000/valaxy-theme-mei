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
     * 建站于. Leave out to show only the current year.
     */
    since: number

    /**
     * Icon between year and copyright info.
     */
    icon: {
      /**
       * `mei` (default) for the theme's mark, or an icon class, i-xxx.
       */
      name: 'mei' | (string & {})
      /** Icons pulse; the mark splits into the spectrum on hover instead. */
      animated?: boolean
      color?: string
      /** Makes the icon a link. */
      url?: string
      /** Tooltip and accessible name of the link. */
      title?: string
    }

    /**
     * Powered by Valaxy & valaxy-theme-mei.
     * @default true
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
   * Homepage M·E·I field: where each vertex of the triangle leads.
   */
  field: {
    /** M · 物质, e.g. projects */
    matter: FieldEntry
    /** E · 能量, e.g. about (with a résumé) */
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
    /**
     * Extra links after Posts · Tags · Categories in the blog's navigation,
     * e.g. a friends page. A page that should light its link and keep the
     * Information zone's chrome needs `zone: information` in its frontmatter.
     */
    links?: NavItem[]
  }
}

export interface FieldEntry {
  /**
   * Route or external URL.
   */
  link: string
  /**
   * Destination label; defaults to the theme locale (项目 / 关于 / 博客).
   */
  text?: string
}

/**
 * Frontmatter of a project page (`pages/projects/<slug>.md`), shown as an
 * element in the Matter zone's periodic table.
 */
export interface ProjectFrontMatter {
  title: string
  /** One sentence, shown when the element is pointed at or focused. */
  description?: string
  /** When the project started; orders the element numbers. */
  date?: string | Date
  /**
   * Fixed element number. Others fill the free numbers in date order.
   */
  number?: number
  /**
   * One to three letters, written like a chemical symbol (`Vx`).
   * Defaults to letters from the title.
   */
  symbol?: string
  /**
   * Drawn as a state of matter:
   * `stable` solid, `active` liquid, `experimental` gas, `archived` plasma.
   * @default 'stable'
   */
  status?: 'stable' | 'active' | 'experimental' | 'archived'
  /** Homepage or demo. Projects without body text link here directly. */
  link?: string
  /** Documentation. Shown on the project page only; never where an element leads. */
  docs?: string
  /** Source repository. */
  repo?: string
  /** Any figure worth weighing the project by: stars, downloads, lines. */
  mass?: number | string
  tags?: string[]
}

/**
 * Where a résumé entry shows: both by default. `web: false` keeps it for
 * paper only (a phone number), `print: false` for the browser only.
 */
export interface ResumeVisibility {
  web?: boolean
  print?: boolean
}

/** One stretch of study or work, drawn as an energy level. */
export interface ResumeLevel extends ResumeVisibility {
  /** Needed only as the target of another level's `next`. */
  id?: string
  /** Column, as a series in a Grotrian diagram, e.g. `教育` / `工作`. Up to three. */
  track?: string
  /** Organisation, school or project. */
  title: string
  /** Position or degree. */
  role?: string
  /** `YYYY-MM` (or `YYYY`). Levels are ordered by it, newest on top. */
  start: string
  /** `YYYY-MM`; leave out while it is still going on (an excited state). */
  end?: string
  /** `id` of a later level in another track this one led to, e.g. graduation → first job. */
  next?: string
  /** What leaving this level gave off: a result worth one line. */
  photon?: string
  /** Plain-text points. Write `{ text, web, print }` to show one in only one medium. */
  highlights?: (string | ({ text: string } & ResumeVisibility))[]
  link?: string
  /**
   * Slug(s) of the project pages this level worked on. They show up as this
   * level's aspect on those projects and on posts that name them.
   */
  project?: string | string[]
}

export interface ResumeSkill extends ResumeVisibility {
  name: string
  /** Skills of one group share a band of the spectrum. */
  group?: string
  /** Line brightness. @default 'proficient' */
  level?: 'familiar' | 'proficient' | 'expert'
}

export interface ResumeContact extends ResumeVisibility {
  name: string
  /** Shown instead of the link, e.g. a phone number. */
  text?: string
  link?: string
}

/**
 * Frontmatter of the Energy page (`themeConfig.field.energy.link`, by default
 * `pages/about.md`). Its body follows the diagram and the spectrum.
 */
export interface ResumeFrontMatter {
  resume?: {
    /** @default siteConfig.author.name */
    name?: string
    /** One line under the name. @default siteConfig.author.intro */
    role?: string
    /** Replaces `siteConfig.social`; `false` shows no contact line. */
    contact?: ResumeContact[] | false
    /** Column order of the tracks. */
    tracks?: string[]
    /** Label of the ground state below the first levels; `false` leaves it out. */
    ground?: string | false
    levels?: ResumeLevel[]
    skills?: (string | ResumeSkill)[]
  }
}

export interface NavItem {
  text: string
  link: string
  icon?: string
}

export type ThemeUserConfig = Partial<ThemeConfig>

/**
 * Any page can join a zone. Written on a page that is not one of the zone's
 * own (the vertex's page, posts, tags, …), it becomes one of the zone's
 * extra pages: listed in the navigation after the zone's own, sorted by
 * `order`, then by title.
 */
export interface ZoneFrontMatter {
  /** `false` keeps a page out of every zone. */
  zone?: 'matter' | 'energy' | 'information' | false
  /** Place among the zone's extra pages; lower first. */
  order?: number
}

/** A list section's drawing. */
export type ListStyle = 'spectrum' | 'shelf' | 'wave'

/**
 * What a visual channel shows: a built-in field (`age`, `recency`,
 * `progress`, `size`) or any number on the items (`rating`, `bpm`, …).
 */
export type ListEncoding = string | {
  field: string
  /** Range mapped to the channel's 0–1; reversed (`[5, 1]`) flips it. Defaults to the section's min–max. */
  domain?: [number, number]
  /** Shown after the value in the list, e.g. `' ★'`. */
  unit?: string
}

export interface ListItem {
  title: string
  /** Author, artist, maker. */
  by?: string
  /** When it was read, heard, visited or started: `2026`, `2026-11`, `2026-11-02`. */
  date?: string | Date
  /** In progress: it splits into its spectrum and shows on the Existence page. */
  now?: boolean
  /** 0–1, for items in progress. */
  progress?: number
  /** Any quantity: pages, minutes, … */
  size?: number
  link?: string
  /** One line, always shown. */
  note?: string
  /** Any other number, for `encode`. */
  [field: string]: unknown
}

export interface ListSection {
  title?: string
  /** @default 'spectrum' */
  style?: ListStyle
  /**
   * Channel → field. `spectrum`: position (age), width (size), depth
   * (progress). `shelf`: width (size), density (recency), fill (progress).
   * `wave`: amplitude (recency), frequency (none: a stable shape per item).
   * `false` turns a channel off.
   */
  encode?: Record<string, ListEncoding | false>
  items: ListItem[]
}

/** Frontmatter of a list page (`layout: list`). */
export interface ListFrontMatter extends ZoneFrontMatter {
  /** A list of items, one section, or a list of sections. */
  list: ListItem[] | ListSection | ListSection[]
}

/**
 * Frontmatter of the Existence page (`layout: now`), the triangle's centroid:
 * what is in progress in every zone, then the page's own text.
 */
export interface ExistenceFrontMatter {
  /** Shown beside the title. */
  updated?: string | Date
}
