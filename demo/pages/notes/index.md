---
title: Dev Notes
zone: information
---

开发这个主题时随手记下的东西。点开一条看详情。

::: details 2026-12-20 · 页面用 name.md 还是 name/index.md
两种写法生成的路由相同：`about.md` 和 `about/index.md` 都是 `/about`。

有子页面的路由用 `name/index.md`。如果 `projects.md` 和 `projects/` 同时存在，`projects.md` 会变成父路由，要自己放 `<RouterView>` 才能显示子页面。
:::

::: details 2026-12-20 · 光谱组件停掉空闲帧
首页空闲时主线程也一直很忙，移动指针或滚动就会占满。

- 去掉无限循环的 `mei-wobble` 动画。它改的是一个会继承的自定义属性，每一帧都要重算约 3000 个节点的样式。
- 分光跟随页面运动时，改为直接写每一层的内联 `translate`，不再改根元素上的 `--mei-motion-x/y`。`translate` 不会继承，只有这几层需要重算。

空闲时主线程占用从占满降到约 0.1%，移动指针时降到约 28%。
:::

::: details 2026-12-20 · 点阵三角标记
十个点排成四行。三个角分别是 Matter、Energy、Information 的颜色，中间的点代表 Existence。

页脚图标默认就是这个标记，悬停时分成七种波长。favicon 放在 `assets/` 里供博客自行复制，主题不会去设置 `siteConfig.favicon`。
:::

暂时就这些。
