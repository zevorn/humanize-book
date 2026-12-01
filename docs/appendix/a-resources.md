# 附录 A｜论文、仓库与实践资源索引

正篇和[社区故事集](/stories/)里提到的一手仓库、论文、演讲与社区工具，我都逐条核对到 2026 年 12 月 1 日，直接按入口列在下面。

## 一、官方仓库与文档入口

| 仓库 / 入口 | 开源协议 / 状态 | 核心定位与关键事实 | 关联正篇与故事 |
| --- | --- | --- | --- |
| [`humanfia/humanize`](https://github.com/humanfia/humanize) | Apache-2.0 · 活跃 | Humanize 2.0 统一 Agent Flow 运行时（`hmz` CLI、守护进程、Humanize Desktop 与 Web UI），2026-07-24 建仓，支持 13 款原生 CLI 与 `Outworlder`、`Ai-chan`、`Exomyth`、`CogAnchor`、`Fence` 沙箱；运行时本体不捆绑任何 Flow。 | [第三章](/chapters/03-humanize-2-runtime) · [第五章](/chapters/05-human-in-the-loop) · [第六章](/chapters/06-humanize-next) |
| [`humanfia/flowverse`](https://github.com/humanfia/flowverse) | Apache-2.0 · 活跃 | 官方与社区 Flow 清单索引库（2026-08-12 建仓），按 SemVer 与精确 Git `commit` 锁定 `flow.yaml` 版本，收录基础循环、Humanize 1 三阶段、Flame-Chase 变体与元工作流。 | [第三章](/chapters/03-humanize-2-runtime) |
| [`PolyArch/humanize`](https://github.com/PolyArch/humanize) | 开源 · H1 经典线 | Humanize 1.0 仓库（2026-01-12 提交 `v1.0.0`，前身为 [`SihaoLiu/gaac`](https://github.com/SihaoLiu/gaac)），以 Claude Code 插件与 Stop Hook 实现 `gen-idea`、`gen-plan`（含 [PR #159](https://github.com/PolyArch/humanize/pull/159) `--coach` 模式）与独立 Codex 审查循环；主线最后合并里程碑为 `1.16`，`dev` 分支升至 `1.17.0`，`h2-dev` 保留 5 月 HTML 原型。 | [第一章](/chapters/01-humanize-1) · [第二章](/chapters/02-road-to-runtime) · [故事 04](/stories/04-cutting-sixty-agents) |
| [`humanfia/oh-my-humanize`](https://github.com/humanfia/oh-my-humanize) | MIT · 已归档（2026-10-05） | 2026-06-01 以 `PolyArch/oh-my-humanize` 从 `can1357/oh-my-pi` 分叉起步，06-19 迁至 `humanfia`；探索了 `.omhflow` 打包、不可变冻结与检查点重启机制；现已归档并由 `humanfia/humanize` 取代。 | [第二章](/chapters/02-road-to-runtime) · [故事 12](/stories/12-eighty-hour-gate) · [附录 B](/appendix/b-errata-and-archive) |
| [`humanfia/humanize1-flow`](https://github.com/humanfia/humanize1-flow) | Apache-2.0 · 活跃 | 按 Humanize 2.0 异步 Python 格式重写的 Humanize 1.0 三阶段工作流（`humanize1:gen-idea`、`gen-plan`、`rlcr`），将原 118 个脚本与 Hook 文件精简为 7 个文件（1 个 Python Flow 加 6 个 prompt）。 | [第三章](/chapters/03-humanize-2-runtime) · [故事 17](/stories/17-from-118-to-7-and-864-cycles) |
| [`humanfia/flame-chasoid-flows`](https://github.com/humanfia/flame-chasoid-flows) | Apache-2.0 · 活跃 | 逐火循环（Flame-Chase）及其变体合集，提供 `agent_cleanup_ralph_loop`、`agent_cleanup_flame_chase`、`fixed_interrupt`、`parallel`、`parallel_git_pr` 等子 Flow，用于性能调优与消融实验。 | [第三章](/chapters/03-humanize-2-runtime) · [第四章](/chapters/04-flow-science) |
| [`humanfia/aot-flow`](https://github.com/humanfia/aot-flow) | Apache-2.0 · 活跃 | 元工作流（Meta-Flow）：输入任务描述，自动编写、装载、冒烟运行并审查新的 `hmz` Flow，用工作流生产工作流。 | [第三章](/chapters/03-humanize-2-runtime) |
| [`humanfia/hoa`](https://github.com/humanfia/hoa) | Apache-2.0 · 活跃 | Humanize Olympiad Agents 公开仓库，覆盖 PutnamBench（672/672）与 IMO 2026、IOI 2026、IPhO 2026、IChO 2026、IBO 2024 等学科竞赛工作流与 Lean 4 验证记录。 | [第三章](/chapters/03-humanize-2-runtime) |
| [`humanfia/hma`](https://github.com/humanfia/hma) | Apache-2.0 · 活跃 | Humanize MLE Agents 论文实验代码，基于 `flame_chasoid:fixed_interrupt` 在共享工作区上交替调度原生编程 Agent，复现 MLE-bench 78.2% 夺牌率与 53.8% 金牌率。 | [第三章](/chapters/03-humanize-2-runtime) · [第四章](/chapters/04-flow-science) |
| [`humanfia/qda`](https://github.com/humanfia/qda) | Apache-2.0 · 活跃 | Quantization Design Agents（2026-11-18 开源），让编程 Agent 自动搜索、构建并评测大模型量化配方，配套技术报告 [`arXiv:2611.23388`](https://arxiv.org/abs/2611.23388) 与 [Hugging Face 模型库](https://huggingface.co/qda-lab)。 | [第三章](/chapters/03-humanize-2-runtime) |
| [`humanfia/kakeya-four-dimensions-lean`](https://github.com/humanfia/kakeya-four-dimensions-lean) | Apache-2.0 · 活跃 | 四维挂谷猜想（OpenAI 问题 074）首次 Lean 4 形式化证明仓库（2026-10-27 建仓），记录 `Humanize-Prover` 40.6 小时、峰值 141 并发产出的 138 万行 Lean 证明。 | [第六章](/chapters/06-humanize-next) · [故事 18](/stories/18-outworlder-and-mfcp) |
| [`NVlabs/kda`](https://github.com/NVlabs/kda)（原 `mit-han-lab/kernel-design-agents`） | 开源 · 活跃 | Kernel Design Agents（KDA），原开源于 MIT HAN Lab，现已迁移至 [`NVlabs/kda`](https://github.com/NVlabs/kda)（原地址 `mit-han-lab/kernel-design-agents` 保持 301 重定向），将 Humanize 计划生成与 RLCR 验证引入 CUDA Kernel 研发迭代；配套 [`mit-han-lab/mlsys2026-flashinfer-contest`](https://github.com/mit-han-lab/mlsys2026-flashinfer-contest) 仍归属 MIT HAN Lab，记录 MLSys 2026 Full-Agent 赛道 MoE 第 1、DSA 第 2、GDN 第 3 的可复现结果。 | [第一章](/chapters/01-humanize-1) · [第三章](/chapters/03-humanize-2-runtime) |
| **Humanfia 官网与文档** | 在线门户 | [Humanfia 官网](https://humanfia.ai/) · [Humanize 2.0 官方文档](https://humanfia.ai/humanize/) · [Flowverse 网页目录](https://humanfia.ai/flows/) · [Flow 科学博客（2026-10-14）](https://humanfia.ai/blog/2026-10-14-flow-science)。早期演讲材料曾使用 `docs.humanfia.ai/humanize`，当前正式文档统一托管在 `humanfia.ai/humanize/`。 | 全书 |

## 二、学术论文与技术报告

下表列出 Humanize 体系的 6 篇核心论文与技术报告（含 5 篇已公开 arXiv 预印本与 1 篇投稿中工作），作者姓名按论文公开署名核对。

| 编号 / 状态 | 论文标题 | 核心作者 | 核心结论与关键数据 |
| --- | --- | --- | --- |
| [`arXiv:2610.08900`](https://arxiv.org/abs/2610.08900)（2026-10-06） | *Humanize: Judgement Engineering for Agentic Coding* | 刘思皓（Sihao Liu）、朱力耕（Ligeng Zhu）、张子健（Zijian Zhang）、Dongyun Zou、Zhengyang Zhang、Changye Li、Song Bian、韩松（Song Han）、Tony Nowatzki | 提出面向 Agent 编程的判断工程（Judgement Engineering），通过规划契约、跨模型独立审查（RLCR）、目标追踪与停滞熔断，将开发单位从单次补全升级为可审计的判断循环。 |
| [`arXiv:2610.13897`](https://arxiv.org/abs/2610.13897)（2026-10-09） | *A Lean Formalization of the Hamilton-Perelman Proof of Thurston's Geometrization Conjecture* | Yuan Liao、Ziyang Qin、Jui-Hui Chung、Ayush Khaitan、Zhengyang Zhang、Hongzhou Lin、张子健（Zijian Zhang）、朱力耕（Ligeng Zhu）、Peng Lu、Bennett Chow | 借助多会话 Agent 工作流在 Lean 4 定理证明器中完成 Thurston 几何化猜想 Hamilton-Perelman 证明的形式化，验证大规模微分几何形式化工程路径。 |
| [`arXiv:2610.13632`](https://arxiv.org/abs/2610.13632)（2026-10-09） | *Humanize Olympiad Agents: A Multi-Session Workflow for Olympiad Problem Solving with Solve, Review, Wiki, Verify* | Zhengyang Zhang、Jing Xiong、Hongzhou Lin、Juihui Chung、张子健（Zijian Zhang）、韩松（Song Han）、刘思皓（Sihao Liu）、朱力耕（Ligeng Zhu） | 构建由 Solve、Review、Wiki、Verify 四环节组成的多会话奥赛工作流（HOA），在 PutnamBench 达成 100%（672/672），并拿下 IMO 2026（6/6）、IOI 2026（6/6）、IPhO 2026（23/23）、IChO 2026（68/68）与 IBO 2024 满分或全解。 |
| [`arXiv:2608.24658`](https://arxiv.org/abs/2608.24658)（2026-08-25） | *Parason: Revealing Subtask and Trial Parallelism in LLM Reasoning* | Zhengyang Zhang、张子健（Zijian Zhang）、Jiaxuan Gao、Shusheng Xu、Yi Wu、韩松（Song Han）、朱力耕（Ligeng Zhu） | 系统拆解大模型推理中的子任务拆解（AND 并行）与多路试验竞速（OR 并行），揭示两类并行的加速边界，为动态 DAG 调度与投机取消提供理论依据。 |
| [`arXiv:2610.13494`](https://arxiv.org/abs/2610.13494)（2026-10-09） | *Humanize MLE Agents: Multi-Agent Session Alternation Beyond Single-Agent Limits* | Changye Li、张子健（Zijian Zhang）、Muheng Li、Yiduo Pang、Tingjun Wu、Menghan Li、Yitong Liu、Hongkai Guo、Mengchi Chen、Chenyu He、Kaisheng Ma、Wei Xu、韩松（Song Han）、刘思皓（Sihao Liu）、朱力耕（Ligeng Zhu） | 将跨会话交替协作建模为上下文重置半马尔可夫决策过程（CR-SMDP），实测 6 款模型在 3 到 5 小时会话中的思考预算缩水 29.8% 到 45.0%；HMA 定时重置上下文保留 86.4% 思考输出（单会话 `/goal` 仅保留 60.7%），在 MLE-bench 取得 78.2% 夺牌率（五种对比方案第一）与 53.8% 金牌率，6 种模型组合平均高出单 Agent 6.4 个百分点。 |
| 投稿中（*in submission*） | *Humanize-Prover* | Humanfia 核心团队（刘思皓、朱力耕、张子健等） | 结合引理 AND 拆解、多路 OR 投机与提前起草、350 万条引理五档实时检索（4.9 ms 到 4.3 s）及 Lean/Nanoda 单次装载并发内核重放；在 40.6 小时、峰值 141 并发下完成四维挂谷猜想首次 Lean 形式化（296 引理中 241 通过、138 万行证明、折合 13.8 亿 Token），比单个 Opus 5.5 Agent 提速约 94 倍。 |

除上述 6 篇主线工作外，面向大模型量化的延伸工作 [`arXiv:2611.23388`](https://arxiv.org/abs/2611.23388) 与 `humanfia/qda` 配套公开，可作为算子与系统方向的补充阅读。

## 三、公开演讲、幻灯片与播客对谈

| 日期 | 题目与形式 | 讲者 / 嘉宾 | 公开入口 | 核心内容摘要 |
| --- | --- | --- | --- | --- |
| 2026-11-13 | **MFCP 开源实践分享**：《Humanize：让 AI Agent 从单次任务走向复杂工程协作》 | 主讲：张子健（Zijian Zhang）；主持：泽文（Chao Liu）；特邀对话：刘恺 | [文字博客](https://missionhub-oss.github.io/mfcp/blogs/humanize-runtime-and-flow-science/) · [B 站完整回放](https://www.bilibili.com/video/BV1eyWB6FEkn/) · [原始幻灯片 PDF](https://missionhub-oss.github.io/mfcp/slides/humanize-agent-flow-infra-2026-11-13.pdf) | 完整串联 Humanize 1 双范式、2.0 统一运行时、118 到 7 个文件重构、四大领域实绩、Flow 科学五大规律、Humanize NEXT（`Exomyth`、`CogAnchor`、`Fence`、`Humanize-Prover`）及四组现场问答。 |
| 2026-04-25 | **Humanize 1.0 内部 Slides**：*Humanize: From Agentic Flow to Judgement Engineering*（60 页） | 刘思皓（Sihao Liu）等 | [Google Drive PDF](https://drive.google.com/file/d/1bvQl_IE1JyXqW6NkSMFPrs_G0erAdgca/view?usp=sharing) | 回顾 GAAC 删减为 Architect / Builder / Reviewer 的过程，提出“Plan 是 Loop 的宪法”、Delta Card 机械核对、BitLesson 记忆筛选器与四档 Human 介入旋钮。 |
| 2026-05-17 | **Humanize 2 技术说明 Slides**：*Humanize 2 · From a Flow That Works to a Platform for Building Flows*（18 页） | 刘思皓（Sihao Liu）等 | [Google Drive PDF](https://drive.google.com/file/d/1j-Xxtwf5GQ5PYcJ8Glnd6XOKNuizUNbl/view?usp=sharing) | 记录 `h2-dev` 原型期架构：HTML Cartridge、不可变 Artifact 与可变 Board 分离、12 类触发式数据流节点、MCP Hub 与本地观测面板。 |
| 2026-06 | **NVIDIA / SGLang 邀请分享**：*Advancing Agent Loops with Humanize* | 朱力耕（Ligeng Zhu） | [幻灯片 PDF（lzhu.me）](https://lzhu.me/assets/slides/202606-advancing-agent-loops-with-humanize.pdf) · [YouTube 录像](https://www.youtube.com/watch?v=NS9N4ZHtAJU)（延伸：[2026-11-07 UCSD 幻灯片](https://lzhu.me/assets/slides/261107-from-tokens-to-productivity-UCSD.pdf)） | 探讨通过 Humanize Agent Loops 放大 Token 生产率，涵盖早期算子优化与多领域规模化验证。 |
| 2026-10-04 | **《涌现 Lab》播客对谈**：《跑掉四五千万人民币等值 Token 之后，两位英伟达工程师重新理解了 Agent》 | 嘉宾：朱力耕（Ligeng Zhu）、刘思皓（Sihao Liu） | [小宇宙单集收听](https://www.xiaoyuzhoufm.com/episode/6ac218a3195d838e2aed2ce5) · [《涌现 Lab》节目主页](https://www.xiaoyuzhoufm.com/podcast/68fc5d052d5c1774e7ddea45) | 复盘大规模消耗 Token 后的工程体感：精简构建与审查循环、异构双模型接力、随模型换代果断拆解旧脚手架、KDA 批量写算子以及用 Token 换取更高系统吞吐的递归自我改进循环。 |

## 四、社区实践文章与衍生工具

### 4.1 社区工程实践与深度复盘

| 项目 / 文章 | 作者 / 仓库 | 链接 | 核心主题与对应工程证据 |
| --- | --- | --- | --- |
| **Machina 一月长程复盘** | 泽文（Chao Liu）· [`gevico/machina`](https://github.com/gevico/machina) | [《月烧 6300 刀才明白：Agent 团队飞轮是怎么转起来的》](https://mp.weixin.qq.com/s/S45KRGmDCCLu5GoBa7v2bQ) | 复盘 `tcg-rs` 演进为 Rust 全系统模拟器 Machina 的完整周期：11 份计划、12 个 Humanize Session、77 轮 Claude Build × Codex Review、407 个提交。 |
| **gem5 构建系统重构** | 知乎实践文章 · 上游 PR | [《Humanize：一个 Prompt 重构 gem5 的构建系统》](https://zhuanlan.zhihu.com/p/2011939681307206316) · [`gem5/gem5#2969`](https://github.com/gem5/gem5/pull/2969) | 2026-03-03 发布；对应刘思皓（Sihao Liu）提交的 133 个提交、567 个改动文件的大型迁移，以 CMake+Ninja 与 Bazel 重构 SCons 并做二进制一致性核验。 |
| **`tcg-rs` 二进制翻译引擎** | 泽文（Chao Liu）· [`gevico/tcg-rs`](https://github.com/gevico/tcg-rs) | [《5 天，4.5 万行 Rust：用 Claude + Codex 重写二进制翻译引擎》](https://mp.weixin.qq.com/s/nDMDtWLwFqlYCr8dNk5Pwg) | 2026-02-08 建仓（原地址 `zevorn/tcg-rs` 已 301 重定向至 `gevico/tcg-rs`），以 Rust 重写 QEMU TCG 核心 IR 与 x86-64 后端，构成早期长程编程能力验证窗口，随后扩展为 Machina。 |
| **`cosim-gpu` 异构联仿** | 泽文（Chao Liu）· [`gevico/cosim-gpu`](https://github.com/gevico/cosim-gpu) | [《只用两天：我用 Claude 把 MI300X GPU 搬进了 QEMU》](https://mp.weixin.qq.com/s/LG_PSQyQApr6zeilCCXLNg) | 2026-03-08 建仓，通过 Unix Socket 与共享内存连接 QEMU/KVM 与 gem5 的 AMD MI300X 模型，随后接入 Humanize 长程迭代。 |
| **CUDA Kernel 与 SGLang 实践系列** | 社区成员公开文章 | [Codex 范式与 Kernel 优化](https://mp.weixin.qq.com/s/pScZ_9cA-6cWUPjfcGjNyg) · [SGLang SOTA Humanize Loop](https://mp.weixin.qq.com/s/6uzb0OFDCDt4xmRcWaelaw) · [Agent 自优化 CUDA Kernel 与 FlashInfer 前三](https://mp.weixin.qq.com/s/xIOIr4y60dzyeOn_3toipA) · [Claude 实现、Codex 审查、Human 决策领航](https://mp.weixin.qq.com/s/qceRk9Qfq0Q3CTdD6P1Vag) | 收录自 2026-06 社群公告，聚焦算子性能追赶、SGLang 推理优化与角色分工；文中竞赛名次与代码实现可与 `NVlabs/kda`（原 `mit-han-lab/kernel-design-agents`）、`mit-han-lab/mlsys2026-flashinfer-contest` 交叉核验。 |

### 4.2 衍生工具与 Coach Mode 开源 Skills

| 工具 / 项目 | 公开地址 | 核心能力 | 在 Humanize 实践中的用法 |
| --- | --- | --- | --- |
| **`Multi-Agent Wiki`** | [multi-agent.wiki](https://multi-agent.wiki/) · [`fuergaosi233/multiagent-explorer`](https://github.com/fuergaosi233/multiagent-explorer) | 收录 30 个多 Agent 模式、7 大分类、Dynamic Workflow 专题与 6 份实现指南，拆解控制权、上下文隔离、验证器与 Human 审批。 | 为[第一章](/chapters/01-humanize-1)与[第五章](/chapters/05-human-in-the-loop)的协作拓扑与权限分级提供模式坐标。 |
| **`ai-usage`** | [`SihaoLiu/ai-usage`](https://github.com/SihaoLiu/ai-usage) | 读取 Claude Code、Codex、Gemini CLI、Kimi Code、Oh My Pi 的本地日志，按输入、输出、缓存读取、缓存写入与推理输出分解 Token 并估算费用。 | 用于长程运行的精细成本观测，避免只看总 Token 或账单总额误判效率。 |
| **`Superpowers`** | [`obra/superpowers`](https://github.com/obra/superpowers) | Jesse Vincent 与 Prime Radiant 维护的可组合软件开发 Skills 方法论，强调需求追问、规格分块确认与子 Agent 执行审查。 | 社区早期常用组合“许愿 → Superpowers 追问出规格 → Humanize RLCR 执行验收”。 |
| **`monitor-codex-goal`** | [`SihaoLiu/skills`](https://github.com/SihaoLiu/skills) · [`JerryLookupU/humanize-cgcr`](https://github.com/JerryLookupU/humanize-cgcr) | 用 Claude Code `/loop` 定期读取 Codex `/goal` 的会话记录、Git 变更与产物，发现偏航后经 Remote Control 通知开发者审批，再由 tmux 注入纠偏；辅以 `watch-codex-goal` 活性保底脚本。 | 构成[第五章](/chapters/05-human-in-the-loop)与[故事 10](/stories/10-ten-monitor-loops)的 Monitor Loop 公开原型。 |
| **`Understand Anything`** | [`Egonex-AI/Understand-Anything`](https://github.com/Egonex-AI/Understand-Anything) | 多 Agent 流水线提取文件、函数、类与依赖，生成可交互代码知识图、引导式导览、语义搜索与 Diff 影响分析。 | 放在 Coach Mode 规划前建立陌生仓库结构地图，配合增量更新控制 Token 消耗。 |
| **`mattpocock/skills`** | [`mattpocock/skills`](https://github.com/mattpocock/skills) | 包含 [`grill-me`](https://github.com/mattpocock/skills/tree/main/skills/productivity/grill-me)（逐枝追问决策）、[`grill-with-docs`](https://github.com/mattpocock/skills/tree/main/skills/engineering/grill-with-docs)（写入 `CONTEXT.md` 与 ADR）、[`teach`](https://github.com/mattpocock/skills/blob/main/skills/productivity/teach/SKILL.md)（跨会话教学回忆）与 [`improve-codebase-architecture`](https://github.com/mattpocock/skills/blob/main/skills/engineering/improve-codebase-architecture/SKILL.md)。 | 直接呼应 Coach Mode 的记忆、自检与教育三类检查，把对话共识固化成文档。 |
| **`GitDiagram`** | [`ahmedkhaleel2004/gitdiagram`](https://github.com/ahmedkhaleel2004/gitdiagram) | 将 GitHub 仓库目录树与 README 转化为可点击架构图，支持导出 Mermaid 或 PNG。 | 用于规划讨论前快速展示模块依赖，让开发者直观指出存疑连线。 |
| **`Repomix`** | [`yamadashy/repomix`](https://github.com/yamadashy/repomix) | 按忽略规则将仓库打包为带精确 Token 计数的结构化快照。 | 在进入规划或理解检查前划定明确的阅读范围与上下文预算。 |
| **`codebase-memory-mcp`** | [`DeusData/codebase-memory-mcp`](https://github.com/DeusData/codebase-memory-mcp) | 基于 Tree-sitter AST 与混合 LSP 构建本地代码关系图，通过 MCP 提供调用链、架构概览、死代码与变更影响查询。 | 作为 Coach Mode 的低 Token 结构事实底座，在放行构建前核验 Human 对变更影响范围的预测。 |
| **`Pi` 与 `Oh My Pi`** | [`earendil-works/pi`](https://github.com/earendil-works/pi) · [`can1357/oh-my-pi`](https://github.com/can1357/oh-my-pi) | Mario Zechner 的轻量 Agent 核心工具包，以及在其上扩展的终端编程 Agent（OMP）。 | 2026 年 6 月 `oh-my-humanize` 的起点，也是[故事 13](/stories/13-lobster-and-bare-pi)与[故事 16](/stories/16-starship-and-fill-in-blank)中极简“裸 Pi”实验的载体。 |

::: info 访问提示
微信公众号（`mp.weixin.qq.com`）与知乎专栏链接在自动化抓取或部分网络环境下可能触发访问验证，需要在常规浏览器中手动打开阅读。全书正篇引用的工程指标、架构语义与竞赛排名，均已通过公开 GitHub 仓库、Pull Request 与 arXiv 预印本交叉核验。
:::
