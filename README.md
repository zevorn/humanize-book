# Humanize Book

> 从单一循环到统一 Agent Flow 运行时、Flow 科学与大规模协作基础设施的一线工程实录。

在线电子书（VitePress）：[zevorn.github.io/humanize-book](https://zevorn.github.io/humanize-book/) · 完整版本变更：[CHANGELOG.md](CHANGELOG.md) · 一手核查与研究底稿：[materials/README.md](materials/README.md)

2026 年 3 月，我加入 Humanize 社群，一路亲历它从刘思皓（Sihao Liu）的 `PolyArch/humanize` 固定循环起步，历经 HTML Cartridge PoC、`oh-my-humanize`、Coach Mode、Monitor Loop 等一连串试错与大减法，最终在朱力耕（Ligeng Zhu）、刘思皓（Sihao Liu）、张子健（Zijian Zhang）与社区贡献者的协同下收束为统一 Agent Flow 运行时 `humanfia/humanize`（`hmz`），催生出 **Flow 科学**，并迈向 **Humanize NEXT** 大规模并发基础设施。

本书按双轨展开：一条是面向工程实践与架构机制的 **技术正篇（序言 + 九章 + 双附录）**，另一条是把 2026 年 3 月至 12 月群聊高光、架构争吵与真实翻车全部重写的 **《社区故事集》（26 篇关键节点纪事，分五辑）**。

```mermaid
flowchart LR
    A["Humanize 1 双范式<br/>(2026.01 至 2026.04)<br/>RLCR 约束满足 + Flame-Chase 最优化"] --> B["探索与架构减法<br/>(2026.04 至 2026.07)<br/>h2-dev HTML PoC / oh-my-humanize /<br/>Coach Mode / Monitor Loop / 模型内化冲击"]
    B --> C["Humanize 2.0 统一运行时<br/>(2026.07 至 2026.11)<br/>hmz 异步 Python + 13 款原生 CLI +<br/>Flowverse + Outworlder + Ai-chan"]
    C --> D["Flow 科学<br/>(2026.08 至 2026.11)<br/>数学归约 + 六维消融 + 五大实证规律"]
    D --> E["Humanize NEXT 与生态新常态<br/>(2026.09 至 未来)<br/>Exomyth / CogAnchor / Fence /<br/>Humanize-Prover 141 并发 → 百万级设施"]
```

---

## 大版本演进与变更摘要

按照每两个月左右迭代一轮的维护节奏，仓库在 [CHANGELOG.md](CHANGELOG.md) 中逐版记录每个版本的独立变更。各主要大版本之间的核心变化如下：

| 版本 | 发布日期 | 覆盖时间窗 | 核心形态与主要变更 |
| --- | --- | --- | --- |
| **`v2.0.0`** | 2026-12-01 | 2026 年 1 月至 12 月 1 日 | 从单文件重构为 **VitePress 双轨电子书 + GitHub Pages 自动部署**；正篇扩充至 **序言 + 九章 + 双附录**，完整补齐 Humanize 2.0（`hmz`）、Flow 科学五大实证规律、`Outworlder` / `Ai-chan`、Humanize NEXT（`Exomyth` / `CogAnchor` / `Humanize-Prover`），以及多模型分化、编程范式与上下文治理、形式化门禁、算力经济学与多 Agent 拓扑三章；全新重写 **五辑 26 篇《社区故事集》**；新增 10 张矢量 SVG 图表与 08 至 10 号一手核查稿；全文统一为作者平实口语工程风格与 `Human` / `Coding 任务` 术语规范。 |
| **`v1.0.0`** | 2026-08-05 至 09-09 | 2026 年 1 月至 8 月 5 日 | 仓库根目录单文件 `README.md` 初版（序言 + 四章 + 附录 A），聚焦 `PolyArch/humanize`（Humanize 1.0）、`h2-dev` HTML PoC、`oh-my-humanize`、Coach Mode、Monitor Loop 与 Harness 方法论，配套 `materials/` 初版史料档案与 11 份图表。 |

---

## 技术正篇目录

| 章节 | 核心主题 | 在线 / 仓库直达 |
| --- | --- | --- |
| **序言** | 从单次对话走向 Agent Flow（规模化工程的四重制约、本书定位与两月迭代机制） | [docs/chapters/00-preface.md](docs/chapters/00-preface.md) |
| **第一章** | Humanize 1：从 Vibe Coding 到双范式演进（RLCR、控制论、Judgement Engineering、长尾打地鼠与 Flame-Chase） | [docs/chapters/01-humanize-1.md](docs/chapters/01-humanize-1.md) |
| **第二章** | 通往 2.0 的弯路、模型换挡与大减法（HTML PoC、`oh-my-humanize`、`/goal`、Dynamic Workflows 与 10 月归档收束） | [docs/chapters/02-road-to-runtime.md](docs/chapters/02-road-to-runtime.md) |
| **第三章** | Humanize 2.0：统一 Agent Flow 运行时与实战（三层架构、核心词表、118→7 文件、五步上手与四大前沿领域实绩） | [docs/chapters/03-humanize-2-runtime.md](docs/chapters/03-humanize-2-runtime.md) |
| **第四章** | Flow 科学：Agent 的管理学与五大实证规律（六类数学归约、多样性、Git/PR 门控、渐进目标与思考预算缩水） | [docs/chapters/04-flow-science.md](docs/chapters/04-flow-science.md) |
| **第五章** | 把 Human 接回 Loop：从 Human Harness 到 Outworlder 与 Ai-chan（认知债、PR #159、Monitor Loop、Arch / PM / Audit 与运行时一等原语） | [docs/chapters/05-human-in-the-loop.md](docs/chapters/05-human-in-the-loop.md) |
| **第六章** | Humanize NEXT：迈向大规模可扩展 Flow 基础设施（四大系统需求、Exomyth、CogAnchor、Fence 与四维挂谷猜想 94× 加速） | [docs/chapters/06-humanize-next.md](docs/chapters/06-humanize-next.md) |
| **第七章** | 多模型分化与异构分工（`Opus 5.5` 吞吐与三道边界、`GPT-6` 限速与过度防御、`Gemini 4 Neon` 逆转与 `Antigravity` 红线、国产高速阵营与 RPG 属性表） | [docs/chapters/07-model-differentiation.md](docs/chapters/07-model-differentiation.md) |
| **第八章** | 编程范式转向、上下文治理与形式化门禁（`Manual Coding` / `Reference Coding`、中间层契约、“β 淀粉样蛋白”、50 行 `AGENTS.md`、被动式 Wiki 索引与 `Proof Factory`） | [docs/chapters/08-paradigm-context-and-formal-gates.md](docs/chapters/08-paradigm-context-and-formal-gates.md) |
| **第九章** | 算力经济学、基础设施演进与多 Agent 拓扑（`1:1` 到 `100:1` 成本倒挂、KV Cache、瓶颈三次迁移、`hmz` 四项演进与 `Service` 层、三条并行拓扑与按任务选 Flow 速查表） | [docs/chapters/09-economics-infra-and-topologies.md](docs/chapters/09-economics-infra-and-topologies.md) |
| **附录 A** | 论文、仓库与实践资源索引（6 篇论文、13 个官方仓库、公开演讲与播客、社区实践与 Skills） | [docs/appendix/a-resources.md](docs/appendix/a-resources.md) |
| **附录 B** | 史料核查与版本勘误表（版本承接关系、术语勘误、三层证据与实名脱敏标准） | [docs/appendix/b-errata-and-archive.md](docs/appendix/b-errata-and-archive.md) |

---

## 社区故事集目录（26 篇关键节点纪事，分五辑）

总览入口：[docs/stories/index.md](docs/stories/index.md)

### 第一辑｜凌晨终端与减法哲学（2026 年 3 月至 4 月中旬）
- [01｜凌晨零点编译 tmux 3.6a：自己 PUA 自己与“国际象棋 Pre-move”](docs/stories/01-premove-and-tmux.md)
- [02｜“干活的小兵不需要沟通”：22 个 Agent 狂奔 3.5 小时之后](docs/stories/02-no-talking-soldiers.md)
- [03｜在星巴克刷 Agent 看板，顺手治好歪斜的 PPT 箭头](docs/stories/03-starbucks-and-ppt.md)
- [04｜砍掉 60 个 Agent 之后，只留下两条线](docs/stories/04-cutting-sixty-agents.md)
- [05｜哄 Codex 放行的 80% 时间：长尾打地鼠与土法 PID](docs/stories/05-long-tail-and-pid.md)

### 第二辑｜造语言、撞模型墙与“小镇做题家”（2026 年 4 月下旬至 5 月）
- [06｜七天造出编译器与 AgentVM，然后被一句反问浇醒](docs/stories/06-compiler-and-dsl-debate.md)
- [07｜`/goal` 上线那一夜：从欢呼到 Worktree 越狱翻车](docs/stories/07-goal-night-and-worktree.md)
- [08｜“明天全世界的 AI 都消失，你还能修 Bug 吗？”](docs/stories/08-when-ai-vanishes.md)
- [09｜`omp is soooooo good` 与“最怕的就是大家都太快了”](docs/stories/09-omp-and-too-fast.md)

### 第三辑｜手机监工、错题本与 80 小时门槛（2026 年 6 月）
- [10｜“感受时间流逝的痛苦”：手机上同时管十条 Monitor Loop](docs/stories/10-ten-monitor-loops.md)
- [11｜被亲手删掉的错题本：巨量性能提升往往藏在失败旁边](docs/stories/11-deleted-mistake-notebook.md)
- [12｜热修改一夜回撤，九个内置 Flow 上线两天全部下架](docs/stories/12-eighty-hour-gate.md)
- [13｜“龙虾”退潮之后，大家重新发现了底下的极简 Pi](docs/stories/13-lobster-and-bare-pi.md)

### 第四辑｜101 并发失控、裸 Pi 与 2.0 刷榜（2026 年 7 月至 11 月）
- [14｜101 个子 Agent 打爆进程，以及“说好的不需要 Harness 呢”](docs/stories/14-101-subagents-and-compaction.md)
- [15｜三个主 Session 开大会：Arch、PM 与 Audit 的“会议缺陷”](docs/stories/15-arch-pm-audit-meeting.md)
- [16｜星舰、裸 Pi、一夜删掉一万行与“搞成填空题”](docs/stories/16-starship-and-fill-in-blank.md)
- [17｜从 118 个胶水文件砍到 7 个文件：2.0 换道与 864 周期刷榜之夜](docs/stories/17-from-118-to-7-and-864-cycles.md)
- [18｜把 Human 请回 Flow 里当节点：141 并发四维挂谷与 MFCP 现场交锋](docs/stories/18-outworlder-and-mfcp.md)

### 第五辑｜秋末冬初的众生相（2026 年 9 月至 12 月 1 日）
- [19｜“我们减少了额度，但降低了速率”：Opus 5.5 十天大迁徙与全群复读之夜](docs/stories/19-opus55-migration-and-rate-cut.md)
- [20｜“大部分编排工作流，都是对 Git 的拙劣模仿”：0.5 秒 Lean 抓 Bug 与无编排器实验](docs/stories/20-git-imitation-and-lean-bug.md)
- [21｜“Astra 流口水”与“祭祀模型”：乱加 Hash 防御的红温现场与红石电路大反转](docs/stories/21-drooling-astra-and-priest-model.md)
- [22｜“肉全都埋在大白饭下面了”：老群友惊现 Desktop 与千播视频引爆关注](docs/stories/22-meat-under-white-rice.md)
- [23｜50 行铁律对决 4,248 行记忆巨无霸：三令五申仍偷跑 10 小时与被动式 Wiki 索引](docs/stories/23-fifty-lines-vs-4248-monster.md)
- [24｜“要是收敛了，hmz 就没有存在必要了”：Gemini 4 Neon 逆转、冒险者公会与月烧 $120k](docs/stories/24-neon-adventurer-guild-and-120k.md)
- [25｜从 `KDA²` 3.4x、一周四篇论文到 1,737 万行证明之夜](docs/stories/25-ligeng-kda2-and-token-maxing.md)
- [26｜两小时网课、`Manual Coding` 与 `hmz` 三个月连续发版](docs/stories/26-zijian-manual-coding-and-hmz-sprint.md)

---

## 本地预览与构建

```bash
pnpm install
pnpm docs:dev    # 本地热更新预览
pnpm docs:build  # 生成静态电子书至 docs/.vitepress/dist
```

仓库配置了 GitHub Actions 工作流 [.github/workflows/deploy-docs.yml](.github/workflows/deploy-docs.yml)，推送至 `main` 分支后自动构建并发布到 GitHub Pages。
