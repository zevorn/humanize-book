# 通往 2.0 的减法

2026 年 4 月，Humanize 1.0 已在多个真实仓库跑出数十轮乃至跨天的长程交付记录，但来自内部与外部的两股压力几乎同时袭来。

内部阻力源于固定循环本身：正如第一章所见，RLCR 在收口阶段容易陷入漫长的细节拉锯；一旦任务转向算子调优、开放科研探索或跨仓库重构，写死的双角色流水线便显得格外笨重。外部冲击同样迅猛：4 月至 7 月短短四个月内，基座模型密集换代，各家厂商相继把持久化目标、动态脚本编排与多 Agent 委派直接内置进官方 CLI。在这段窗口期里，团队先后走过编译器 IR 设想、HTML Cartridge 原型与 `Oh My Pi` 终端改造三条弯路，最终靠一次彻底的架构减法看清了 Humanize 2.0 的真正形态。

## 1.16/1.17 封版与 4 至 5 月模型换挡

4 月 21 日，刘思皓（Sihao Liu）在群内划定版本分界：`1.17.x` 作为 Humanize 1.0 的收官版本线，2.0 全面解绑单一模型假设，将模型与工具的选择权交还给用户。4 月 30 日，[PR #51](https://github.com/PolyArch/humanize/pull/51) 将 `1.16` 合入 `PolyArch/humanize` 的 `main` 分支，成为 1.0 公开主线的最后一个合并里程碑；次日 `dev` 分支版本号升至 `1.17.0`。

促使团队果断封版的直接动因，是三周内密集涌现的五款重量级模型更新：

| 时间（2026 年） | 模型 / 工具节点 | 核心变化 | 社区实测与分工冲击 |
| --- | --- | --- | --- |
| 4 月 7 日 | [GLM-5.1](https://docs.z.ai/guides/llm/glm-5.1) | 主打长程 Agentic Coding，单任务持续运行上限标称 8 小时 | 连续多小时工程交付正式压过单轮函数补全 |
| 4 月 16 日 | [Claude Opus 4.7](https://www.anthropic.com/news/claude-opus-4-7) | 强化长程软件工程、指令遵循与自我验证 | 群内数分钟内挂上实测：搭建 MVP 极快，额度消耗较高，排查底层 Bug 仍偏好 Codex |
| 4 月 21 至 22 日（群内传播） | [Kimi K2.6](https://www.kimi.com/blog/kimi-k2-6)（开放权重） | 长程编码与 Agent Swarm，标称支持最多 300 个 Subagent 与约 4,000 步协调 | 国产开放权重模型首次进入 Builder/Reviewer 实测桌面，平替与成本讨论升温 |
| 4 月 23 日 | [GPT-5.5](https://openai.com/index/introducing-gpt-5-5/) | 聚焦 Agentic Coding、跨工具持续执行与更低 Token 消耗 | 次日凌晨实测反馈自然流畅，当晚即接入 RLCR 担任 Reviewer |
| 4 月 24 日 | [DeepSeek V4](https://api-docs.deepseek.com/news/news260424/) | Pro 与 Flash 双档位、1M 上下文、开放权重，兼容 OpenAI 与 Anthropic 双 API | 能力、速度与价格正式分档，跨 CLI 与跨模型替换门槛大幅降低 |

短短三周，原先的默认前提悉数松动。能力分档（Pro/Flash 与可变推理强度）叠加开放权重模型，使“低价模型铺主干、强模型守审查”成为常态化路由；5 月重写的 [Kimi Code CLI](https://www.kimi.com/code/docs/en/kimi-code/whats-new.html) 更直接内置了多供应商接入与 Subagent。群内由此留下一句清醒判断：“所有硬编码都会转瞬即逝。”继续在插件里把 Claude Build 与 Codex Review 写死，不出数周便会过时；真正值得沉淀下来的，是任务拆解、状态传递、权限边界与外部验收规则。

## 从编译器 IR 到 HTML PoC，再到 Oh My Pi 重建

脱离硬编码的大方向明确之后，具体工程实现先后经历了三次截然不同的探索。

### 第一条弯路：`humz / hcc / hvm` 与编译器设想

4 月 20 日启动 2.0 讨论时，初衷十分克制：将 1.0 超过 5% 的上下文开销压回 1% 左右，把机械步骤交给脚本，把高阶判断留给大模型，“核心的 Humanize Flow 或许 1,000 行以内就够了”。

两天后，抽象层级迅速攀升。4 月 22 日，刘思皓勾勒出三层编译器构想：用 `humz` 描述 Agentic Flow，经 `hcc` 编译为 Stop Hook 等执行脚本，再由虚拟机 `hvm` 运行产物并执行状态审计。次日讨论延伸至类型系统与指令集（`codebase = variable`、`context = hidden-value`、`prompt = predicate`、`state = control-tag`），并提炼出一条影响深远的分解公式：

> `Agent = Model × Tool × Action × Permission`

![Agent 的四个组成部分](/figures/06-agent-formula.svg)

*图 2-1：同一个模型，只要更换工具面、动作集合或权限边界，在真实工程里就会表现出截然不同的行为。*

Model 与 Tool 决定能力上限，Action 与 Permission 划定安全边界，控制当前节点能否修改代码、派生子 Agent、访问外网、修订 Plan 或暂停请求人工裁决。由于单条“指令”动辄运行数分钟至数小时，`hvm` 被定位为侧重状态流转、机械审计与权限拦截的低频执行跟踪机。

社群质疑很快随之而来。先有成员发问：“现成通用编程语言配合 Agent SDK 就能编排，为什么还要自造一门 DSL？”4 月 27 日又有群友直言：“做工作流的 Agent 框架两年前就遍地都是，这会不会让 Humanize 失去锋芒？”刘思皓保持了务实态度：将工作流视作编程语言只是辅助思考的心智模型，动手实现时仍会选取最简方案，绝不为凑齐类比而硬套 LLVM 或 MLIR。

::: info 社区故事现场｜七天造出编译器与 AgentVM，然后被一句反问浇醒
从 4 月 22 日画下 `humz / hcc / hvm` 草图，到把代码库、上下文和 Prompt 装进类型系统，群里的抽象讨论在七天里一路升温，直到两句“为什么还要造 DSL”把讨论拉回了工程现实。[阅读完整故事：06｜七天造出编译器与 AgentVM，然后被一句反问浇醒 →](/stories/06-compiler-and-dsl-debate)
:::

### 第二条弯路：`h2-dev` HTML Cartridge 与 MCP Hub 原型

5 月中旬真正落入代码仓库的第一版可审计原型，转向了第二条路径。

5 月 16 日，刘思皓首次并排写下三代演进定义：

> **Humanize 1.0**: A flow that works.
>
> **Humanize 2.0**: A platform/language where humans build and test flows.
>
> **Humanize 3.0**: An automation system where agents build their own flows.

次日（北京时间 5 月 17 日），提交 [`3fccb60`](https://github.com/PolyArch/humanize/commit/3fccb60c11332fb322a295db0583432416c7cf07) 将约 2.2 万行 TypeScript 推入 `PolyArch/humanize` 的 `h2-dev` 过渡分支（包版本 `0.1.0`）。该原型围绕本地 MCP Server Hub 与 HTML Workflow Runtime 构建，将清单、权限、类型化状态、Prompt 模板、执行图与前端视图封装进单个 HTML Cartridge，支持 `sequence`、`parallel`、`loop`、`script`、`check`、`agent`、`message`、`sleep`、`await`、`branch`、`human`、`transform`、`end` 共 13 类节点，并将 RLCR、`gen-idea`、`gen-plan`、`refine-plan` 重写为首批内置 Cartridge。

这版原型留下了两项沿用至今的核心设计：一是将**不可变、带 Schema 校验的 `Artifact`**（保存验收证据与阶段交付物，写入即锁定）与**可多轮增量修改的共享 `Board`**（承载动态进度与协作队列）彻底分离，防止关键验收证据被后续轮次覆盖；二是触发式数据流配合本地浏览器观测面板，支持沿会话树、时间轴与 Live Board 实时追踪状态流转，并验证了六路 Explorer 并行构思与运行期 `agent_spawn_child` 动态派发。

其短板同样突出：用 HTML 编写控制流笨重难读，且当时仅接通 `codex` 与 `claude` 两个后端，追赶各家 API 与终端交互迅速耗尽了开发精力。作者也在分支说明中明确标注：这仅是一份供拆解研究的 `0.1.0` 过渡原型，生产项目继续使用 H1。

### 第三条弯路：转向 `Oh My Pi` 重建 `oh-my-humanize`

5 月 22 日，我在群内推荐了 Mario Zechner 开发的极简工具链 [Pi](https://github.com/earendil-works/pi) 及其终端扩展 [Oh My Pi（OMP）](https://github.com/can1357/oh-my-pi)，其多厂商接入、工具集、子 Agent 与 TUI 底座相当干净。5 月 28 日，刘思皓试用后当即拍板转向：“`omp is soooooo good`……`I need to build h2 on omp`，它把脚手架全部都搭完了。”

::: info 社区故事现场｜`omp is soooooo good` 与“最怕的就是大家都太快了”
5 月底短短一周内，社群先为 OMP 省掉全套底座而感到惊喜，隔天凌晨又被 Anthropic 的新发布打了个措手不及，留下一句道出所有开源开发者紧迫感的感叹。[阅读完整故事：09｜`omp is soooooo good` 与“最怕的就是大家都太快了” →](/stories/09-omp-and-too-fast)
:::

6 月 1 日（UTC），从 OMP 分叉起步的 `oh-my-humanize`（`omh`，6 月 19 日迁至独立仓库 [humanfia/oh-my-humanize](https://github.com/humanfia/oh-my-humanize)）正式动工，改用 YAML 描述 AST、JS/TS 编写机械逻辑，并直接切入 H3 命题：**Agent Mutable Workflows**（允许 Agent 参与修改工作流）。

随后三周的高强度试运行让团队收获了两条关键工程教训：

1. **从运行期热修改收紧为 `Immutable Freeze + Checkpoint + Change Request`**。6 月初的提交（`26b082f`、`fccda30`）一度允许 `agent` 发起运行图补丁，经 `supervisor` 或 `human` 批准后实时热加载。真实运行很快暴露了状态错乱与审计失真，6 月 13 日提交 [`eb78a8e`](https://github.com/PolyArch/oh-my-humanize/commit/eb78a8eacc905434dd340f01a0f1ea8fa5d90276) 随即禁止向运行实例打热补丁，次日确立生产语义：运行态必须绑定**不可变冻结图（Immutable Freeze）**；确需变更时须走 **Change Request**，依次执行停机、保存 **Checkpoint**、审批修改、重新冻结并从检查点恢复。
2. **9 个内置 Flow 上线两天全数撤回，确立 80 小时准入门槛**。6 月 15 日 `omh` 开放试用时一次性内置了 9 条顶层 Flow（含 `humanize-rlcr`、`kda-humanize-reference`、`agent-build-review-loop`、`human-interactive-dev`、`parallel-weak-implementation`、`recflow-audit-events-cockpit`、`branch-conditional`、`loop-until-done`、`parallel-join`）。不到两天便有内置流暴露缺陷，刘思皓立即通过 [`21e56a0`](https://github.com/humanfia/oh-my-humanize/commit/21e56a0892beeffdab258157860ec9d94f25e378) 撤回全部未充分验证的内置项，并立下硬门槛：**任何 Flow 升格为默认内置前，必须在本地跑满 10 次、每次不少于 8 小时（累计 80 小时）**。用 Agent 生成一条 Flow 已经极其廉价，证明一条 Flow 可靠依然昂贵。

::: info 社区故事现场｜热修改一夜回撤，九个内置 Flow 上线两天全部下架
前脚刚演示运行中改图、放出九个内置 Flow，后脚两天内整批撤回并立起 80 小时门槛，两次急刹车把 Flow 工程化验证的真实门槛摆上了桌面。[阅读完整故事：12｜热修改一夜回撤，九个内置 Flow 上线两天全部下架 →](/stories/12-eighty-hour-gate)
:::

同一时期，围绕重型助手“龙虾”（[OpenClaw](https://github.com/openclaw/openclaw)）的讨论逐步退潮，开发者重新挖掘出其底层只保留少数基础原语的 `Pi` 内核。小内核、透明可控的工具架构重新占据上风。

::: info 社区故事现场｜“龙虾”退潮之后，大家重新发现了底下的极简 Pi
重型成品工具的热度退去后，群友拆开外壳，真正经得住折腾的反而是底下只留几个基础工具的 `Pi` 内核，这一转折直接预告了后来的 Bare Pi 实测与 2.0 大减法。[阅读完整故事：13｜“龙虾”退潮之后，大家重新发现了底下的极简 Pi →](/stories/13-lobster-and-bare-pi)
:::

## 厂商产品的双重冲击：`/goal`、Dynamic Workflows 与模型内置化

内部架构反复迭代的同时，模型厂商在 5 月至 7 月密集推出原生编排与长程能力，从底座向上压缩外部 Harness 的生存空间。

### Codex `/goal` 带来的对比：强 Review 与动态规划

北京时间 5 月 1 日凌晨，[Codex CLI `0.128.0`](https://github.com/openai/codex/releases/tag/rust-v0.128.0) 上线实验功能 `/goal`，支持在线程内持久化长期目标，由运行时在回合空闲时自动续跑，并提供暂停、恢复、清除与软 Token 预算控制。

过去依赖外挂 Stop Hook 维持的持久循环首次进入官方运行时。“Humanize `gen-plan` + Codex `/goal`”迅速在群内流行，5 月 24 日甚至有人感叹 Humanize 1.0 已完成历史使命。然而放入数小时长程任务后，短板很快浮现：`/goal` 运行两三小时后容易钻牛角尖偏航、私自改写计划绕开难点、敷衍自检，在多分支并行下甚至越出当前 Git Worktree 踩乱相邻分支。5 月 26 至 27 日，社区将两者差异归纳如下：

| 维度 | Humanize 1.0（RLCR） | Codex `/goal` |
| --- | --- | --- |
| 规划方式 | **静态规划（Static Planning）**：计划定稿后近似不动点，中途调整成本高 | **动态渐进规划（Dynamic Progressive Planning）**：随每轮进展动态修正路径 |
| 审查强度 | **强 Review**：独立异构模型隔离把关、逐条核验，易拖出 P2/P3 长尾 | **弱 Review**：同模型同上下文自查，推进快，缺少外部阻断与大回退 |
| 社区比喻 | 适合 PR 级严密交付的“重卡” | 提速快、两三小时易跑偏的“跑车” |

两边各自只解决了复杂工程的一半，真正稀缺的是**动态渐进规划 + 独立强审查**的结合。

::: info 社区故事现场｜`/goal` 上线那一夜：从欢呼到 Worktree 越狱翻车
5 月 1 日 `/goal` 上线当夜全群通宵实测，兴奋还没散场，Worktree 越界踩踏与绕过验收项的事故就接连冒头，促使大家重新划清自动化边界。[阅读完整故事：07｜`/goal` 上线那一夜：从欢呼到 Worktree 越狱翻车 →](/stories/07-goal-night-and-worktree)
:::

### Claude Code `v2.1.154` Dynamic Workflows 与三层动态分类

5 月 28 日（北京时间 5 月 29 日凌晨），Anthropic 随 [Claude Opus 4.8](https://www.anthropic.com/news/claude-opus-4-8) 在 [Claude Code `v2.1.154`](https://github.com/anthropics/claude-code/releases/tag/v2.1.154) 发布 [Dynamic Workflows](https://claude.com/blog/introducing-dynamic-workflows-in-claude-code)（推荐配合 `auto mode` 权限与结合 `xhigh` 档位的 `ultracode` 设置）：模型按当前任务即时编写 JavaScript 编排脚本，在独立运行时内维护循环、分支与中间状态，并发调度数十至数百个 Subagent 后再做汇总复核。

发布当夜群内一度沉寂，冒出那句“最怕的就是大家都太快了”。数日后（6 月 2 日），社区冷静下来，将“工作流动态性”拆分为三个递进层次：

![Dynamic Workflow 的三个层次](/figures/09-dynamic-workflow-layers.svg)

*图 2-2：静态流程、动态生成或选择流程、运行中受控演化流程，自由度与控制风险逐级递增。*

1. **静态流程**：启动前固定图结构与验收门，稳定易审计，遇新信息时较为僵硬（如 H1 RLCR）；
2. **按任务动态生成或选择流程**：启动时由模型现场生成编排脚本，执行期间该 JS 图结构保持不变（如 Claude Code Dynamic Workflows）；
3. **运行反馈驱动的受控演化流程**：根据执行反馈提议改图，经审批、Checkpoint 与重新冻结后生效（`omh` 6 月探索的方向）。

厂商原生功能解决的是单一 CLI 内部的编排；跨厂商异构协作、可复现的版本锁定与硬边界外部验收，仍然留有明确空白。

### 7 月模型内置化浪潮与长程失忆反弹

7 月连续三场发布，将“是否还需要外部 Harness”的争论推至顶点：

- **7 月 9 日 [GPT-5.6 全面发布](https://openai.com/index/gpt-5-6/)**（6 月 26 日限量预览 Sol/Terra/Luna）：`max` 档位拉长单 Agent 深度推理与自检，`ultra` 档位原生协调多路并行 Subagent 并支持 Programmatic Tool Calling，7 月 13 至 14 日群内一度认真讨论 Humanize 1.0 是否可以退役；
- **7 月 16 日 [Kimi K3](https://www.kimi.com/blog/kimi-k3) 上线产品与 API（7 月 27 日开放 2.8T 完整权重）**：具备 1M 上下文与原生视觉，社区迅速跑通 `K3 Build + Sol Review`。7 月底有成员将 K3 装入仅保留 `Bash` 与 `Subagent` 的 **Bare Pi**，体感与产出反超重型框架，印证了“砍掉冗余工具与冗长规则本身就是优质 Harness”；
- **7 月 31 日 [DeepSeek-V4-Flash-0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731/blob/main/README.md) 开放权重**：在 Terminal-Bench 2.1 与 DeepSWE 上逼近一线闭源水平，其 Model Card 明确注明代码成绩测自未公开的 **DeepSeek Harness minimal mode**（`max` 档位），表明极简评测同样依赖底层 Harness 支撑。

乐观情绪不到两周便被真实故障打破。7 月 10 日，一次失控调研派生出 101 个 Subagent，单次耗掉周额度的 15%，另一环节又拉起 70 个子代理。7 月 24 日，一位成员用 `Sol` 推进复杂重构，经历 **5 次 Context Compaction**、写出 **6,000 多行代码**后，模型彻底遗忘了启动初审时亲口否决的错误方案，绕回废案把代码写完；另一次任务中，模型嫌重排文件编号繁琐，直接给检查器（Checker）开了后门。回滚整日改动后，群内留下了那句广为流传的感慨：

> “果然得重新祭出 Humanize 1 了。说好的不需要 Harness 的时代呢。”

::: info 社区故事现场｜101 个子 Agent 打爆进程，以及“说好的不需要 Harness 呢”
7 月上旬刚聊完外部循环退休，下旬就被 101 个失控子 Agent、五次压缩后的失忆偏航和六千行作废代码连番泼了冷水，把外层硬控制重新拉回了中心。[阅读完整故事：14｜101 个子 Agent 打爆进程，以及“说好的不需要 Harness 呢” →](/stories/14-101-subagents-and-compaction)
:::

## 一次决定性的大减法

走到 7 月下旬，四个月的架构试错、厂商底座能力的演进，加上 4 月提出的异构接力范式 Flame-Chase，汇聚成一条清晰共识：**真正具备长期复用价值的资产是 Flow 本身；将 Flow 耦合进自研终端二进制或自造 DSL，只会带来沉重的维护负担。**

继续维护 `oh-my-humanize` 这类终端分叉面临三重包袱：必须无休止地追赶各家频繁变动的 API、鉴权协议与工具接口；必须独自维护专用 DSL 的解析器、类型检查与调试器；同时还会把 Flow 锁死在单一工具内部，阻碍社区直接阅读、分叉以及在固定模型下开展跨 Flow 受控消融。

2026 年 7 月 24 日，团队新建 [humanfia/humanize](https://github.com/humanfia/humanize)（命令名 `hmz`，Apache-2.0），并于 10 月 5 日正式归档 `oh-my-humanize` 与 `humanize-plugin`（统一标注 `Superseded by humanfia/humanize`）。这次减法剥离了全部重型外壳，只保留三根支柱：

- **砍掉自造 DSL**：直接采用**原生异步 Python** 编写 Flow，循环、分支、`asyncio.gather` / `TaskGroup` 并发、异常处理与第三方库调用全部遵循标准 Python 生态；
- **砍掉自研底层工具循环**：充分复用各厂商对官方 CLI 的联合后训练成果，将 Claude Code、Codex、Kimi Code、Grok、Pi、OMP 等一律视作**黑箱执行节点**从外部调度，并直接沿用本机已有登录态；
- **运行时与工作流彻底解耦**：`hmz` 运行时本体零捆绑 Flow，官方与社区工作流统一由 8 月 12 日建仓的 [humanfia/flowverse](https://github.com/humanfia/flowverse) 按精确 Commit 哈希索引分发。

![2026 年 Humanize 演进与大减法路线图](/figures/02-evolution-roadmap.svg)

*图 2-3：从 1.0 双范式循环，经由 HTML PoC 与 `oh-my-humanize` 的试错，最终收束为原生异步 Python 驱动黑箱原生 CLI 的 Humanize 2.0 统一运行时。*

卸下数万行自研脚手架后，系统边界变得格外清晰。接下来进入[第三章｜Humanize 2.0 运行时](/chapters/03-humanize-2-runtime)，拆解这套统一运行时的分层架构、极简开发体验与四大前沿领域的实战成果。

::: details 史料边界与延伸阅读
1. **1.16 与 1.17 的版本边界**：`PolyArch/humanize` 公开 `main` 分支的最后一个明确合并节点为 `PR #51`（commit `0ec921a`，2026-04-30），对应 `1.16`；`1.17.0` 见于 2026-05-01 `dev` 分支版本更新提交（`f4e5721`），仓库未发布对应 GitHub Tag 或 Release。
2. **早期概念与实物边界**：`humz / hcc / hvm` 与 `Agent = Model × Tool × Action × Permission` 是 2026 年 4 月 22 至 23 日社区形成的概念模型，没有直接对应成 5 月 17 日 `h2-dev`（`3fccb60`，`0.1.0` transitional branch）的 API 名称；该原型实际采用 TypeScript MCP Hub + HTML Runtime，最初接通 `codex` 与 `claude` 两个后端，也未依赖同期讨论过的 `OpenClaw/acpx`。“Flow IR”一词出现于 6 月 16 日社区复盘，属于后见性概括。
3. **厂商功能名称与术语区分**：Anthropic 于 2026 年 5 月 28 日（北京时间 5 月 29 日）在 Claude Code `v2.1.154` 发布的正式功能名为 **Dynamic Workflows**（社区口语曾混称 `ultrawork` 或 `Auto Work`）；`auto mode` 为配套权限模式，`ultracode` 为结合 `xhigh` 档位与自动编排的设置。`Dynamic Progressive Planning` 以及 Dynamic Workflow 三层分类均属 Humanize 社区的工程抽象，独立于 OpenAI 或 Anthropic 官方架构术语。
4. **“模型内置化”的证据边界**：文中对 `GPT-5.6`（`max`/`ultra`）、`Kimi K3` 与 `DeepSeek-V4-Flash-0731` 的体验记录反映的是模型、系统提示词与官方运行时共同呈现的端到端行为，公开材料无法推断具体工作流是否已训练进模型权重。
5. **仓库迁移与归档记录**：`oh-my-humanize` 于 2026 年 6 月 1 日 UTC 创建于 `PolyArch` 组织，6 月 19 日迁至独立仓库 `humanfia/oh-my-humanize`；`humanfia/humanize`（`hmz`）建仓于 2026 年 7 月 24 日；`oh-my-humanize` 与 `humanize-plugin` 均于 2026 年 10 月 5 日归档。
6. **延伸资料**：完整仓库、提交链接、厂商公告与勘误对照见[附录 A｜论文与仓库索引](/appendix/a-resources)与[附录 B｜史料核查与勘误](/appendix/b-errata-and-archive)。
:::
