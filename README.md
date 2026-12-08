# Valaxy Theme MEI

Source workspace of [`valaxy-theme-mei`](./theme/README.md), a [Valaxy](https://valaxy.site) theme that treats a personal site as three aspects of one thing, drawn as a triangle of Matter, Energy and Information: projects, résumé and blog. Supports Valaxy 1.0.0-rc.14, Vue 3 and Vite 8. Requires Node.js 22.12+ and pnpm 12.

Using the theme in a blog: see [theme/README.md](./theme/README.md) for installation and every option.

## Develop

```bash
pnpm install
pnpm dev        # demo blog with the workspace theme
pnpm docs:dev   # theme documentation
```

## Workspace

- `theme/`: the distributable package, with components, layouts, styles, typed configuration and setup.
- `docs/`: a Press documentation site for the theme, with local search and guide pages.
- `demo/`: a real blog using `valaxy-theme-mei` through `workspace:*`.
- `AGENTS.md`: authoring guidance for coding assistants.

`scripts/init-theme.mjs` (`pnpm theme:init`) comes from the [Valaxy theme starter](https://github.com/valaxyjs/valaxy-theme-starter) this workspace was created from; it only runs on an unrenamed starter and does nothing here.

## Validate and package

```bash
pnpm lint        # ESLint, Vue and formatting checks
pnpm build       # SSG demo and docs builds; also generates declarations
pnpm docs:dev    # develop theme documentation
pnpm build:site  # assemble demo at / and docs at /docs/ in dist/
pnpm typecheck   # Vue/TypeScript checks (run build first in a fresh checkout)
pnpm check       # all checks, including initializer tests
pnpm pack:theme  # writes a source-distributed .tgz under artifacts/
```

Also inspect the homepage and a long article in desktop/mobile browsers, keyboard navigation and both color schemes. Check a non-root Vite `base` for subdirectory hosting. Before release, install the `.tgz` in a fresh Valaxy blog and build it: a workspace build alone does not prove package portability.

## Publish when ready

The first release is published by hand: review the package metadata and the packed archive, then run `pnpm --dir theme publish --access public --no-git-checks --registry https://registry.npmjs.org/` with your own npm credentials (name the official registry if your default is a mirror). After that, releases come from the tag-triggered workflow, which checks that the tag matches `theme/package.json`, runs `pnpm check`, packs the theme and publishes it with npm [trusted publishing](https://docs.npmjs.com/trusted-publishers): on the package's npm settings page add a GitHub Actions publisher for this repository and `release.yml` and allow `npm publish`. No token is stored. Bump `theme/package.json`, commit, then push a matching tag (`v0.1.1`); `pnpm release` runs the version helper that does this, so review its Git actions before accepting them.

CI exposes independent `lint` and `typecheck` jobs, plus Linux and Windows build/package checks on Node 22. `pnpm check` remains the local shortcut for all checks. The Pages workflow builds on pushes to `main` or manual dispatch and publishes the combined `dist` (demo at `/`, docs at `/docs/`) to `gh-pages`. In GitHub Pages settings, select **Deploy from a branch**, then **gh-pages / (root)**. Set the demo Vite base and site URL for your hosting path, and add `demo/public/CNAME` if you use a custom domain.

## License

MIT © 2022 云游君, 2026 chldu2000. The starter's original layout draws inspiration from [vuejs/blog](https://github.com/vuejs/blog) and [tailwind-nextjs-starter-blog](https://github.com/timlrx/tailwind-nextjs-starter-blog).

## Theme documentation

Keep installation, theme options, examples and upgrade notes in `docs/pages/`. Link to the Valaxy website for common framework instructions. Set the demo and docs site URLs before deploying; the placeholder domain is `example.com`. For subdirectory hosting, set the docs Vite base to the demo base followed by `docs/`. The documentation workspace is private and is not included in the theme package.

Valaxy and Press `1.0.0-rc.14` include the documentation and local-search fixes used here. The workspace consumes their published packages directly and does not require compatibility patches.

The documentation keeps one set of English content URLs and includes both English and Chinese interface translations. This preserves the language preference shared with the demo without creating duplicate `/zh/` documentation pages.
