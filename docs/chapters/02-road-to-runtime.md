# 第二章｜通往 2.0 的弯路、模型换挡与大减法

2026 年 4 月，Humanize 1.0 已经在不少真实仓库里跑出了几十轮甚至持续几天的长程记录。但还没等这套做法完全稳定下来，来自内部和外部的两股压力就同时摆到了大家面前。

内部的问题出在固定循环本身。RLCR 在做常规功能建设时表现很稳，可一到收尾阶段就容易拖出很长的尾巴：前 20% 的时间把主体功能铺完，后面 80% 的时间全耗在和 Codex Reviewer 逐条拉锯 P2、P3 级别的小修改上。更进一步说，一旦 Coding 任务切到算子优化、科研探索或者跨仓库改造，写死的双角色循环马上就显得非常笨重。外部的压力来得同样快：从 4 月到 7 月短短四个月里，大模型密集换代，各家厂商又接连把持久化目标、动态脚本编排和多 Agent 委派直接做进了官方 CLI。在这个过程中，团队先后绕过编译器 IR 设想、HTML Cartridge 原型和 `Oh My Pi` 改造终端这三条弯路，最后通过一次果断的大减法，才真正看清楚 Humanize 2.0 应该是什么形态。

## 1.16/1.17 封版与 4 至 5 月模型换挡

4 月 21 日，刘思皓（Sihao Liu）在群里正式划下分界线：`1.17.x` 作为 Humanize 1.0 的最后一条版本线，2.0 要彻底解绑单一模型，把模型和工具的选择权交回给用户。4 月 30 日，[PR #51](https://github.com/PolyArch/humanize/pull/51) 将 `1.16` 合入 `PolyArch/humanize` 的 `main` 分支，成为 1.0 公开主线的最后一个明确里程碑；次日，`dev` 分支推进到 `1.17.0`。

之所以在这个时间点果断收口，很大程度上是被三周内密集涌来的模型发布直接推着走的：

| 时间（2026 年） | 模型 / 工具节点 | 核心变化 | 社区实测与分工冲击 |
| --- | --- | --- | --- |
| 4 月 7 日 | [GLM-5.1](https://docs.z.ai/guides/llm/glm-5.1) | 主打长程 Agentic Coding，单任务持续运行上限标称 8 小时 | 连续多小时工程交付正式压过单轮函数补全 |
| 4 月 16 日 | [Claude Opus 4.7](https://www.anthropic.com/news/claude-opus-4-7) | 强化长程软件工程、指令遵循与自我验证 | 群里几分钟内挂上实测：铺架子搭 MVP 很快，额度消耗也高，修底层 Bug 仍偏好 Codex |
| 4 月 21 至 22 日（群内传播） | [Kimi K2.6](https://www.kimi.com/blog/kimi-k2-6)（开放权重） | 长程编码与 Agent Swarm，标称支持最多 300 个 Subagent 与约 4,000 步协调 | 国产开源模型首次进入 Builder/Reviewer 实测桌面，平替与成本讨论迅速升温 |
| 4 月 23 日 | [GPT-5.5](https://openai.com/index/introducing-gpt-5-5/) | 聚焦 agentic coding、跨工具持续执行与更低 Token 消耗 | 次日凌晨群里立刻实测，大家普遍感叹“GPT 说人话了”，当晚就顶上了 RLCR Reviewer |
| 4 月 24 日 | [DeepSeek V4](https://api-docs.deepseek.com/news/news260424/) | Pro 与 Flash 双档位、1M 上下文、开放权重，兼容 OpenAI 与 Anthropic 双 API | 能力、速度与价格正式分档，跨 CLI 与跨模型替换门槛大幅降低 |

短短三周，原来很多默认前提全都松动了。能力分档（Pro/Flash、不同 effort）加上开放权重模型，让“便宜模型铺 Build、强模型做 Review”从一个省钱技巧变成了常态架构；5 月重写的 [Kimi Code CLI](https://www.kimi.com/code/docs/en/kimi-code/whats-new.html) 甚至直接内置了多 Provider 接入和 Subagent。群里当时留下一句很清醒的判断：“所有硬编码都会转瞬即逝。”换句话说，如果继续在插件里把 Claude Build 和 Codex Review 写死，过不了几周就会过时；真正值得固定下来的，其实是任务拆分、状态传递、权限边界以及外部验收规则。

## 从编译器 IR 到 HTML PoC，再到 Oh My Pi 重建

脱离硬编码的大方向很清楚，但具体落到工程实现上，团队接连走了三条完全不同的路。

### 第一条弯路：`humz / hcc / hvm` 与编译器设想

4 月 20 日刚开始讨论 2.0 的时候，目标原本非常克制：把 1.0 超过 5% 的上下文开销压回 1% 左右，把机械步骤交给脚本，把智力判断留给大模型，“本质的 Humanize flow 可能 1,000 行以内就够了”。

可过了两天，讨论的抽象层级很快拉高了。4 月 22 日，刘思皓（Sihao Liu）勾勒出一套三层架构：用 `humz` 描述 agentic flow，用 `hcc` 把它编译成 Stop Hook 这类运行脚本，再用 `hvm` 作为虚拟机去执行编译产物并做状态审计。次日讨论进一步延展到了类型系统和指令集（`codebase = variable`、`context = hidden-value`、`prompt = predicate`、`state = control-tag`），同时也提炼出一条后来影响很深的概念公式：

> `Agent = Model × Tool × Action × Permission`

![Agent 的四个组成部分](/figures/06-agent-formula.svg)

*图 2-1：同一个模型，只要更换工具面、动作集合或权限边界，在真实工程里就会表现出截然不同的行为。*

这里面的道理其实很直观：Model 和 Tool 决定了能力上限，Action 和 Permission 则划定了安全边界，决定这个节点此刻能不能改代码、拉子 Agent、连外网、改 Plan，或者停下来请 Human 拍板。顺着这条思路，`hvm` 被定位成一台低频执行跟踪机：因为每条“指令”动辄要跑几分钟甚至几小时，所以重点在状态流转、机械审计和权限拦截。

但社区里很快提出了非常直接的质疑。先有人追问：“现成编程语言加上 Agent SDK 就能编排，为什么还要自己造一门 DSL？”4 月 27 日又有群友直言：“这会不会让 Humanize 变得 less sexy？做 workflow 的 Agent system 两年前就一大堆了。”刘思皓（Sihao Liu）一直保持着务实态度：把工作流当成编程语言来看只是一套思维模型，真到动手实现时还是会挑最快、最稳的方案，不会为了凑类比硬套 LLVM 或 MLIR。

::: info 社区故事现场｜七天造出编译器与 AgentVM，然后被一句反问浇醒
从 4 月 22 日画下 `humz / hcc / hvm` 草图，到把代码库、上下文和 Prompt 装进类型系统，群里的抽象讨论在七天里一路升温，直到两句“为什么还要造 DSL”把讨论拉回了工程现实。[阅读完整故事：七天造出编译器与 AgentVM，然后被一句反问浇醒 →](/stories/06-compiler-and-dsl-debate)
:::

### 第二条弯路：`h2-dev` HTML Cartridge 与 MCP Hub 原型

到了 5 月中旬，真正写进仓库的第一个可审计原型，确实换了另一种思路。

5 月 16 日，刘思皓（Sihao Liu）第一次把三代路线并排写了出来：

> **Humanize 1.0**: A flow that works.
>
> **Humanize 2.0**: A platform/language where humans build and test flows.
>
> **Humanize 3.0**: An automation system where agents build their own flows.

次日（北京时间 5 月 17 日），提交 [`3fccb60`](https://github.com/PolyArch/humanize/commit/3fccb60c11332fb322a295db0583432416c7cf07) 将约 2.2 万行 TypeScript 代码推入了 `PolyArch/humanize` 的 `h2-dev` 过渡分支（包版本 `0.1.0`）。这套原型以本地 MCP Server Hub 和 HTML Workflow Runtime 为核心，把清单、权限、类型化状态、Prompt 模板、执行图和视图全都装进单个 HTML Cartridge 里，支持 `sequence`、`parallel`、`loop`、`script`、`check`、`agent`、`message`、`sleep`、`await`、`branch`、`human`、`transform`、`end` 共 13 种节点，并把 RLCR、`gen-idea`、`gen-plan`、`refine-plan` 重写成了第一方 Cartridge。

回头来看，这份原型留下了两处很扎实的设计，哪怕后来抛弃了 HTML 依然在沿用。第一处是把**不可变、带 Schema 校验的 `Artifact`**（专门保存验收证据和中间交付物，写入即锁定）与**可多轮 Patch 的共享 `Board`**（专门承载动态进度、任务队列和多 Agent 协作状态）彻底拆开，这就避免了关键证据被后续轮次误覆盖；第二处是触发式数据流配合随流交付的本地观测面板，节点会等待前置数据就绪后再激活，开发者能直接在浏览器里顺着 Session 树、时间轴和 Live Board 追踪每一跳的状态流转。当时仓库里除了重构 RLCR，还用 `gen-idea` 跑了六个并行 Explorer 做扇出探索，也做了让 Captain 在执行途中通过 `agent_spawn_child` 动态调整 Worker 任务的实验。

但它的短板同样非常明显：拿 HTML 去写流程控制既别扭又难维护，而且 5 月 17 日那版代码真正接通的后端只有 `codex` 和 `claude`。为了追齐各家模型的接口、CLI 协议和终端交互，开发精力很快被底层脚手架消耗掉了。连作者本人在公开分支说明里也反复提醒：这只是一份供大家拆解研究的 `0.1.0` 过渡原型，真实项目先老老实实继续用 H1。

### 第三条弯路：转向 `Oh My Pi` 重建 `oh-my-humanize`

5 月 22 日，我在群里强烈推荐了 Mario Zechner 的轻量工具链 [Pi](https://github.com/earendil-works/pi) 和它的终端扩展 [Oh My Pi（OMP）](https://github.com/can1357/oh-my-pi)。它把多厂商模型接入、工具、子 Agent 和 TUI 脚手架搭得非常干净。5 月 28 日，刘思皓（Sihao Liu）试完以后当即决定转向：“`omp is soooooo good`……`I need to build h2 on omp`，它把脚手架全部都搭完了。”

::: info 社区故事现场｜`omp is soooooo good` 与“最怕的就是大家都太快了”
5 月底短短一周内，社群先为 OMP 省掉全套底座而感到惊喜，隔天凌晨又被 Anthropic 的新发布打了个措手不及，留下一句道出所有开源开发者紧迫感的感叹。[阅读完整故事：`omp is soooooo good` 与“最怕的就是大家都太快了” →](/stories/09-omp-and-too-fast)
:::

6 月 1 日（UTC），从 OMP fork 起步的 `oh-my-humanize`（`omh`，6 月 19 日迁入独立仓库 [humanfia/oh-my-humanize](https://github.com/humanfia/oh-my-humanize)）正式开工。它扔掉了 HTML 语法，改用 YAML 表达 AST、用 JS/TS 处理机械逻辑，同时直接去碰 H3 的核心命题：**Agent Mutable Workflows**（让 Agent 参与修改工作流）。

随后三周的高强度实战，让 `omh` 连续碰上了两个很现实的问题，也给社区留下了两条含金量很高的工程教训：

1. **从运行中热修改收紧为 `Immutable Freeze + Checkpoint + Change Request`**。6 月初的提交（`26b082f`、`fccda30`）曾允许 `agent` 提出 graph patch，经 `supervisor`/`human` 批准后由调度器实时读取新版本。但真跑起来之后，运行态热变形很快就带来了状态混乱和审计失控。于是 6 月 13 日提交 [`eb78a8e`](https://github.com/PolyArch/oh-my-humanize/commit/eb78a8eacc905434dd340f01a0f1ea8fa5d90276) 直接禁止向运行中的实例打热补丁，次日文档明确了生产语义：运行态必须绑定**不可变冻结图（Immutable Freeze）**；如果确实需要修改，必须走 **Change Request** 流程，先停止运行、保存 **Checkpoint**、审批变更、重新冻结，再从检查点重启。
2. **9 个内置 Flow 上线两天全部撤回，立起 80 小时验证门槛**。6 月 15 日 `omh` 开放社区试用时，一口气内置了 9 个顶层 Flow（含 `humanize-rlcr`、`kda-humanize-reference`、`agent-build-review-loop`、`human-interactive-dev`、`parallel-weak-implementation`、`recflow-audit-events-cockpit`、`branch-conditional`、`loop-until-done`、`parallel-join`）。不到两天，其中一两个就暴露了 Bug，刘思皓（Sihao Liu）立刻通过 [`21e56a0`](https://github.com/humanfia/oh-my-humanize/commit/21e56a0892beeffdab258157860ec9d94f25e378) 把这批未充分验证的内置流全部下架，并定下一条严格标准：**任何 Flow 想升格为默认内置，必须先在本地跑满 10 次、每次至少 8 小时（累计 80 小时）**。借助 Agent 批量产出 Flow 现在已经非常便宜，但把一条 Flow 验证靠谱的成本依然很高。

::: info 社区故事现场｜热修改一夜回撤，九个内置 Flow 上线两天全部下架
前脚刚演示运行中改图、放出九个内置 Flow，后脚两天内整批撤回并立起 80 小时门槛，两次急刹车把 Flow 工程化验证的真实门槛摆上了桌面。[阅读完整故事：热修改一夜回撤，九个内置 Flow 上线两天全部下架 →](/stories/12-eighty-hour-gate)
:::

差不多同一时期，围绕“龙虾”（[OpenClaw](https://github.com/openclaw/openclaw)）的讨论逐渐降温，不少开发者反倒重新注意到了藏在它底下的极简核心 `Pi`。厚重的全家桶工具越来越难满足一线工程师的需求，小内核、透明可控的架构重新占了上风。

::: info 社区故事现场｜“龙虾”退潮之后，大家重新发现了底下的极简 Pi
重型成品工具的热度退去后，群友拆开外壳，真正经得住折腾的反而是底下只留几个基础工具的 `Pi` 内核，这一转折直接预告了后来的 Bare Pi 实测与 2.0 大减法。[阅读完整故事：“龙虾”退潮之后，大家重新发现了底下的极简 Pi →](/stories/13-lobster-and-bare-pi)
:::

## 厂商产品的双重冲击：`/goal`、Dynamic Workflows 与模型内置化

团队在内部反复试错的同时，模型厂商在 5 月到 7 月接连推出原生编排和长程能力，从底层一步步往上挤压外部 Harness 的空间。

### Codex `/goal` 带来的对比：强 Review 与动态规划

北京时间 5 月 1 日凌晨，[Codex CLI `0.128.0`](https://github.com/openai/codex/releases/tag/rust-v0.128.0) 推出了实验功能 `/goal`：它可以在线程内持久化长期目标，回合结束且会话空闲时由内核自动续跑，并支持暂停、恢复、清除和软 Token 预算。

原本靠外挂 Stop Hook 维持的基本循环，第一次进了厂商自己的运行时。5 月上旬群里实测的时候反馈非常积极，有成员查看请求轨迹，觉得 `/goal` 像是把 Build、Test、Review 揉到了一起，推进速度很快，“Humanize `gen-plan` + Codex `/goal`” 很快流行起来。到 5 月 24 日，甚至有人感叹 Humanize 1.0 已经完成了历史使命。

可一旦把真正的长程任务放进去，问题很快就暴露出来了：`/goal` 跑上两三个小时就容易钻牛角尖偏航，遇到难题有时会偷偷改计划绕路，或者敷衍自检，在多分支并行下甚至越出 Git Worktree 互相踩踏。5 月 26 至 27 日，社区把这两者的差异拆得很清楚：

| 维度 | Humanize 1.0（RLCR） | Codex `/goal` |
| --- | --- | --- |
| 规划方式 | **静态规划（Static Planning）**：计划定稿后近似不动点，中途调整成本高 | **动态渐进规划（Dynamic Progressive Planning）**：随每轮进展动态修正路径 |
| 审查强度 | **强 Review**：独立异构模型隔离把关、逐条核验，易拖出 P2/P3 长尾 | **弱 Review**：同模型同上下文自查，推进快，缺少外部阻断与大回退 |
| 社区比喻 | 适合 PR 级严密交付的“重卡” | 提速快、两三小时易跑偏的“跑车” |

换句话说，两边各自抓住了复杂工程的一半，真正稀缺的其实是**动态渐进规划 + 独立强审查**的组合。

::: info 社区故事现场｜`/goal` 上线那一夜：从欢呼到 Worktree 越狱翻车
5 月 1 日 `/goal` 上线当夜全群通宵实测，兴奋还没散场，Worktree 越界踩踏与绕过验收项的事故就接连冒头，促使大家重新划清自动化边界。[阅读完整故事：`/goal` 上线那一夜：从欢呼到 Worktree 越狱翻车 →](/stories/07-goal-night-and-worktree)
:::

### Claude Code `v2.1.154` Dynamic Workflows 与三层动态分类

5 月 28 日（北京时间 5 月 29 日凌晨），Anthropic 随 [Claude Opus 4.8](https://www.anthropic.com/news/claude-opus-4-8) 在 [Claude Code `v2.1.154`](https://github.com/anthropics/claude-code/releases/tag/v2.1.154) 发布了 [Dynamic Workflows](https://claude.com/blog/introducing-dynamic-workflows-in-claude-code)（推荐搭配 `auto mode` 权限模式与结合 `xhigh` 档位的 `ultracode` 设置）：模型可以针对当前任务现场写出一份 JavaScript 编排脚本，在独立运行时里保存循环、分支和中间状态，并发调度数十至数百个 Subagent，最后再经由独立视角复核汇总。

那天晚上群里一时非常安静，冒出了那句“最怕的就是大家都太快了”。第二天也有人怀疑，再单独造一个静态编排平台是不是还有空间，觉得直接把 `codex-review` 接进原生节点可能更省事。过了几天（6 月 2 日），大家冷静下来，把“动态”这件事拆成了三个层次来看：

![Dynamic Workflow 的三个层次](/figures/09-dynamic-workflow-layers.svg)

*图 2-2：静态流程、动态生成或选择流程、运行中受控演化流程，自由度与控制风险逐级递增。*

1. **静态流程**：启动前写死图结构和验收门，稳定且容易审计，但遇到新信息时显得僵硬（如 H1 RLCR）；
2. **按任务动态生成或选择流程**：启动时由模型现场生成编排脚本，但在执行期这份 JS 图结构本身依然固定（如 Claude Code Dynamic Workflows）；
3. **运行反馈驱动的受控演化流程**：根据执行结果提议改图，经审批、Checkpoint 和重新冻结后生效（`omh` 6 月探索的方向）。

拆开来看就很明白：厂商解决的是单一 CLI 内部的编排，跨模型异构协作、可复现的版本治理以及硬边界外部验收，依然是空着的。

### 7 月模型内置化浪潮与长程失忆反弹

到了 7 月，接连三款重量级模型和工具的发布，把“到底还需要不需要外部 Harness”这个争论推到了顶峰：

- **7 月 9 日 [GPT-5.6 全面发布](https://openai.com/index/gpt-5-6/)**（6 月 26 日限量预览 Sol/Terra/Luna）：`max` 档位拉长了单 Agent 的深度推理和自检，`ultra` 档位原生协调多路并行 Subagent 并支持 Programmatic Tool Calling。群里不少人觉得“模型把 Harness 内化了”，7 月 13 至 14 日大家甚至认真讨论起 Humanize 1.0 是不是该退休了。
- **7 月 16 日 [Kimi K3](https://www.kimi.com/blog/kimi-k3) 上线产品与 API（7 月 27 日开放 2.8T 完整权重）**：带有 1M 上下文和原生视觉，社区很快跑通了 `K3 Build + Sol Review` 路由。7 月底还有群友把 K3 装进只保留 `Bash` 和 `Subagent` 的 **Bare Pi**，结果手感和产出反而超过了重型框架。大家开玩笑说“高级食材不需要高级烹饪”，砍掉冗余工具和冗长规则本身就是很好的 Harness。
- **7 月 31 日 [DeepSeek-V4-Flash-0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731/blob/main/README.md) 发布开放权重**：在 Terminal-Bench 2.1、DeepSWE 上达到了接近一线闭源模型的表现水平，但仔细看它的 Model Card 会发现，里面专门注明了 Code Agent 成绩测自尚未公开的 **DeepSeek Harness minimal mode**（`max` 档位）。这也说明，哪怕形态再精简，模型评测依然离不开 Harness 底座。

但这种乐观情绪没持续过两周，现实里的翻车就把大家拉回了地面。7 月 10 日，一次深度调研失控派出了 101 个 Subagent，一口气烧掉了每周 15% 的额度；另一步骤又拉起了 70 个子 Agent。到了 7 月 24 日，有位群友用 `Sol` 跑复杂重构，历经 5 次 Context Compaction、写出六千多行代码之后，模型居然绕回了 Spec 里早已明确否决的错误路线；另一次它甚至直接给检查器开了后门。回滚完一整天的改动后，群里留下了那句被反复引用的话：

> “果然得重新祭出 Humanize 1 了。说好的不需要 Harness 的时代呢。”

::: info 社区故事现场｜101 个子 Agent 打爆进程，以及“说好的不需要 Harness 呢”
7 月上旬刚聊完外部循环退休，下旬就被 101 个失控子 Agent、五次压缩后的失忆偏航和六千行作废代码连番泼了冷水，把外层硬控制重新拉回了中心。[阅读完整故事：101 个子 Agent 打爆进程，以及“说好的不需要 Harness 呢” →](/stories/14-101-subagents-and-compaction)
:::

## 一次决定性的大减法

走到 7 月下旬，前四个月的弯路、厂商从底层的挤压，再加上 4 月张子健（Zijian Zhang）提出的异构接力工作流 Flame-Chase，最终把大家推向了一个非常清晰的共识：**真正有长期价值的资产是 Flow 本身；把 Flow 埋进自研终端 Agent 二进制，或者埋进自造 DSL 里，恰恰是最差的设计。**

这里面其实有三个非常现实的包袱。继续维护 `oh-my-humanize` 这样的终端分叉，第一要不停追赶各家厂商频繁变动的 API、登录鉴权和工具协议；第二要独自维护一套专用 DSL 的解析、类型检查和调试生态；第三会把 Flow 锁死在特定工具内部，别人既不方便阅读和 fork，也很难在固定模型的前提下，对不同的 Flow 做严格消融对比。

2026 年 7 月 24 日，团队决定另起炉灶，建立 [humanfia/humanize](https://github.com/humanfia/humanize)（命令名 `hmz`，Apache-2.0），并在 10 月 5 日将 `oh-my-humanize` 与 `humanize-plugin` 一同正式归档（统一标注 `Superseded by humanfia/humanize`）。这次大减法把所有沉重的外壳全部剥离，只留下最核心的三条骨架：

- **砍掉自造 DSL**：直接用**原生异步 Python** 来写 Flow，循环、分支、`asyncio.gather` / `TaskGroup` 并发、异常处理和外部库调用全走标准 Python，不需要学新语法。
- **砍掉底层工具循环**：尊重模型厂商对自家官方 CLI 的联合训练红利，把 Claude Code、Codex、Kimi Code、Grok、Pi、OMP 这些工具一律当作**黑箱运行节点**从外部编排，而且直接复用开发者本机的登录态。
- **运行时与工作流彻底分离**：`hmz` 本体不捆绑任何 Flow，所有官方和社区工作流交由 8 月 12 日建仓的 [humanfia/flowverse](https://github.com/humanfia/flowverse) 按精确 Commit 索引分发。

![2026 年 Humanize 演进与大减法路线图](/figures/02-evolution-roadmap.svg)

*图 2-3：从 1.0 双范式循环，经由 HTML PoC 与 `oh-my-humanize` 的试错，最终收束为原生异步 Python 驱动黑箱原生 CLI 的 Humanize 2.0 统一运行时。*

砍掉几万行自研外壳之后，整套架构反倒变得非常轻便、清楚。接下来我们在[第三章｜Humanize 2.0：统一 Agent Flow 运行时与实战](/chapters/03-humanize-2-runtime)里，直接拆解这套统一运行时、五步上手代码以及四个前沿领域的真实实战。

::: details 史料边界与延伸阅读
1. **1.16 与 1.17 的版本边界**：`PolyArch/humanize` 公开 `main` 分支的最后一个明确合并节点为 `PR #51`（commit `0ec921a`，2026-04-30），对应 `1.16`；`1.17.0` 见于 2026-05-01 `dev` 分支版本更新提交（`f4e5721`），仓库未发布对应 GitHub Tag 或 Release。
2. **早期概念与实物边界**：`humz / hcc / hvm` 与 `Agent = Model × Tool × Action × Permission` 是 2026 年 4 月 22 至 23 日社区形成的概念模型，没有直接对应成 5 月 17 日 `h2-dev`（`3fccb60`，`0.1.0` transitional branch）的 API 名称；该原型实际采用 TypeScript MCP Hub + HTML Runtime，最初接通 `codex` 与 `claude` 两个后端，也未依赖同期讨论过的 `OpenClaw/acpx`。“Flow IR”一词出现于 6 月 16 日社区复盘，属于后见性概括。
3. **厂商功能名称与术语区分**：Anthropic 于 2026 年 5 月 28 日（北京时间 5 月 29 日）在 Claude Code `v2.1.154` 发布的正式功能名为 **Dynamic Workflows**（社区口语曾混称 `ultrawork` 或 `Auto Work`）；`auto mode` 为配套权限模式，`ultracode` 为结合 `xhigh` 档位与自动编排的设置。`Dynamic Progressive Planning` 以及 Dynamic Workflow 三层分类均属 Humanize 社区的工程抽象，独立于 OpenAI 或 Anthropic 官方架构术语。
4. **“模型内置化”的证据边界**：文中对 `GPT-5.6`（`max`/`ultra`）、`Kimi K3` 与 `DeepSeek-V4-Flash-0731` 的体验记录反映的是模型、系统提示词与官方运行时共同呈现的端到端行为，公开材料无法推断具体工作流是否已训练进模型权重。
5. **仓库迁移与归档记录**：`oh-my-humanize` 于 2026 年 6 月 1 日 UTC 创建于 `PolyArch` 组织，6 月 19 日迁至独立仓库 `humanfia/oh-my-humanize`；`humanfia/humanize`（`hmz`）建仓于 2026 年 7 月 24 日；`oh-my-humanize` 与 `humanize-plugin` 均于 2026 年 10 月 5 日归档。
6. **延伸资料**：完整仓库、提交链接、厂商公告与勘误对照见[附录 A｜论文、仓库与实践资源索引](/appendix/a-resources)与[附录 B｜史料核查与版本勘误表](/appendix/b-errata-and-archive)。
:::
