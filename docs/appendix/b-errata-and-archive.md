# 附录 B｜史料核查与版本勘误表

整理 2026 年一整年的群聊、仓库提交与论文时，我把容易混淆的版本号、名称勘误、统计标准边界与公开底稿目录全部拆出来单独收在这里，每条结论均对照 GitHub 提交记录、厂商正式公告、arXiv 预印本与脱敏语料逐项核验。

## 一、版本号与路线演进勘误

Humanize 在 2026 年经历了多次推倒重来，版本名与分支名并不等同于一条线性升级路径。下面先用流程图还原从 `GAAC` 到 `humanfia/humanize` 的实际仓库承接关系：

```mermaid
flowchart LR
  GAAC["SihaoLiu/gaac (Created 2025-12-22)"] --> H1["PolyArch/humanize v1.0.0 (2026-01-12)"]
  H1 --> H1M["main 1.16 (04-30) | dev 1.17.0 (05-01)"]
  H1 --> H2POC["h2-dev HTML PoC v0.1.0 (05-17)"]
  H2POC -.->|"Dropped HTML DSL, pivoted to OMP"| OMH["PolyArch -> humanfia/oh-my-humanize (06-01 / 06-19)"]
  OMH -.->|"Archived 2026-10-05"| HMZ["humanfia/humanize hmz (Created 07-24 | v0.1 to v0.3)"]
  HMZ --> FV["humanfia/flowverse (Created 08-12)"]
  HMZ --> H1F["humanfia/humanize1-flow (H1 in 7 files)"]
```

### 1.1 `PolyArch/humanize` 的 `1.16` 与 `1.17.0`

| 项目 | 可核验事实 | 准确表述边界 |
| --- | --- | --- |
| **`1.16`（主线合并）** | 2026-04-30，[PR #51](https://github.com/PolyArch/humanize/pull/51) 经由 merge commit [`0ec921a`](https://github.com/PolyArch/humanize/commit/0ec921a36b4365df503511c5567bbd3e02db0df5) 合入 `main`。 | 公开默认主线最后一个明确的 Humanize 1.0 合并里程碑。 |
| **`1.17.0`（仅 `dev` 分支）** | 2026-04-21 群聊提出 `1.17.x` 为 H1 最后一条版本线；2026-05-01 `dev` 分支通过提交 [`f4e5721`](https://github.com/PolyArch/humanize/commit/f4e5721e344ef602a77cfb3511ec51b74e387120) 将插件版本升至 `1.17.0`；[PR #159（Coach Mode）](https://github.com/PolyArch/humanize/pull/159) 于 05-13 创建、06-13 合入 `dev`。 | 仓库从未为 `1.17.0` 发布 GitHub Release 或 Git Tag，也未将其合入 `main`。因此将其记为开发线收官标记，保留 `1.16` 为主线最终合并版本的事实。 |

### 1.2 三条“2.0 / 3.0”实现线的真实承接关系

| 阶段与仓库 | 起止时间与关键提交 | 技术形态与运行语义 | 在整体演进中的实际角色 |
| --- | --- | --- | --- |
| **5 月 `h2-dev` HTML PoC**（[`PolyArch/humanize`](https://github.com/PolyArch/humanize/commit/3fccb60c11332fb322a295db0583432416c7cf07)） | 2026-05-17（北京时间）推入过渡分支 `h2-dev`，包版本 `0.1.0`。 | TypeScript MCP Hub、HTML Workflow Runtime、13 种节点、不可变 Artifact 与可变 Board、本地 Dashboard；仅接通 `codex` 与 `claude` 两个后端，未接入 `acpx` 或 Oh My Pi。 | 首次将 Flow 从硬编码脚本抽离为可校验、可观测的独立对象；6 月 16 日复盘放弃用 HTML 充当流程语言。 |
| **6 月 `oh-my-humanize`**（[`humanfia/oh-my-humanize`](https://github.com/humanfia/oh-my-humanize)） | 2026-06-01 从 `can1357/oh-my-pi` 分叉建立 `PolyArch/oh-my-humanize`；06-19 通过 [`04e0229`](https://github.com/PolyArch/oh-my-humanize/commit/04e0229d474b7258f8bf36efd0d86f6036857456) 迁至 `humanfia`；**2026-10-05 归档**。 | 群聊早期称作 “Humanize 3 / agent mutable workflows”。06-12 提交可变运行时，06-13 至 06-14（[`eb78a8e`](https://github.com/PolyArch/oh-my-humanize/commit/eb78a8eacc905434dd340f01a0f1ea8fa5d90276)、[`aaf4642`](https://github.com/humanfia/oh-my-humanize/commit/aaf46428db15a2cfe2b18f9eae9a61827f47d1c1)）将生产语义收紧为不可变冻结与“停止 → 检查点 → 审批 → 重新冻结 → 重启”；06-15 短暂内置 9 个工作流目录，06-17 至 06-18 因暴露缺陷撤回未验证项（[`21e56a0`](https://github.com/humanfia/oh-my-humanize/commit/21e56a0892beeffdab258157860ec9d94f25e378)）。 | 验证了工作流生命周期管理、检查点、冻结与审批门槛，也暴露了在单一终端 Agent 上维护重型分叉的负担；最终随 `humanize-plugin` 一同归档并由 `humanfia/humanize` 取代。 |
| **7 月起的正式 Humanize 2.0**（[`humanfia/humanize`](https://github.com/humanfia/humanize)） | 2026-07-24 建仓（Apache-2.0），08-12 建 [`humanfia/flowverse`](https://github.com/humanfia/flowverse)；正式发布 `v0.1.0`（10-10）、`v0.2.0`（10-17）、`v0.3.0`（11-22）。 | 放弃自造 DSL 与重造底层工具调用循环，改为用原生异步 Python 编排并黑箱调度 13 款原生 CLI（及 `codex app server`）；运行时本体不捆绑 Flow，所有工作流通过 Flowverse 按精确 `commit` 安装；11 月中旬起拆出独立共享构建与缓存的 `Service` 层，`v0.3.0` 引入 `Outworlder`、`Ai-chan` 与桌面端。 | 真正形成长期可维护的统一 Agent Flow 运行时与 Flow 科学实验台；将 `PolyArch/humanize` 的 118 个胶水文件收拢为 `humanize1-flow` 的 7 个文件。 |

### 1.3 其他日期与可见性边界

- **`humanfia/flowjanus`**：2026 年 7 月 25 日群聊曾将其称为最小化 H2 抽象层，当前公开 GitHub 无法访问该仓库，不列入正式版本演进史。
- **7 月底至 8 月初相对日期**：原始群聊 OCR 自 2026 年 7 月 29 日起仅记录“星期三”“昨天”等相对时间标签；全书涉及该窗口的内容均写作“7 月底至 8 月初”，不擅自推断精确日历日。
- **GLM-5.2 发布日差**：智谱官方公告发布于 2026 年 6 月 16 日，群聊标作 6 月 13 至 14 日的位置已出现试用讨论，按提前流传或灰度体验记录。
- **`humanfia/humanize` 子命令与 Issue 边界**：`hmz nous` 子命令尚未进入 `v0.3.0` 发布版，需使用 `main` 分支更新构建；10 月 17 日提交的 `#465` 为请求让后台长任务活过会话的需求与问题反馈，实际修复为 10 月 18 日合入的 `#477`（随 10 月 20 日 `v0.2.1` 发布）；10 月 20 日提交的 `#482`（`builtin.flame_chase` 接力停止缺陷）于当日按 `not planned` 关闭，未合入修复。

## 二、术语与名称勘误表

| 常见误写 / 混淆说法 | 准确名称与事实边界 | 核验依据 |
| --- | --- | --- |
| “龙虾”指 Humanize 或 AutoGPT；`OmniPi` | 群聊中的“龙虾”“小龙虾”一贯指 [`openclaw/openclaw`](https://github.com/openclaw/openclaw)（2025-11 建仓的常驻个人助手），与 2023 年的 AutoGPT 无关。OpenClaw 底层核心为 [`earendil-works/pi`](https://github.com/earendil-works/pi)，在其上扩展的终端编程 Agent 为 [`can1357/oh-my-pi`](https://github.com/can1357/oh-my-pi)（`OMP`），分叉出的工作流实验仓库为 `oh-my-humanize`（`OMH`）。公开仓库与群聊均不存在 `OmniPi`，属于对 `OMP` / `Oh My Pi` 的误记（背景见[故事 13](/stories/13-lobster-and-bare-pi)）。 | `research/00` · `research/03` · `research/04` |
| Claude Code `ultrawork`、`Auto Work`、`Auto Code` | Anthropic 于 2026-05-28 UTC 随 [Claude Opus 4.8](https://www.anthropic.com/news/claude-opus-4-8) 在 [Claude Code `v2.1.154`](https://github.com/anthropics/claude-code/releases/tag/v2.1.154) 推出的功能正式名称为 [**Dynamic Workflows**](https://claude.com/blog/introducing-dynamic-workflows-in-claude-code)（首发为 Research Preview，后转为 GA）。`auto mode` 是官方建议配合的权限模式，`ultracode` 是 `xhigh` 推理档位搭配自动编排的设置。该功能由模型按任务即时生成 JavaScript 编排脚本并交由独立运行时调度子 Agent，与 OMH 探索的运行中图演化分属不同层次（见[第二章](/chapters/02-road-to-runtime)与[故事 09](/stories/09-omp-and-too-fast)）。 | `research/02` · `research/03` |
| “KDA 是 NVIDIA 内部工具” | KDA 最初以 `mit-han-lab/kernel-design-agents` 开源于 **MIT HAN Lab**，后迁移至公开仓库 [`NVlabs/kda`](https://github.com/NVlabs/kda)（2026 年 9 月末 `KDA²` 博客起已使用 `NVlabs/kda`，原 MIT HAN Lab 地址保持 301 重定向），全程面向社区公开开发；竞赛复现仓库 [`mit-han-lab/mlsys2026-flashinfer-contest`](https://github.com/mit-han-lab/mlsys2026-flashinfer-contest) 仍归属 **MIT HAN Lab**。“MLSys 2026 Competition NVIDIA Track” 是公开竞赛的赛道名称（Full-Agent 赛道取得 MoE 第 1、DSA 第 2、GDN 第 3）。社区中有 NVIDIA 工程师参与交流，公开证据无法得出“主要由 NVIDIA 内部使用”的结论。 | `research/03` · `research/08` |
| “Humanize 1.0 已被模型炼化进权重” | 2026 年 5 至 7 月（随 Codex `/goal`、GPT-5.6 `max` / `ultra` 与 Claude Code Dynamic Workflows 发布），社区直观感受到产品默认入口接管了目标续跑、多 Agent 协同与自审。公开证据能核验的是**产品与运行时层能力**（其中 GPT-5.6 `max` 为单 Agent 推理强度、`ultra` 为默认四路并行编排），无法验证模型权重训练细节；7 月 24 日长会话经历五次压缩后偏航六千行的案例也表明，外部检查点与独立验证仍具实用价值（见[故事 14](/stories/14-101-subagents-and-compaction)）。 | `research/04` |
| `Human Awareness Cognitive Load` 为原始社区术语 | 该英文词组并未逐字出现在 2026 年 5 至 7 月的群聊记录或代码中，属于回顾性概括标签。原始一手表述分别是 5 月 9 日的“保证人类知情”“人类掌控度”、5 月 24 日的“人类输出 Token 速度成为瓶颈”、6 月 18 日的 `cognition overload` 以及 7 月 10 日的“瓶颈是人跟不上了”。全书正文统一写作“Human 认知同步负担”（英文可用 `human cognitive synchronization load`，见[第五章](/chapters/05-human-in-the-loop)与[故事 08](/stories/08-when-ai-vanishes)）。 | `research/03` |
| `CBNC`、`Claude Swarm`、`OS3DC`、`matccpook`、`Homelite`、`Cloud Code` | Anthropic C 编译器实验的正式名称为 [`claudes-c-compiler`（CCC）](https://github.com/anthropics/claudes-c-compiler)；Anthropic 多 Agent 协作正式名称为 **Agent Teams**（“Swarm mode”为群聊俗称）；2026-03-28 开源操作系统会议缩写为 [OS2ATC](https://os2atc.cn/)；`Superpowers` 背后团队为 **Prime Radiant**（主要作者 Jesse Vincent）；`grill-me` / `teach` 所在仓库为 [`mattpocock/skills`](https://github.com/mattpocock/skills)；OCR 错字 `Homelite`、`HomeLight`、`Cloud Code` 分别校正为 `Humanize` 与 `Claude Code`。 | `research/01` · `research/04` · `research/06` |
| 将 `PID`、`Flow IR`、`Loop Engine`、`Dynamic Progressive Planning` 视作官方模块名 | `PID` 是 4 月群聊借用的控制论类比（P/I/D 映射在 4 月 14 日与 6 月 13 日出现过不同分配）；`Loop Engine`（6 月 6 日）与 `Flow IR`（6 月 16 日）均为后见性概括；`Dynamic Progressive Planning` 是社区 5 月下旬对比 `/goal` 与 H1 提炼的表达，不属于 OpenAI 官方架构名称。 | `research/02` |
| “DeepSeek V4 Pro 与 Flash 同日转正式版” | 2026-04-24 DeepSeek V4 Pro 与 Flash 一同进入 Preview；2026-07-31 发布并公开权重转为正式版的是 [`DeepSeek-V4-Flash-0731`](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731/blob/main/README.md)，同一份 Model Card 仍将 `DeepSeek-V4-Pro` 标为 Preview，且其代码评测成绩依赖尚未公开的 `DeepSeek Harness minimal mode`。 | `research/04` |

## 三、统计标准与来源分层

### 3.1 三层数据来源与采信原则

全书引用的全部性能指标、成本数据与运行规模均按来源可复核程度分为三层，避免把个人极限实验与公开基准混为一谈：

| 证据层级 | 来源类型 | 代表数据示例 | 正文使用方式 |
| --- | --- | --- | --- |
| **第一层：公开可复现基准与机构记录** | 开源仓库代码与提交、公开 Pull Request、arXiv 预印本及实验代码、公开榜单与官方公告。 | `original_performance_takehome` 及格线 1,487 周期与 `vliw-challenge.fly.dev` 并列第一 9 席占 5 席；`HOA` PutnamBench 672/672；`HMA` MLE-bench 78.2% 夺牌率、53.8% 金牌率；MLSys 2026 FlashInfer Full-Agent 赛道 MoE 第 1 / DSA 第 2 / GDN 第 3；`gem5#2969` 的 567 个改动文件；`PolyArch/humanize` 118 文件到 `humanize1-flow` 7 文件。 | 直接作为技术结论与基准坐标呈现，并保留评测日期与对比条件。 |
| **第二层：核心团队系统实测与公开分享** | Humanfia 官网博客、MFCP 2026-11-13 分享、投稿中论文与内部技术 Slides。 | Flow 科学五大消融曲线（单模型 Ralph 1,040 到 1,060 周期 vs Flame-Chase 约 1,000 周期；`Parallel FC · Git/PR Lite` 约 985 周期；6 款模型思考预算缩水 29.8% 到 45.0%）；`Fence` 单机 194 并发 Session；`Exomyth` 渲染 50,000 span；`Humanize-Prover` 四维挂谷猜想 40.6 小时、峰值 141 并发、138 万行 Lean 证明、提速约 94 倍。 | 标明“核心团队实测”与具体模型、窗口或硬件条件，不跨越实验前提外推。 |
| **第三层：社区个人极限实践与群聊快照** | 脱敏群聊记录、个人博客与微信公众号复盘、个人 `ai-usage` 截图快照。 | 单人 32 天 `/goal`、3.5 小时 4.7 万行代码、一周 2,700 个子 Agent、手机同时照看 10 条 Monitor Loop、Machina 单月约 6,300 美元、gem5 知乎文 48 小时 1.13B Token、`ai-usage` 个人快照（Claude 16% Token / 20% 费用、Kimi 8% Token / 4% 费用）。 | 仅用于刻画一线工作流体感、成本量级与风险边界，不视作跨团队通用产能或模型排名。 |

### 3.2 Token 计量与成本核算方式

- **分项拆分优于总量相加**：参考 [`SihaoLiu/ai-usage`](https://github.com/SihaoLiu/ai-usage) 的归一化结构，分析长程 Agent 成本应区分 `input_tokens`、`output_tokens`、`cache_read_input_tokens`、`cache_creation_input_tokens` 与 `reasoning_output_tokens`，并同步结合验收通过率、返工轮次与 Human 介入时长评估有效吞吐。
- **厂商并行数字边界**：Kimi K2.5/K2.6 公告中的 100 到 300 个 Agent 与 1,500 到 4,000 步数属于厂商自报实验，保留其产品路线参考价值，不作跨模型横向排名。
- **Arch / PM / Audit 图示标签说明**：[故事 15](/stories/15-arch-pm-audit-meeting) 与对应流程图（`/figures/12-arch-pm-audit.svg`）将 2026-07-18 完整记录的 Arch / PM / Audit 分工与 07-25 模型路由浓缩在一张示意图中。

### 3.3 实名呈现与《社区故事》脱敏原则

- **核心关键成员实名**：全书涉及项目核心发起人、架构设计与本书作者时，统一使用中英文真实姓名，包括**刘思皓（Sihao Liu）**、**朱力耕（Ligeng Zhu）**、**张子健（Zijian Zhang）**与**泽文（Chao Liu）**。
- **公开署名贡献者实名**：引用公开论文、开源仓库、技术博客或公开分享时，按公开署名如实呈现（如韩松 Song Han、Tony Nowatzki、刘恺、Nicholas Carlini、Geoffrey Huntley、Jesse Vincent、Mario Zechner、Boris Cherny 及各篇 arXiv 论文公开作者）。
- **普通群聊成员匿名角色化**：[《社区故事》](/stories/)收录的 26 篇纪事全部取材自脱敏语料，对未在外部公开署名的群友统一采用角色化表述（如“一位系统开发者”“做算子优化的群友”“跨时区的社区成员”），彻底移除微信昵称、公司前缀与个人截图定位信息。

## 四、研究底稿档案导航

本仓库的公开证据体系统一存放在仓库根目录的 `materials/` 下。原始微信聊天截图、语音录音及维护者本地原始 OCR 导出均保留在离线环境、从未提交进公开版本库；仓库内仅发布脱敏后的高召回语料、结构化时间线、分专题一手资料核查稿、章节短资料卡与可回溯索引。

### 4.1 `materials/` 目录结构

| 仓库路径 | 职责与公开内容 | 浏览入口 |
| --- | --- | --- |
| `materials/README.md` | 编纂材料总说明与推荐核查顺序。 | [GitHub 查看](https://github.com/zevorn/humanize-book/blob/main/materials/README.md) |
| `materials/timeline/` | 按日期与阶段整理的关键节点导览，只做时间导航、不补造因果。 | [目录总览](https://github.com/zevorn/humanize-book/tree/main/materials/timeline) |
| `materials/research/` | 12 份一手资料核查与审计稿（`00` 至 `10`、`99`），逐项对照官方公告、仓库提交与脱敏语料。 | [目录总览](https://github.com/zevorn/humanize-book/tree/main/materials/research) |
| `materials/references/` | 按早期四章结构拆分的短参考资料卡，提炼日期、链接与核验边界。 | [目录总览](https://github.com/zevorn/humanize-book/tree/main/materials/references) |
| `materials/indexes/` | 主题与原文行号索引、229 次群聊引用链接（153 个去重 URL）核查表。 | [目录总览](https://github.com/zevorn/humanize-book/tree/main/materials/indexes) |
| `materials/sources/` | 脱敏高召回时间序语料（22,577 行）与早期历史草稿归档，供回溯原始语境。 | [目录总览](https://github.com/zevorn/humanize-book/tree/main/materials/sources) |
| `materials/figures/` | 早期章节 SVG/PNG 图表源文件归档（当前站点图表统一托管于 `docs/public/figures/`）。 | [目录总览](https://github.com/zevorn/humanize-book/tree/main/materials/figures) |

### 4.2 一手资料核查稿全集（00 至 10、99）

| 编号 | 仓库文件 | 覆盖主题与核心核验内容 |
| --- | --- | --- |
| `00` | [`materials/research/00_Agent发展史_一手资料核查.md`](https://github.com/zevorn/humanize-book/blob/main/materials/research/00_Agent发展史_一手资料核查.md) | 2024 年至 2026 年 8 月初全书公共背景、证据等级定义、H1/H2/H3 边界与 OpenClaw（“龙虾”）校正。 |
| `01` | [`materials/research/01_第一章_Humanize诞生_一手资料核查.md`](https://github.com/zevorn/humanize-book/blob/main/materials/research/01_第一章_Humanize诞生_一手资料核查.md) | GAAC 到 `PolyArch/humanize` `v1.0.0` 提交链、CCC 实验核对、泽文五条系统工程验证线、方法论反馈 Issue（#53 至 #60）与 OS2ATC / Prime Radiant 校正。 |
| `02` | [`materials/research/02_第二章_Humanize2_一手资料核查.md`](https://github.com/zevorn/humanize-book/blob/main/materials/research/02_第二章_Humanize2_一手资料核查.md) | H1 长尾与 PID 类比、`1.16` 主线与 `1.17.0` `dev` 分支边界、`h2-dev` 提交实物核查、Codex `/goal` 五段 PR 与 Claude Code Dynamic Workflows 正名。 |
| `03` | [`materials/research/03_第三章_HumanHarness与H3_一手资料核查.md`](https://github.com/zevorn/humanize-book/blob/main/materials/research/03_第三章_HumanHarness与H3_一手资料核查.md) | Human Harness 与 Coach Mode（PR #159）、Pi / OMP / OMH 关系、Monitor Loop 四阶段演进、不可变冻结与 9 个内置 Flow 撤回、KDA 归属边界。 |
| `04` | [`materials/research/04_第四章_Harness方法论与责任制_一手资料核查.md`](https://github.com/zevorn/humanize-book/blob/main/materials/research/04_第四章_Harness方法论与责任制_一手资料核查.md) | “内化”四层拆解、GPT-5.6 `max`/`ultra` 与 Kimi K3 / DeepSeek-V4-Flash-0731 时间线、目标/质量/信任三条责任链与效率曲线假说。 |
| `05` | [`materials/research/05_七月25日_ArchPMAudit与Subagent实践_一手资料核查.md`](https://github.com/zevorn/humanize-book/blob/main/materials/research/05_七月25日_ArchPMAudit与Subagent实践_一手资料核查.md) | Arch / PM / Audit 协作图与 7 月 18 日/25 日原文逐项对照、模型路由与个人 Token 快照边界。 |
| `06` | [`materials/research/06_HumanHarness教练模式Skills_一手资料核查.md`](https://github.com/zevorn/humanize-book/blob/main/materials/research/06_HumanHarness教练模式Skills_一手资料核查.md) | Coach Mode 配套开源项目核查：`Understand Anything`、`mattpocock/skills`、`learn-codebase`、`Superpowers`、`gstack`、`codebase-memory-mcp` 与 `awesome-copilot`。 |
| `07` | [`materials/research/07_社区公告与外部实践_一手资料核查.md`](https://github.com/zevorn/humanize-book/blob/main/materials/research/07_社区公告与外部实践_一手资料核查.md) | 2026-06-20 群公告链接勘误、`ai-usage` 归一化字段、`Multi-Agent Wiki` 模式映射、H1/H2 内部 Slides 核验与知乎/公众号文章状态记录。 |
| `08` | [`materials/research/08_Humanize2_Runtime与FlowScience_一手资料核查.md`](https://github.com/zevorn/humanize-book/blob/main/materials/research/08_Humanize2_Runtime与FlowScience_一手资料核查.md) | 2026 年 7 月底至 12 月 1 日 `humanfia/humanize`、`flowverse`、核心概念词表、四大领域公开成绩、Flow 科学五大实证数据与核心人物署名核验。 |
| `09` | [`materials/research/09_HumanizeNEXT与Prover_一手资料核查.md`](https://github.com/zevorn/humanize-book/blob/main/materials/research/09_HumanizeNEXT与Prover_一手资料核查.md) | `Exomyth`、`CogAnchor`、`Fence` 沙箱、`Humanize-Prover` 四维挂谷猜想实测数据与 2026-11-13 MFCP 分享现场问答记录。 |
| `10` | [`materials/research/10_九月至十二月社群实录_一手资料核查.md`](https://github.com/zevorn/humanize-book/blob/main/materials/research/10_九月至十二月社群实录_一手资料核查.md) | 2026 年 9 月至 12 月 1 日多模型分化实测、`Manual Coding` 与 50 行上下文纪律、Lean 4 形式化门禁、沙箱算力倒挂、`Service` 层与三类协作拓扑脱敏核查。 |
| `99` | [`materials/research/99_参考资料整理审计_一手资料.md`](https://github.com/zevorn/humanize-book/blob/main/materials/research/99_参考资料整理审计_一手资料.md) | 语料脱敏边界、高召回文本规模（22,577 行）、排除 39 个疑似截断 URL 的审计记录与命名规范。 |

### 4.3 时间线、参考资料卡与检索索引

| 类别 | 仓库文件清单 | 用途说明 |
| --- | --- | --- |
| **时间线导览** | [`materials/timeline/01_Agent发展史_关键节点导览.md`](https://github.com/zevorn/humanize-book/blob/main/materials/timeline/01_Agent发展史_关键节点导览.md) | 按月索引 2026 年 3 至 8 月核心事件与社区讨论节点。 |
| **参考资料卡（一、二章）** | [`01_第一章/README.md`](https://github.com/zevorn/humanize-book/blob/main/materials/references/01_第一章/README.md) · [`02_第二章/01_ClaudeCode_DynamicWorkflows.md`](https://github.com/zevorn/humanize-book/blob/main/materials/references/02_第二章/01_ClaudeCode_DynamicWorkflows.md) · [`02_Codex_goal命令.md`](https://github.com/zevorn/humanize-book/blob/main/materials/references/02_第二章/02_Codex_goal命令.md) · [`03_Humanize_1.17与H2原型.md`](https://github.com/zevorn/humanize-book/blob/main/materials/references/02_第二章/03_Humanize_1.17与H2原型.md) · [`04_模型与Agent工具_2026-04至2026-05.md`](https://github.com/zevorn/humanize-book/blob/main/materials/references/02_第二章/04_模型与Agent工具_2026-04至2026-05.md) | 速查 2026 年 1 至 5 月 H1 里程碑、`/goal`、Dynamic Workflows 与同期模型发布边界。 |
| **参考资料卡（三、四章）** | [`03_第三章/01_HumanHarness与CoachMode.md`](https://github.com/zevorn/humanize-book/blob/main/materials/references/03_第三章/01_HumanHarness与CoachMode.md) · [`02_MonitorLoop.md`](https://github.com/zevorn/humanize-book/blob/main/materials/references/03_第三章/02_MonitorLoop.md) · [`03_Pi与OhMyPi_oh-my-humanize.md`](https://github.com/zevorn/humanize-book/blob/main/materials/references/03_第三章/03_Pi与OhMyPi_oh-my-humanize.md) · [`04_Humanize3_动态工作流与KDA.md`](https://github.com/zevorn/humanize-book/blob/main/materials/references/03_第三章/04_Humanize3_动态工作流与KDA.md) · [`05_模型变化_2026-06至2026-07.md`](https://github.com/zevorn/humanize-book/blob/main/materials/references/03_第三章/05_模型变化_2026-06至2026-07.md) · [`04_第四章/01_模型内置化与轻量Harness.md`](https://github.com/zevorn/humanize-book/blob/main/materials/references/04_第四章/01_模型内置化与轻量Harness.md) · [`02_国产模型与Harness_2026-07至2026-08.md`](https://github.com/zevorn/humanize-book/blob/main/materials/references/04_第四章/02_国产模型与Harness_2026-07至2026-08.md) · [`03_Human责任与协作效率曲线.md`](https://github.com/zevorn/humanize-book/blob/main/materials/references/04_第四章/03_Human责任与协作效率曲线.md) | 速查 Coach Mode、Monitor Loop、OMH/KDA 演进、模型运行时内置边界与责任制框架。 |
| **回溯索引与归档** | [`materials/indexes/01_Agent篇_主题与原文索引.md`](https://github.com/zevorn/humanize-book/blob/main/materials/indexes/01_Agent篇_主题与原文索引.md) · [`02_Agent发展史_群聊引用链接索引.md`](https://github.com/zevorn/humanize-book/blob/main/materials/indexes/02_Agent发展史_群聊引用链接索引.md) · [`materials/sources/01_录音与OCR/01_Agent发展史_时间序语料_高召回初筛.md`](https://github.com/zevorn/humanize-book/blob/main/materials/sources/01_录音与OCR/01_Agent发展史_时间序语料_高召回初筛.md) · [`materials/sources/02_历史草稿/01_Agent篇_主题总结_初稿.md`](https://github.com/zevorn/humanize-book/blob/main/materials/sources/02_历史草稿/01_Agent篇_主题总结_初稿.md) | 供编辑与研究者按主题和链接回溯连续上下文，不作为出版正文直接引用。 |
