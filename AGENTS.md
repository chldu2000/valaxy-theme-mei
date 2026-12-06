# Theme workspace

This repository contains a source-distributed Valaxy theme in `theme/` and its real consumer in `demo/`. Use pnpm and Vue 3 `<script setup lang="ts">`.

- Start a new theme with `pnpm theme:init <name> --owner <github-owner>`, then `pnpm install`. This updates package references, config and the Starter component namespace. It does not create repositories or publish packages.
- Confirm APIs against the installed Valaxy exports/types. Put theme defaults in `theme/valaxy.config.ts`, runtime composables in `theme/client`, types in `theme/types`, and browser setup in `theme/setup`.
- Preserve the `ValaxyMain` → `ValaxyMd` rendering contract and the RouterView/slot layout flow. Keep SSR free of unguarded browser globals.
- The homepage comes from `theme/pages/index.vue`. Use `usePostList()` to read actual content. Keep Markdown and package dependencies portable; never use absolute paths or links to a developer checkout.
- Run `pnpm check`; inspect home, post and default pages in desktop/mobile browsers, including keyboard focus and light/dark appearance. `pnpm pack:theme` produces a distributable source package.
- Update README and demo configuration when changing theme options. Keep package publication and GitHub deployment separate from local generation.
- Use Conventional Commits for commits and PR titles.

## Browser checks

Headless Edge instances that were never closed once used up all CPU and memory and froze the machine. Each measurement script launched its own Edge and closed it only at the end, so errors and interrupted commands skipped the cleanup.

- Use the existing browser tools (the built-in browser or Claude in Chrome) for page inspection. Write a script that launches a browser only when those tools cannot take the measurement.
- A script launches at most one browser and reuses it for every page and viewport. Give it a unique `--user-data-dir`. In `try/finally`, and on exit and signals, kill every `msedge.exe` whose command line contains that directory. `taskkill /T /PID` on the spawned PID is not enough: `msedge.exe` hands off to a new browser process and exits, so the real browser survives. Give the script an overall timeout so it cannot hang.
- If a launch or CDP connection fails, kill that browser before you retry. Never start a second browser while the first may still be running. Never launch browsers from parallel or background loops.
- Before and after each browser run, check for leftovers and kill them: `Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object CommandLine -match '--headless'`. Also delete the temporary `--user-data-dir` folders the script created.

The shared AI authoring skill is `valaxy-theme` in https://github.com/YunYouJun/valaxy/tree/main/skills/valaxy-theme. A UI library or visual reference is optional and must not replace the requested style.
