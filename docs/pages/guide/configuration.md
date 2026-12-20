---
title: Configuration
pageTitle: false
---

# Configuration

Configure the theme in your blog’s `valaxy.config.ts`. Site metadata such as the author and description belongs in `site.config.ts`.

Set `timezone` in `site.config.ts` to format publication dates in your preferred time zone, for example `Asia/Shanghai`. The theme uses UTC when it is unset so dates stay consistent between static rendering and the browser.

```ts
import type { ThemeConfig } from 'valaxy-theme-mei'
import { defineValaxyConfig } from 'valaxy'

export default defineValaxyConfig<ThemeConfig>({
  theme: 'mei',
  themeConfig: {
    colors: { primary: '#0078E7' },
    footer: { since: 2026 },
  },
})
```

| Option           | Purpose                                                                                                                                               |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `colors.primary` | Primary accent color; defaults to `#0078E7`                                                                                                           |
| `footer.since`   | First year shown in the footer; leave out to show only the current year                                                                               |
| `footer.icon`    | Icon between the years and the author: `name` (`mei`, the theme mark, by default, or `i-…`), `animated`, `color`, and `url`/`title` to make it a link |
| `footer.powered` | Display the framework/theme attribution                                                                                                               |
| `footer.beian`   | Optional registration information                                                                                                                     |

The tab icon is the blog's own `siteConfig.favicon` (default `/favicon.svg` in the blog's `public/`); the theme never sets it. To use the theme mark, copy `assets/favicon.svg` from the theme package into `public/`.

When adding or changing an option, update its type, default, example and this page together. Test it in the demo, including narrow viewports and both color schemes.

## Comments

Install a comment addon in the blog and switch comments on in `site.config.ts`. Mei renders Twikoo from `valaxy-addon-twikoo` after posts, project pages and other pages, in its own lines and colours, and loads it only when the reader nears the end of the page.

```ts
// valaxy.config.ts
import { addonTwikoo } from 'valaxy-addon-twikoo'

export default defineValaxyConfig<ThemeConfig>({
  theme: 'mei',
  addons: [addonTwikoo({ envId: 'https://your-twikoo-server/' })],
})

// site.config.ts
export default defineSiteConfig({
  comment: { enable: true },
})
```

Set `comment: false` or `comments: false` in a page's frontmatter to hide its comments, for example on project pages or the résumé. To use another system, put a `MeiComment.vue` in the blog's `components/`; it replaces the theme's component.
