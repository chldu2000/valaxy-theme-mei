---
title: Concept
pageTitle: false
---

# Concept

In this theme **existence has three aspects: Matter, Energy and Information.** They are the three vertices of one triangle, and they are three views of the same thing rather than three sections of a site.

| Vertex          | Aspect of a person's work               | Default page |
| --------------- | --------------------------------------- | ------------ |
| M · Matter      | What was made: projects, as elements    | `/projects`  |
| E · Energy      | Who put it in: the person, and a résumé | `/about`     |
| I · Information | What was said about it: the blog        | `/posts`     |

The theme shows this in its structure, not in captions: the homepage is one field with one existence point, every page belongs to a vertex and keeps the locator triangle in the top-left corner, and light splits into its spectrum wherever something happens. Information and Energy are tied by Landauer's principle, which closes every post. Where the three meet, at the centroid, an optional Existence page (`layout: now`) gathers what is in progress at every vertex.

## The same thing from the other vertices

A project page, the résumé levels that worked on it and the posts about it share one key, the project's slug. Name it in `project` in the frontmatter of a post or a résumé level, and each shows the other two at its foot, with a small triangle marking which vertices hold something:

```md
---
title: Erasing one bit
project: valaxy-theme-mei
---
```

A project that belongs to no job or school simply leaves its Energy vertex dark. To put it on the résumé anyway, add a third track (for example `Personal`) and make the project a level in it.

The full rules are in the [theme README](https://github.com/chldu2000/valaxy-theme-mei/tree/main/theme#concept).
