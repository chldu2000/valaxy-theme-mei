---
title: 书架
layout: list
zone: information
list:
  style: shelf
  encode:
    width: size
    density: { field: rating, domain: [1, 5], unit: ' ★' }
  items:
    - title: 信息简史
      by: 詹姆斯·格雷克
      date: 2026-10
      now: true
      progress: 0.42
      size: 520
      note: 从鼓语讲到香农，这一章刚读到熵。
    - title: 看不见的城市
      by: 伊塔洛·卡尔维诺
      date: 2026-12-02
      now: true
      progress: 0.15
      size: 180
    - title: 生命是什么
      by: 埃尔温·薛定谔
      date: 2026-11
      size: 160
      rating: 5
      note: 负熵那一章值得反复读。
    - title: 费曼物理学讲义 · 第一卷
      by: 理查德·费曼
      date: 2026-06
      size: 760
      rating: 5
    - title: 哥德尔、艾舍尔、巴赫
      by: 侯世达
      date: 2025-11
      size: 880
      rating: 4
    - title: 万物理论
      by: 史蒂芬·霍金
      date: 2025-03
      size: 200
      rating: 2
    - title: 控制论
      by: 诺伯特·维纳
      date: 2024-08
      size: 240
      rating: 3
    - title: 三体
      by: 刘慈欣
      date: 2022-05
      size: 1200
      rating: 4
    - title: 时间简史
      by: 史蒂芬·霍金
      date: 2019-09
      size: 230
      rating: 3
---

示例数据。这一页用书脊画法，宽度表示页数，点的疏密表示评分（不是时间）。
