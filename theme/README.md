# Valaxy Theme MEI

A Valaxy theme for a personal site built on one idea: existence has three aspects, Matter, Energy and Information. They are the three vertices of a triangle, and each leads to a part of the site: projects, about and blog. Source files are shipped so Valaxy can discover and extend the theme.

Requires Node.js 22.12+, Valaxy 1.0.0-rc.14 (tested; the peer range starts at rc.11), Vue 3.5 and Vue Router 5.

## Concept

In this theme **existence has three aspects: Matter, Energy and Information.** They are not three sections of a site but three views of the same thing, drawn as the three vertices of one triangle. (Whether the physics holds is beside the point: it is a way to organise a personal site, and the theme is built so the idea shows in the structure rather than in captions.)

| Vertex                 | Aspect of a person's work               | Default page |
| ---------------------- | --------------------------------------- | ------------ |
| M · Matter (物质)      | What was made: projects, as elements    | `/projects`  |
| E · Energy (能量)      | Who put it in: the person, and a résumé | `/about`     |
| I · Information (信息) | What was said about it: the blog        | `/posts`     |

How the theme says it:

- **One field, one point.** The homepage is a single triangle with a single existence point that follows the pointer; the three words are the corners of that one thing, not a menu of three sites.
- **You are always somewhere in the triangle.** Every page belongs to a vertex. The locator in the top-left corner shows which one is lit and leads to the other two and back to the centre, so the other aspects are one step away from anywhere.
- **The same thing, seen from the other vertices.** A project, the résumé levels that worked on it and the posts written about it share a key. Each shows the other two at its foot (see [Aspects](#aspects)), and the small triangle there shows which vertices hold something.
- **White light at rest, a spectrum where something happens.** The dot-matrix words, the field and the titles split as a prism would: seven wavelengths, violet bent furthest and red least. Dark mode adds them as light on black, light mode multiplies their inks on paper, so they meet as white or black. The split opens when you point at something, light sweeps across a title you hover, and scrolling or moving the pointer pulls it along the motion before it springs back. Wide-gamut screens get purer colours, and reduced motion keeps everything still. A zone's own colour only marks accents and focus, and body text stays plain black or white, so no aspect looks like a different site.
- **Edges are relations.** The line between Information and Energy is Landauer's principle: each post ends with the least energy needed to erase it (`posts.landauer`).

## Install

```bash
pnpm add valaxy-theme-mei
# before it is on npm: a packed archive, or the theme folder of the repository
pnpm add ./valaxy-theme-mei-0.1.0.tgz
pnpm add "github:chldu2000/valaxy-theme-mei#main&path:theme"
```

Then set `theme: 'mei'` in `valaxy.config.ts`. Site identity (author, social links) and content belong in the blog; theme options are declared in `types/index.d.ts`.

Layouts: `home`, `post`, `posts`, `archives`, `tags`, `categories`, `projects`, `project`, `resume`, `links`, `default` and `404`.

## Footer

```ts
export default defineValaxyConfig<ThemeConfig>({
  theme: 'mei',
  themeConfig: {
    footer: {
      since: 2020, // first year; leave out to show only the current year
      icon: { name: 'i-ri-heart-line', animated: true, color: 'red', url: 'https://example.com', title: 'Sponsor' },
      powered: true, // Valaxy and theme attribution
      beian: { enable: true, icp: '苏ICP备xxxxxxxx号' },
    },
  },
})
```

The icon is a link only when it has a `url`. By default it is the theme mark (`name: 'mei'`): ten dots in a triangle, the corners in the Matter, Energy and Information colours and the centre dot for Existence. With `animated` the mark splits into the spectrum when pointed at; any other icon pulses.

## Favicon

The tab icon belongs to the blog: Valaxy uses `siteConfig.favicon` (default `/favicon.svg`, served from the blog's `public/`), and the theme does not set or replace it. To use the theme mark, copy it from the package:

```sh
cp node_modules/valaxy-theme-mei/assets/favicon.svg public/favicon.svg
```

It follows the browser's light or dark scheme. `assets/safari-pinned-tab.svg` is a one-colour version for pinned tabs and masks.

## Homepage field

The homepage is an interactive triangle: Matter (M · 物质), Energy (E · 能量) and Information (I · 信息) sit at its vertices, and each vertex links to a section of the site. Point at the field to move the existence point. Hover or focus a vertex word to light its edges: the word flickers and scrambles into its destination (Projects / About / Blog by default). Activate it to enter the section. When the blog has an Existence page (see below), the centroid is a fourth target: pointing at it lights all three edges, and clicking it opens that page. Configure the destinations with `themeConfig.field`:

```ts
export default defineValaxyConfig<ThemeConfig>({
  theme: 'mei',
  themeConfig: {
    field: {
      matter: { link: '/projects' },
      energy: { link: '/about' },
      information: { link: '/posts', text: 'Blog' },
    },
  },
})
```

`link` accepts a route or an external URL. `text` overrides the destination word revealed on hover; it is also used in the link's accessible name, which otherwise comes from the theme locale. Dark mode renders the field as additive RGB light on black; light mode renders it as subtractive CMY ink on paper.

The homepage has no nav bar: the field is the navigation. Only the light/dark toggle sits in the top corner, the site title is kept for screen readers and search engines, and `siteConfig.social` is shown as a row of icons in the footer. The 404 page keeps a bar: the dot-matrix word VOID, which leads home, and the theme toggle, with one line of text below and a link back to the homepage (`mei.not_found` and `mei.back_to_existence` in the theme locale).

## Zone pages

Every other page belongs to one vertex, its zone. A page is in a zone when its path is, or sits under, that vertex's `field.link`; posts, archives, categories and tags pages default to Information. Set `zone` in frontmatter to choose (`matter`, `energy`, `information`) or opt out (`false`):

```md
---
title: Links
zone: energy
---
```

Zone pages replace the nav bar with a small locator triangle in the top-left corner, its current vertex lit in the zone colour. The whole triangle is one button, the same for mouse, touch and keyboard; it never opens on hover. In landscape it grows into a drawer: the triangle drawn large, whose vertices lead to their zones and whose centre leads to the Existence page (or home), over a site map of every zone with its pages, Existence and Home. In portrait a labelled list drops from the top bar instead. Escape, a click outside or tabbing away closes either. A zone's landing page (exactly its `field.link`) gets a dot-matrix title, the `text` of its field entry or Projects / About / Blog. Behind every zone page is a faint habitat drawn like a technical engraving (hidden lines, hatched shading, trusses, docking shuttles): a Bernal sphere for Matter, a Stanford torus for Energy and an O'Neill cylinder for Information. It turns slowly and, in browsers that support scroll-driven animations, also turns as the page scrolls. It always stays in the background, on phones too. Entering a zone through a vertex unfolds the page from that vertex's corner and scrambles the vertex word into the title. All motion stops under `prefers-reduced-motion`.

The rest of the navigation follows the screen's shape. In landscape (600px wide and up) it is a rail down the left edge: the locator, the zone's pages, the theme toggle and, on pages long enough to scroll, a reading-progress track that leads back to the top, with a tick for each heading of the page. It never moves, so following Tags from halfway down a post leaves the links where they were. In portrait a bar along the top holds the locator and the theme toggle; once the page's title scrolls away it shows the title and the section being read, which opens the page's outline. The zone's pages move to a bar along the bottom, within thumb reach. It holds five; a zone with more shows four and More, which opens the rest in a sheet.

### A zone's pages

A zone lists its own pages first: the vertex's page and, for Information, Posts, Tags, Categories and `posts.links`. Any other page joins a zone with `zone` in its frontmatter and is listed after them, sorted by `order` (lower first), then by title. Pages under a zone's own page, such as posts and project pages, are not listed.

```md
---
title: Shelf
zone: information
order: 1
---
```

## Projects

Every project is a Markdown page under the Matter link (`/projects` by default), and the Matter landing page lays them out as elements of a periodic table. Create `pages/projects/index.md` for the landing page (any text in it shows above the table), then one page per project, e.g. `pages/projects/valaxy-theme-mei.md`:

```md
---
title: Valaxy Theme MEI
description: One sentence, shown when the element is pointed at.
date: 2026-12-01 # orders the element numbers; write it, or the file time is used
status: active # stable (default) · active · experimental · archived
symbol: Me # optional; defaults to letters from the title
number: 3 # optional; pins the element number
link: https://example.com # homepage or demo
docs: https://example.com/docs/ # documentation; shown on the project page only
repo: https://github.com/owner/repo
mass: 1280 # optional: stars, downloads, anything to weigh it by
tags: [Vue, Valaxy]
---

Notes on the project.
```

These pages get `layout: projects` and `layout: project` without writing them, as pages under `/posts` become posts; frontmatter `layout` still wins. Elements are numbered oldest first; a pinned `number` keeps its place and the others fill around it. Each tile shows the number, the symbol in dot-matrix letters, the name, the year and the mass, over a texture for its state of matter: `stable` is a solid lattice, `active` liquid waves, `experimental` sparse gas, `archived` flickering plasma. Pointing at a tile or focusing it splits the symbol into colour channels and scrambles the name into the description; touch screens show the description under the name. A project with body text opens its own page: an element card and spec sheet above the text, and the neighbouring elements below it. A project with no body text links straight to its `link` (or `repo`); `docs` is listed in the spec sheet only and is never where an element leads.

## Résumé

The Energy link's page (`pages/about.md` by default) is the about page, with a résumé at its top: it gets `layout: resume` without writing it, and the `resume` frontmatter is drawn as an energy-level diagram and an emission spectrum. The page's Markdown body follows them and can be as informal as you like; wrap the parts that should stay off paper in `mei-web-only`.

```md
---
title: About
resume:
  name: Mei # default: siteConfig.author.name
  role: Front-end engineer # default: siteConfig.author.intro
  contact: # default: siteConfig.social; false shows none
    - { name: GitHub, link: 'https://github.com/you' }
    - { name: Phone, text: '+1 000 000 0000', web: false }
  tracks: [Education, Work] # column order
  ground: Origin # label of the ground state; false leaves it out
  levels:
    - id: bsc
      track: Education
      title: Some University
      role: BSc Physics
      start: 2016-09
      end: 2020-06
      next: job # a transition into another track
      photon: 'Thesis: interactive spectra'
      highlights:
        - Astronomy club
        - { text: Course project, print: false }
    - id: job
      track: Work
      title: Some Company
      role: Engineer
      start: 2020-07 # no end: still going on
      link: https://example.com
  skills:
    - { name: Vue, group: Front end, level: expert } # familiar | proficient | expert
    - { name: Rust, group: Systems, level: familiar }
---
```

Every level is a horizontal line, newest on top and evenly spaced; dates ride above the line. Each track is a column, as series are in a Grotrian diagram (up to three; more share the last). Consecutive levels of a track are joined by a rising transition, and `next` adds one into another track; the earliest level of a track that nothing leads into rises from the ground state. A level with a `photon` shows it under its points and sends a wave along each transition leaving it. A level without `end` is an excited state, its line open and flickering. Pointing at a level, or focusing its link, lights it and its transitions. On narrow screens the tracks merge into one column.

Skills are lines of an emission spectrum: each `group` owns an equal band, a skill keeps a fixed place in it (a hash of its name), and `level` sets its brightness. The list under the band is the keyboard and screen-reader route.

**Web and paper.** Print the page for a paper résumé: the light palette, no motion, no zone chrome. Levels, highlights, skills and contacts take `web: false` (paper only) or `print: false` (web only); the diagram is laid out separately for wide screens, narrow screens and paper, so a left-out entry leaves no gap. The classes `mei-web-only` and `mei-print-only` work in any Markdown too.

## Blog

The theme provides `/posts`, the Information landing page (and the default `field.information.link`). Add your own `pages/posts/index.md` to put text above the list. Posts are listed newest first and grouped by year, without pagination. Above the list, an absorption spectrum lays the posts out in time: every post is a dark line, so periods with many posts show as dense bands. Point at the spectrum to read the nearest post and click to open it; the years under it jump to the list. Pages with `layout: archives` show the same spectrum and list.

A post opens with a monospace line (date, update, word count, reading time), the title, and its categories and tags, which link to `/categories?category=` and `/tags?tag=` when the blog has those pages (see below). On wide screens its headings form an outline beside the text: a scale whose tick for the section being read lights up. On narrower screens the outline folds into a disclosure above the text; `toc: false` in frontmatter turns it off. The post ends with its older and newer neighbours, older on the left as on the spectrum. Above them, a line gives the least energy needed to erase the post: its text as UTF-8 bits times kT ln 2 at 300 K (Landauer's principle); set `themeConfig.posts.landauer: false` to drop it. Selected text takes a wash of the zone colour with a slight colour fringe.

Tags and categories need pages in the blog, as in other Valaxy themes. `pages/tags/index.md`:

```md
---
layout: tags
---
```

`pages/categories/index.md`:

```md
---
layout: categories
---
```

The tags page draws every tag as a bright line at its own fixed place on a spectrum, coloured by that place and thicker the more posts carry it, so the tags read as a barcode; the tags are also listed as links. The categories page draws the category tree as a scale, indented by depth. Selecting a tag or category (`?tag=`, `?category=Notes/Physics`) lists its posts by year; selecting it again clears it. While these pages exist, every Information page lists them in its navigation.

Each row on `/posts` shows the date, the title and a dot bar whose density follows the word count. The bar needs Valaxy's statistics, enabled in `site.config.ts` with `statistics: { enable: true }`; without them it is hidden. `themeConfig.posts.excerpt` controls the excerpt (`<!-- more -->` or frontmatter `excerpt`):

```ts
export default defineValaxyConfig<ThemeConfig>({
  theme: 'mei',
  themeConfig: {
    posts: {
      // 'reveal' (default): on hover or keyboard focus; 'always'; 'never'
      excerpt: 'reveal',
      // End posts with the Landauer note (default true).
      landauer: true,
      // More links after Posts · Tags · Categories in the Information navigation.
      links: [{ text: '友链', link: '/links' }],
    },
  },
})
```

`posts.links` takes routes or external URLs. A page that should light its link and keep the Information chrome needs `layout: links` (see below) or `zone: information` in its frontmatter.

## Links

A friends page: give a page `layout: links` and it lists other sites as numbered rows in the Information zone, each with a greyscale avatar that turns to colour when pointed at, the site name, a line about them and the host. Put the list in frontmatter, or the URL of a JSON file with the same shape; the page's Markdown body follows the list.

```md
---
title: Friends
layout: links
random: true # shuffle in the browser; omit to keep file order
links:
  - url: https://example.com/
    name: ann # the person
    blog: Ann's place # the site; the row's title
    desc: One line about them.
    avatar: https://example.com/avatar.png
---
```

```md
---
layout: links
links: /links.json # an array of the same objects
---
```

Only `url` is required; the title falls back to `name`, then to the host. Entries without an http(s) `url` are skipped. Add the page to the blog navigation with `themeConfig.posts.links`.

## Lists

Books read, records heard, places been: give a page `layout: list` and a `list` in frontmatter. It is drawn in the zone of its `zone` frontmatter, and the page's Markdown body follows the list.

```md
---
title: Shelf
layout: list
zone: information
list:
  style: shelf # spectrum (default) · shelf · wave
  encode:
    width: size
    density: { field: rating, domain: [1, 5], unit: ' ★' }
  items:
    - title: The Information
      by: James Gleick
      date: 2026-10 # 2026, 2026-10 or 2026-10-02
      now: true # in progress
      progress: 0.42
      size: 520
      note: One line, always shown.
      link: https://example.com
    - title: What Is Life?
      by: Erwin Schrödinger
      date: 2026-11
      rating: 5
---
```

`list` is a list of items, one section (`{ title, style, encode, items }`) or a list of sections. Every style lists the items as rows; above them, it draws each item from its fields:

- `spectrum`: a redshifted spectrum, one line per item. `position` is its age on a log scale (now to four years and more), `width` its `size`, `depth` its `progress`.
- `shelf`: book spines. `width` is `size`, `density` the dots' recency, `fill` the `progress`.
- `wave`: one waveform per item. `amplitude` is recency; `frequency` has no field by default, so each item keeps its own shape.

`encode` maps a channel to a built-in field (`age`, `recency`, `progress`, `size`) or to any number on the items, optionally with a `domain` (reversed to flip it) and a `unit` shown in the rows; `false` turns a channel off. Items marked `now` split into their spectrum, show their progress and appear on the Existence page.

## Existence

The triangle's centroid is a page of what is going on now. Give a page `layout: now`:

```md
---
title: Existence
layout: now
zone: false
updated: 2026-12-18
---

What these weeks are about.
```

It gathers what is in progress at each vertex: active projects and `now` list items in Matter; résumé levels without an end and `now` items in Energy; `now` items and the latest post in Information. They are drawn on the field itself, each on its vertex's median, nearer the vertex the longer it has been going on; below 900px the names move into three rows under the triangle. Its locator lights every vertex and edge, the homepage's centroid leads here, and the page's Markdown body follows. A blog without such a page keeps home at the centre.

## Comments

Comments come from a Valaxy comment addon; the theme decides where they go and draws them in its own lines and colours. Mei renders [Twikoo](https://twikoo.js.org/) through `valaxy-addon-twikoo` without depending on it, so install the addon in the blog:

```bash
pnpm add valaxy-addon-twikoo
```

```ts
// valaxy.config.ts
import { addonTwikoo } from 'valaxy-addon-twikoo'

export default defineValaxyConfig<ThemeConfig>({
  theme: 'mei',
  addons: [addonTwikoo({ envId: 'https://your-twikoo-server/' })],
})
```

```ts
// site.config.ts
export default defineSiteConfig({
  comment: { enable: true },
})
```

Posts and project pages show the comments after their neighbours; other pages show them after the text. `comment: false` (or `comments: false`) in frontmatter turns them off for one page, for example on project pages or the résumé:

```md
---
title: Lamp
comments: false
---
```

When a page sets both, `comment` wins. The widget, and the Twikoo script with it, loads only when the reader scrolls near the end of the page, and comments are left out of print.

For another comment system, override `MeiComment` with a component of the same name in the blog's `components/`, or wrap the theme's one: whatever you put in its default slot renders below the installed addon.

## Aspects

One thing seen from the three vertices. A project page (Matter), the résumé levels that worked on it (Energy) and the posts about it (Information) are tied together by one key: **the project's slug**, the last segment of its path (`pages/projects/valaxy-theme-mei.md` → `valaxy-theme-mei`, case-insensitive). Name it in `project` in the frontmatter of a post or a résumé level, as one slug or a list:

```md
---
title: Erasing one bit
project: valaxy-theme-mei # or [valaxy-theme-mei, spectra]
---
```

```yaml
resume:
  levels:
    - id: now
      track: Work
      title: Some Foundation
      start: 2023-04
      project: valaxy-theme-mei
```

What appears, and where:

- **Foot of a project page:** the résumé levels and posts that name it.
- **Foot of a post:** the project it names and the résumé levels that name that project.
- **On the résumé:** each level that names a project links to it under its role, in the Matter colour.

Each foot block is a small triangle plus a list. The vertex of the current page is filled, vertices that hold something are ringed in their zone colour, the others stay dark, and pointing at a row lights its vertex. A résumé level links to the résumé page and, when it has an `id`, to that level. At most three posts are listed on a project page. Nothing is drawn when nothing is linked; a slug that matches no project is ignored; levels with `web: false` are not listed; paper leaves the résumé links off.

**Personal projects.** A project that belongs to no job or school simply has no résumé level, and its Energy vertex stays dark. That is accurate, not a gap. If you want it on the résumé anyway, give the résumé a third track and make the project a level in it:

```yaml
resume:
  tracks: [Education, Work, Personal]
  levels:
    - track: Personal
      title: Valaxy Theme MEI
      role: Author
      start: 2026-12
      project: valaxy-theme-mei
```

Use `print: false` on the levels you want on the web only.

MIT. See LICENSE.
