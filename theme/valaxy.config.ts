import type { MdAfterRenderContext } from 'valaxy'
import type { ThemeConfig } from './types'
import { defineTheme } from 'valaxy'
import { hasBody, projectLayoutOf } from './composables/project'
import { defaultThemeConfig, generateSafelist, themePlugin } from './node'

export default defineTheme<ThemeConfig>((options) => {
  const themeConfig = options.config.themeConfig as ThemeConfig
  return {
    themeConfig: defaultThemeConfig,
    vite: {
      plugins: [themePlugin(options)],
    },
    unocss: {
      safelist: generateSafelist(themeConfig),
    },
    hooks: {
      // Pages under the Matter link are projects, as pages under /posts are
      // posts: the link itself gets `layout: projects`, the pages under it
      // `layout: project`, unless their frontmatter names another layout.
      // A project without body text has no page worth opening; its tile then
      // leads to its `link` instead (`meta.projectBody`).
      'md:afterRender': ({ route, data, content }: MdAfterRenderContext) => {
        const base = themeConfig?.field?.matter?.link ?? defaultThemeConfig.field.matter.link
        const layout = data.layout ?? projectLayoutOf(route.fullPath, base)
        if (!data.layout && layout)
          route.addToMeta({ layout })
        if (layout === 'project')
          route.addToMeta({ projectBody: hasBody(content) })
      },
    },
  }
})
