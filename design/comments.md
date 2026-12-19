# 评论系统提案

> 状态：提案（2026-12-19），尚未实现。已实现部分见 `feat(comment)` 提交：Twikoo。

## 现状

- `MeiComment` 只认 Twikoo：检测 `runtimeConfig.addons['valaxy-addon-twikoo']`，渲染 addon 自带、由 Valaxy 全局注册的 `TwikooClient`。主题不依赖任何评论 addon。
- 文章页、项目页的评论在 footer 之后；其他页面走 `ValaxyMain` 的 `comment` 插槽。接近页面末尾才挂载，打印时隐藏。
- 装了别的评论 addon 不会显示。现在的办法：在博客 `components/` 里放同名 `MeiComment.vue` 覆盖，或往默认插槽里放内容。

## 为什么不能“装上就有”

Valaxy 核心只有 `siteConfig.comment.enable` 和 frontmatter 的 `comment`，没有统一的评论提供者接口。各 addon 的入口组件名和挂载方式不同（据 npm 发布包，2026-12-19）：

| addon                 | 版本  | 入口组件       | 挂载要求                                                       |
| --------------------- | ----- | -------------- | -------------------------------------------------------------- |
| `valaxy-addon-twikoo` | 0.0.5 | `TwikooClient` | 自读配置；默认选择器 `.comment #tcomment`，外层要有 `.comment` |
| `valaxy-addon-artalk` | 0.2.1 | `ArtalkClient` | 自读配置；挂到 `#ArtalkComment`                                |
| `valaxy-addon-waline` | 0.2.3 | `WalineClient` | **必须传 `options` prop**（addon 的 options）                  |
| `valaxy-addon-giscus` | 0.2.0 | `GiscusClient` | 自读配置；另带一个 `YunComment.vue` 覆盖，只对 Yun 生效        |

theme-yun 的做法：`YunComment` 写死 waline / twikoo / artalk 名单，每个系统一个包装组件（`YunWaline` 等），装多个时出下拉框切换。

## 提案

1. 把 `theme/composables/use-comment.ts` 的 `COMMENT_ADDONS` 扩成注册表：每项写 addon 包名、组件名、取 props 的函数（Waline 传 `options`）。
2. `MeiComment` 用 `<component :is>` 按注册表渲染，保留 `.comment` 外层和默认插槽。
3. 装了多个系统：默认只显示注册表里的第一个，不做切换器；确有需要再加 `themeConfig.comment.provider` 指定。
4. 样式：Twikoo 已改成发丝线 + 分区色。其余三个先用自带样式（都支持深色模式），逐个看过后再决定要不要统一。
5. 更新 `theme/README.md` 的 Comments 一节和 `docs/pages/guide/configuration.md`。

## TODO

- [ ] 注册表 + `<component :is>` 渲染
- [ ] Artalk：demo 临时接入，确认挂载、深浅色、移动端
- [ ] Waline：同上，确认 `options` 传递和 pageview / 评论数不重复计数
- [ ] Giscus：同上，确认主题跟随深浅色切换
- [ ] 决定是否需要 `themeConfig.comment.provider`
- [ ] 各系统样式是否向 Mei 靠拢
- [ ] Twikoo 访问量（`visitors: true`）接到 `MeiPostMeta`：addon 建议自定义主题调用 `useTwikooVisitors`
- [ ] 文档更新

## 待决定

- 验证 Waline / Artalk 需要可用的服务地址；没有的话只能确认挂载不报错。
- 是否在 demo（mei.afool.top）常驻某个评论系统：会让 demo 访客的评论写入对应服务器。
