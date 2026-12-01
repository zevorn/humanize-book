# 更新日志（Changelog）

本文件按大版本与阶段性迭代记录《Humanize Book》的每次结构调整、新增内容、术语校准与精简淘汰事项。按照[写在前面](docs/chapters/00-preface.md)的约定，全书预计每两个月左右迭代更新一轮，每次发布的独立变更均单独记为一节。

---

## [v2.0.0] 2026-12-01

从 2026 年 8 月的单文件社区编年史，整体重构为覆盖 **Humanize 1 → Humanize 2.0 → Flow 科学 → Humanize NEXT → 2026 年秋末至冬初社区共识** 的双轨开源电子书，并全面校准为作者第一人称平实口语工程风格。

### 新增内容
- **双轨电子书站点架构**：引入 `VitePress` 与 `vitepress-plugin-mermaid`，配置左侧分章导航、右侧目录大纲、本地全文搜索、深浅色外观切换与 GitHub Pages 自动构建工作流（`.github/workflows/deploy-docs.yml`）。
- **正文扩展至写在前面 + 九章 + 双附录**：
  - [写在前面｜从单次对话走向 Agent Flow](docs/chapters/00-preface.md)：阐明项目规模放大后单次 Prompt 对话的四重制约、走向 Agent Flow 的目标与两月迭代精简原则。
  - [第三章｜Humanize 2.0：统一 Agent Flow 运行时与实战](docs/chapters/03-humanize-2-runtime.md)：完整拆解 `humanfia/humanize`（`hmz`）三层架构、核心词表（`Flow`、`Flowverse`、`Epic`、`Nous`、`Daemon`、`Outworlder`、`Ai-chan`）、从 118 个胶水文件压缩至 7 个文件的减法实践、13 款原生 CLI 五步实战代码与四大前沿领域实绩（含 `QDA`）。
  - [第四章｜Flow 科学：Agent 的管理学与五大实证规律](docs/chapters/04-flow-science.md)：补充任务六类数学归约、六大消融维度与五大实证规律（四基准消融、异构多样性、Git/PR 实测门控并行、渐进目标与 `fixed_interrupt`、6 款模型长程思考预算缩水 29.8% 到 45.0%）。
  - [第五章｜把 Human 接回 Loop](docs/chapters/05-human-in-the-loop.md)：将既有 `Coach Mode`、`Monitor Loop`、`Arch / PM / Audit` 与 Humanize 2.0 原生原语 `Outworlder`（附真实异步 Python 示例）和 `Ai-chan` 衔接成完整演进脉络。
  - [第六章｜Humanize NEXT：迈向大规模可扩展 Flow 基础设施](docs/chapters/06-humanize-next.md)：新增四大系统级需求、`Exomyth` 火焰图（50,000 span）、`CogAnchor` 跨环境会话迁移、`Fence` 沙箱与单机 194 并发，以及 `Humanize-Prover` 四维挂谷猜想（峰值 141 并发、40.6 小时、138 万行 Lean、提速约 94 倍）案例研究。
  - [第七章｜多模型分化与异构分工](docs/chapters/07-model-differentiation.md)：拆解 `Opus 5.5` 吞吐跃迁与三道边界、`GPT-6 Astra` / `GPT-6.2` 限速与过度防御及红石电路反转、`Gemini 4 Neon` 口碑逆转与 `Antigravity` 合规边界、国产高速阵营及 RPG 式角色分工表。
  - [第八章｜编程范式转向、上下文治理与形式化门禁](docs/chapters/08-paradigm-context-and-formal-gates.md)：梳理从完美 Spec 先行转向 `Manual Coding` / `Reference Coding` 与中间层契约防线、“β 淀粉样蛋白”与自动 Memory 边界、50 行 `AGENTS.md` 与被动式 Wiki 索引，以及 Lean 0.5 秒查错、`Proof Factory` 与 `lean spec coding`。
  - [第九章｜算力经济学、基础设施演进与多 Agent 拓扑](docs/chapters/09-economics-infra-and-topologies.md)：分析 `1:1` 到 `100:1` 沙箱成本倒挂、KV Cache 与瓶颈三次迁移，`hmz` 的四项生产演进（CoW、独立 `Service` 层、`#465`、`Humanize Desktop 0.3.0`），三条尚未收敛的多 Agent 实用拓扑，以及按任务选 Flow 速查表。
  - [附录 A](docs/appendix/a-resources.md) 与 [附录 B](docs/appendix/b-errata-and-archive.md)：汇总 13 个官方仓库、6 篇核心论文、演讲与播客资源，以及版本承接与术语勘误表。
- **全新《社区故事》（五辑，共 26 篇）**：将 2026 年 3 月至 12 月 1 日社群里的实验高光、架构争论、踩坑翻车与开源发布动态改写为 26 篇独立纪事（[docs/stories/index.md](docs/stories/index.md)），并与各章节双向互链。
- **新增 10 张矢量 SVG 图表与 3 份一手核查档案**：新增 `00-vliw-progression.svg` 至 `06-humanize-prover-kakeya.svg` 共 10 张架构与实证数据图；新增 `materials/research/08`、`09`、`10` 三份 2026 年 8 至 12 月一手核查底稿。

### 结构与风格变更
- **根目录 [README.md](README.md) 转型**：由 94 KB 单文件正文重构为仓库封面、大版本演进摘要与全书分章/分辑直达入口。
- **版本号边界统一**：厘清 5 月 `h2-dev` HTML PoC、6 月 `oh-my-humanize`（10 月 5 日归档）与 7 月起步的正式 Humanize 2.0（`humanfia/humanize`）三者的真实承接关系。
- **文风与术语全面校准**：
  - 全书正文按作者口述样本重写为平实、连贯、保留口语连接词与因果过渡的工程讲述风格；
  - 统一使用 `Human`（替代角色主语的“人 / 人类 / 人工”且不拆坏汉语固定词）与 `Coding 任务`；
  - 清除所有中文破折号与长短横杠、行业黑话与浮夸修辞，并将史料边界说明统一收进章末折叠区与附录 B；
  - 执行分级署名：核心关键成员刘思皓（Sihao Liu）、朱力耕（Ligeng Zhu）、张子健（Zijian Zhang）、泽文（Chao Liu）及公开嘉宾/论文作者实名呈现，普通群聊参与者全部匿名角色化。

### 精简与移除
- 从公开阅读主线中移除过时的旧版 H2/H3 路线示意图（`05` 与 `08`），替换为覆盖 2026 年全年架构减法与 Humanize NEXT 的新版演进图。
- 将分散在正文中的大量防御性考据免责段与本机绝对路径彻底剥离，保持正文叙事连贯。

---

## [v1.0.0] 2026-08-05 至 2026-09-09

《Humanize Book》初版发布，以仓库根目录单文件 `README.md` 形式记录 2026 年 1 月至 8 月 5 日 Humanize 社群的早期演进与一手核查。

### 主要内容
- **正文初版（序言 + 四章 + 附录 A）**：
  - 第一章《Humanize 的诞生》：记录 `GAAC` 到 `PolyArch/humanize` `v1.0.0`、`gem5 PR #2969`、`tcg-rs` / `Machina`、`cosim-gpu`、PPT 复核、控制论视角、Subagent 与 Agent Teams 争论及 Judgement Engineering。
  - 第二章《从一条 Loop 到一门 Flow》：记录 RLCR 长尾收敛与 PID 类比（PR #81）、`1.16` / `1.17` 收官、4 至 5 月模型换挡、`humz / hcc / hvm` 与 `h2-dev` HTML PoC、Codex `/goal` 与 Claude Code Dynamic Workflows。
  - 第三章《让 Human 跟上 Agent》：记录认知负荷与 Human Harness、Coach Mode（PR #159）与开源 Skills 工具箱、转向 `Oh My Pi` 重建 `oh-my-humanize`、Monitor Loop、九个内置 Flow 撤回与 80 小时门槛，以及 KDA 算子实践。
  - 第四章《Harness 成为一种方法》：记录 GPT-5.6、Kimi K3 与 Bare Pi、Arch / PM / Audit 协作、DeepSeek-V4-Flash-0731、动态主义与组合主义及协作效率概念曲线。
- **研究档案与图表基础**：建立 `materials/` 目录，归档 2026 年 3 至 7 月高召回脱敏群聊语料、关键节点导览、引用链接索引、00 至 07 与 99 号一手核查稿及 11 份初版图表。
- **初版后期修订（2026-08-06 至 2026-09-09）**：补充 Arch / PM / Audit 流程图与社区资料核查，收紧 Coach Mode 与 OMP 章节，并在 2026 年 9 月 8 日至 9 日完成初版 `Human` 术语替换与段落重排。
