<div align="center">

# Humanize Book

**从单一循环到统一 Agent Flow 运行时、Flow 科学与大规模协作基础设施的一线工程实录**

[在线阅读](https://zevorn.github.io/humanize-book/) · [开始阅读正文](docs/chapters/00-preface.md) · [社区故事](docs/stories/index.md) · [更新日志](CHANGELOG.md) · [研究底稿](materials/README.md)

</div>

---

《Humanize Book》记录围绕 Humanize 生态的社区讨论、技术演进、一线工程实践与研究思考，按每两个月左右迭代一轮、持续精简淘汰过时内容的方式维护。全书采用 VitePress 双轨编排，正文按时间序梳理从 Humanize 1.0、Humanize 2.0（`hmz`）、Flow 科学到 Humanize NEXT 与多模型协作的完整脉络，社区故事定格关键节点的真实实验、争论与发版现场。

## 内容入口

| 板块 | 说明 | 入口 |
| --- | --- | --- |
| **正文** | 序言 + 九章，覆盖 Humanize 1 双范式、2.0 统一运行时、Flow 科学、把 Human 接回 Loop、Humanize NEXT、多模型分化、上下文治理、形式化门禁与多 Agent 拓扑 | [序言｜走向 Agent Flow](docs/chapters/00-preface.md) |
| **社区故事** | 五辑共 26 篇关键节点纪事，记录 2026 年 3 月至 12 月社群里的深夜实验、架构争论与发版现场 | [社区故事总览](docs/stories/index.md) |
| **附录与底稿** | 仓库、论文、演讲索引，版本勘误与脱敏一手资料核查档案 | [附录 A](docs/appendix/a-resources.md) · [附录 B](docs/appendix/b-errata-and-archive.md) · [materials](materials/README.md) |
| **更新日志** | 逐版记录大版本之间的结构调整、新增内容与精简事项 | [CHANGELOG.md](CHANGELOG.md) |

## 版本变更摘要

完整记录见 [CHANGELOG.md](CHANGELOG.md)。

| 版本 | 日期 | 主要变化 |
| --- | --- | --- |
| **`v2.0.0`** | 2026-12-01 | 重构为 VitePress 电子书并接入 GitHub Pages 自动部署，前端风格与 [humanfia.ai/humanize](https://humanfia.ai/humanize/) 保持一致；正文扩展至序言 + 九章 + 双附录，新增五辑 26 篇社区故事、10 张矢量 SVG 图表与 08 至 10 号一手核查稿。 |
| **`v1.0.0`** | 2026-08-05 至 09-09 | 单文件 `README.md` 初版（序言 + 四章 + 附录 A），记录 2026 年 1 月至 8 月初 Humanize 1.0、`h2-dev`、`oh-my-humanize`、Coach Mode 与 Monitor Loop 演进，建立 `materials/` 史料归档。 |

## 本地预览

```bash
pnpm install
pnpm docs:dev    # 本地开发预览
pnpm docs:build  # 构建静态站点至 docs/.vitepress/dist
```

推送至 `main` 分支后，[.github/workflows/deploy-docs.yml](.github/workflows/deploy-docs.yml) 会自动构建并部署至 GitHub Pages。

## 致谢

本书的撰写源于开源项目 **Humanize** 及 **Humanfia** 社区持续不断的工程探索与开放分享，特别感谢 **Humanize 1.0** 与 **Humanize 2.0** 的主要作者及核心贡献者：

- **Humanize 1.0**（[`PolyArch/humanize`](https://github.com/PolyArch/humanize)）：[@SihaoLiu](https://github.com/SihaoLiu)（刘思皓）
- **Humanize 2.0**（[`humanfia/humanize`](https://github.com/humanfia/humanize)）：[@futrime](https://github.com/futrime)（张子健）、[@SihaoLiu](https://github.com/SihaoLiu)（刘思皓）、[@Lyken17](https://github.com/Lyken17)（朱力耕）、[@antoinegg1](https://github.com/antoinegg1)（Changye Li）
- 以及所有在 [Humanfia](https://github.com/humanfia) 开源生态和社区讨论中分享实测数据、踩坑经验与代码贡献的朋友们。
