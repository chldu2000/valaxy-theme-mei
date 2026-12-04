# Valaxy Theme Mei

A minimal theme for Valaxy 1.0.0-rc.11 and Vue 3. Source files are shipped so Valaxy can discover and extend the theme.

To develop your own theme, start with the [workspace template](https://github.com/chldu2000/valaxy-theme-mei), run `pnpm theme:init <name>`, and follow its README. To use the published starter in an existing blog, install `valaxy-theme-mei` and configure `theme: 'mei'` in `valaxy.config.ts`.

Layouts: `home`, `post`, `default` and `404`. Theme options, including navigation, colors and footer settings, are declared in `types/index.d.ts`. Site identity and article content belong in the consuming blog.

## Homepage field

The homepage is an interactive triangle: Matter (M · 物质), Energy (E · 能量) and Information (I · 信息) sit at its vertices, and each vertex links to a section of the site. Point at the field to move the existence point. Hover or focus a vertex word to light its edges: the word flickers and scrambles into its destination (Projects / Résumé / Blog by default). Activate it to enter the section. Configure the destinations with `themeConfig.field`:

```ts
export default defineValaxyConfig<ThemeConfig>({
  theme: 'mei',
  themeConfig: {
    field: {
      matter: { link: '/projects' },
      energy: { link: '/about' },
      information: { link: '/archives', text: 'Blog' },
    },
  },
})
```

`link` accepts a route or an external URL. `text` overrides the destination word revealed on hover; it is also used in the link's accessible name, which otherwise comes from the theme locale. Dark mode renders the field as additive RGB light on black; light mode renders it as subtractive CMY ink on paper.

MIT. See LICENSE.
