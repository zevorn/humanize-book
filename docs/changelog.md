# 更新日志（Changelog）

本页按大版本与阶段性迭代记录《Humanize Book》的每次结构调整、新增内容、术语校准与精简淘汰事项。按照[写在前面](/chapters/00-preface)的约定，全书预计每两个月左右迭代更新一轮，每次发布的独立变更均单独记为一节。

---

## v2.0.0（2026-12-01）

从 2026 年 8 月的单文件社区编年史，整体重构为覆盖 **Humanize 1 → Humanize 2.0 → Flow 科学 → Humanize NEXT → 2026 年秋末至冬初社区共识** 的双轨开源电子书，并全面校准为作者第一人称平实口语工程风格。

### 新增内容
- **双轨电子书站点架构**：引入 `VitePress` 与 `vitepress-plugin-mermaid`，配置左侧分章导航、右侧目录大纲、本地全文搜索、深浅色外观切换与 GitHub Pages 自动构建发布。
- **正文扩展至写在前面 + 九章 + 双附录**：
  - [写在前面｜从单次对话走向 Agent Flow](/chapters/00-preface)：阐明项目规模放大后单次 Prompt 对话的四重制约、走向 Agent Flow 的目标与两月迭代精简原则。
  - [第三章｜Humanize 2.0：统一 Agent Flow 运行时与实战](/chapters/03-humanize-2-runtime)：完整拆解 `humanfia/humanize`（`hmz`）四层架构、核心词表、从 118 个胶水文件压缩至 7 个文件的减法实践、13 款原生 CLI 五步实战代码与四大前沿领域实绩（含 `QDA`）。
  - [第四章｜Flow 科学：Agent 的管理学与五大实证规律](/chapters/04-flow-science)：补充任务六类数学归约、六大消融维度与五大实证规律（四基准消融、异构多样性、Git/PR 实测门控并行、渐进目标与 `fixed_interrupt`、长程思考预算缩水 29.8% 到 45.0%）。
  - [第五章｜把 Human 接回 Loop](/chapters/05-human-in-the-loop)：将既有 `Coach Mode`、`Monitor Loop`、`Arch / PM / Audit` 与 Humanize 2.0 原生原语 `Outworlder` 和 `Ai-chan` 衔接成完整演进脉络。
  - [第六章｜Humanize NEXT：迈向大规模可扩展 Flow 基础设施](/chapters/06-humanize-next)：新增四大系统级需求、`Exomyth` 火焰图、`CogAnchor` 跨环境会话迁移、`Fence` 沙箱与单机 194 并发，以及 `Humanize-Prover` 四维挂谷猜想（峰值 141 并发、40.6 小时、138 万行 Lean、提速约 94 倍）案例研究。
  - [第七章｜多模型分化与异构分工](/chapters/07-model-differentiation)：拆解 `Opus 5.5` 吞吐跃迁与三道边界、`GPT-6 Astra` / `GPT-6.2` 限速与过度防御及红石电路反转、`Gemini 4 Neon` 口碑逆转与 `Antigravity` 合规边界、国产高速阵营及 RPG 式角色分工表。
  - [第八章｜编程范式转向、上下文治理与形式化门禁](/chapters/08-paradigm-context-and-formal-gates)：梳理从完美 Spec 先行转向 `Manual Coding` / `Reference Coding` 与中间层契约防线、“β 淀粉样蛋白”与自动 Memory 边界、50 行 `AGENTS.md` 与被动式 Wiki 索引，以及 Lean 0.5 秒查错、`Proof Factory` 与 `lean spec coding`。
  - [第九章｜算力经济学、基础设施演进与多 Agent 拓扑](/chapters/09-economics-infra-and-topologies)：分析 `1:1` 到 `100:1` 沙箱成本倒挂、KV Cache 与瓶颈三次迁移，`hmz` 的四项生产演进（CoW、独立 `Service` 层、`#477`、`Humanize Desktop 0.3.0`），三条尚未收敛的多 Agent 实用拓扑，以及按任务选 Flow 速查表。
  - [附录 A](/appendix/a-resources) 与 [附录 B](/appendix/b-errata-and-archive)：汇总 13 个官方仓库、6 篇核心论文、演讲与播客资源，以及版本承接与术语勘误表。
- **全新[《社区故事》](/stories/)（五辑，共 26 篇）**：将 2026 年 3 月至 12 月 1 日社群里的实验高光、架构争论、踩坑翻车与开源发布动态改写为 26 篇独立纪事，并与各章节双向互链。
- **配齐 23 张全英文矢量 SVG 图表与新增 3 份一手核查档案**：覆盖第一至九章架构与实证数据图，补齐 `materials/research/08`、`09`、`10` 三份一手核查底稿。

### 结构与风格变更
- 根目录 `README.md` 转型为仓库封面、大版本演进摘要与全书分章/分辑直达入口。
- 厘清 5 月 `h2-dev` HTML PoC、6 月 `oh-my-humanize`（10 月 5 日归档）与 7 月起步的正式 Humanize 2.0（`humanfia/humanize`）三者的真实承接关系。
- 全书正文按作者口述样本校准为平实连贯的口语工程风格，统一 `Human` 与 `Coding 任务` 术语，清零破折号、黑话与浮夸修辞，并将史料边界收进章末折叠区与附录 B；核心成员实名呈现，普通群友匿名角色化。

### 精简与移除
- 移除过时的旧版 H2/H3 路线图，替换为覆盖 2026 年全年架构减法与 Humanize NEXT 的新版演进图。
- 剥离穿插在正文中的防御性考据免责段与本机绝对路径。

---

## v1.0.0（2026-08-05 至 2026-09-09）

《Humanize Book》初版发布，以仓库根目录单文件 `README.md` 形式记录 2026 年 1 月至 8 月 5 日 Humanize 社群的早期演进与一手核查。

### 主要内容
- 完成序言、四章正文（Humanize 诞生、从一条 Loop 到一门 Flow、让 Human 跟上 Agent、Harness 成为一种方法）与附录 A。
- 建立 `materials/` 目录，归档 2026 年 3 至 7 月高召回脱敏群聊语料、关键节点导览、引用链接索引、00 至 07 与 99 号一手核查稿及 11 份初版图表。
- 2026 年 8 月 6 日至 9 月 9 日完成社区案例增补、Arch / PM / Audit 流程图补录、初版 `Human` 术语统一与段落重排。
