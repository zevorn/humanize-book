# 算力、基建与多 Agent 拓扑

当模型吞吐冲上几百 TPS、单价一路往下探、代码和验证流水线开始成十倍地放大并发之后，整个系统的账本结构和物理瓶颈，发生了很多人一开始完全没料到的变化。以前大家跑 Agent，最担心的永远是 API 账单爆表或者模型回复太慢；可真正把规模拉起来以后，你会发现最先顶不住的，往往变成了磁盘 I/O、本机内存、CI Runner 队列，甚至 Human 自己的注意力带宽。

也正是在这些一桩桩真实生产事故的倒逼之下，`hmz` 运行时从命令行雏形一路磨出了独立的 `Service` 层和桌面端，而多 Agent 协作拓扑也在真实项目里分化出了三条并行演化的实用路线。

---

## 从 `1:1` 到 `100:1`：沙箱成本倒挂与瓶颈的三次迁移

推理单价大幅下降之后，算力账本很快出现了明显的成本倒挂。

9 月 10 日，一位高校系统方向研究者分析完真实的云端运行账单，晒出一组很有冲击力的对比：跑 `DeepSeek V4 Flash` 这个量级的模型做自动化开发时，云沙箱计算费用和 API Token 费用已经接近 **`1:1`**；一旦任务切到 ALU 的 RTL 自动化研究加上 DC 综合、大型 C++/Rust 编译这类重计算场景，CPU 算力成本轻松就能冲到 Token 费用的 **`100:1`**。其实就在六天前的 9 月 4 日，另一位负责科研集群的高校研究者刚披露过一起集群事故：1,000 个 Agent 沙箱同时扇出执行一条普通的 `find` 命令，瞬间把 Ceph 存储打到 **3M IOPS** 并直接拖垮。

在这个过程中，**KV Cache 持久化**成了压低长程账单的关键底牌。10 月 21 日同一天，两家头部厂商先后亮出了自己的缓存基础设施：OpenAI 宣布把 API 缓存延长到 12 小时，并对登录用户的 Codex 会话永久保活缓存；DeepSeek 在 `DeepInfer` 仓库里披露，他们的推理集群动用了约 **100 PiB 的 SSD**（基于 3FS）专门存放 KV 缓存，Agent 保留 3 天、普通聊天保留 7 天（他们实测缩短到 3 天时，命中率只掉 0.5% 至 1%）。在大仓库里全自动跑 `Opus 5.5` 时，一线实测缓存命中率高达 **97.3% 至 99%**，这项指标直接决定了长程任务最终账单的量级。

更进一步说，Token 消费的两端也拉开了罕见的跨度：一头是个人 200 美元月费订阅第一次出现“单开一个项目用不完周额度”；另一头则是重度研发团队全面跨进了单日十亿到百亿级 Token 的量级。刘思皓单日开发 Token 破 **15B**；11 月 21 日行业报道披露，OpenAI 第 90 百分位研究员日均消耗约 **23,000 美元** Token（比 9 月又涨了 105%）；到了 12 月 1 日，群里一位做量化研发的重度开发者很平静地晒出自己**单月烧掉 `$120k` 的 Opus**，同时开 10 个主会话当成自己的 `attention head`，直言“1M 上下文暂时还撑不满一位 Human 的注意力”。

撑起这么高投入的，说到底还是工业级的 ROI。11 月 9 日群里争论大模型商业终局是不是只能卷消费级流量时，朱力耕（Ligeng Zhu）直接搬出制药巨头礼来的财报：礼来 2026 年前三季度赚了 **672 亿美元**，超过了七家头部 AI 厂商的营收总和，直言“数据终会过期，思维方式和时间才是护城河”。两天后的 11 月 11 日，他又展示合作团队用 `gcc -astra`（`-O4`）重写 Linux 软件包，让容器免费提速 **15%+**，“ROI 是正的就一直干，干到 saturate 为止”。

回头来看，过去大半年的工程瓶颈其实完成了三次非常清晰的迁移：

```mermaid
flowchart LR
    B1["Phase 1: Token supply & inference TPS"] --> B2["Phase 2: Local I/O, RAM & CI queues"]
    B2 --> B3["Phase 3: Human attention & approval bandwidth"]
```

这种迁移在一线体感上非常直接。10 月 14 日，张子健发现卡住 `hmz` 合并速率的早已变成了 GitHub Actions Runner，CI 队列一度排到下周，逼得他不得不把一堆独立 PR 揉成一个大 PR 紧急合入；11 月 16 日，私有仓库额度每月 2 号就烧光，高频调用 `gh issue` 还频繁触发 GitHub 429 限流；连我自己用 48 GB 内存的 Mac 挂多路桌面端 Agent，也经常吃满内存，最后养成了“同窗口临时分屏 + `/btw` 旁问 + 完事即关”的轻量习惯。为了降低 Human 审阅门槛，刘思皓甚至把项目文档全面从纯 Markdown 换成了带交互和动画的 HTML，张子健的 `hmz` 文档也跟着全面动画化。

---

## 生产事故倒逼出来的 `hmz` 四项演进

从 9 月到 11 月底，`hmz` 一路从 `v0.1.0`（10 月 10 日）、`v0.2.0` / `v0.2.1`（10 月 17 至 20 日）迭代到了 **`Humanize Desktop 0.3.0`**（11 月 22 日）。回头翻看这段发版历史，里面最扎实的四项架构改进，没有一项是拍脑袋画出来的，全是被一线真实的生产瓶颈倒逼出来的：

### macOS 写时复制（CoW）消除高并发工作区拷贝瓶颈

9 月 11 日和 10 月 1 日，我在跑高并行度 `Flame-Chase` 时发现，每条探索通道都会完整隔离复制一遍整个代码仓库，结果并发一拉高，任务在准备阶段就会长时间卡在 `readying` 状态，另一位用百核工作站的开发者也证实磁盘 I/O 被明显拖慢。于是我提交了基于 **macOS Copy-on-Write（CoW）** 写时复制的修复 PR（含 `humanfia/flowverse#19`），改成只有真正发生文件写入时才分配新块拷贝，把多路隔离工作区的拉起耗时大幅压了下来。

### 剥离独立 `Service` 层，把共享构建与 CI 服务化

11 月 16 日，面对 GitHub Actions 限流，以及百路并发 Agent 每次都在各自沙箱里重复编译 Mathlib 和大型依赖造成的惊人浪费，张子健把第三章介绍的 `Model`、`Harness`、`Environment` 三层架构正式扩充为四层，拆出了独立的 **`Service`** 层。

```mermaid
flowchart TB
    M["Model Layer: Heterogeneous models & token supply"] --> H["Harness / Flow Runtime: hmz orchestration & budget guards"]
    H --> E["Environment Layer: Isolated worktrees & Fence sandbox"]
    H --> S["Service Layer: Cross-env commit-cached CI & shared builds"]
    E -. "Forward lake / build requests" .-> S
```

拆出 `Service` 层之后，CI 改按精确 Commit 哈希缓存结果，叶子节点的单元测试绝不重复跑，系统级测试沿任务树向上传播；到了 Lean 形式化场景，还可以拦截 `lake` 命令转发到共享构建平台，保证每条命题在整个集群里只构建一次。同一天，`hmz` 也正式停用了旧版 `codex` CLI 封装，底层改为直连 `codex app server`。

### 修复回合结束误杀后台进程（`#477`）与会话目录隔离

做系统和 AI 研发时，常有的现象就是 Agent 在这一轮用 `setsid` 或 `nohup` 在后台拉起了一个 vLLM 服务或者耗时几小时的 GPU 训练进程。10 月 17 日，社区提交了 `humanfia/humanize#465`，指出 `hmz` 在单轮 Turn 结束清理进程树时，会把这些后台长任务一并杀掉，请求让它们活过会话；我之前也反馈过自动化运行的会话会污染本机 Codex 侧边栏记录的问题。10 月 18 日合入的 `humanfia/humanize#477` 随 10 月 20 日发布的 `v0.2.1` 彻底修好了后台长任务的跨轮次保活，并在 macOS 上把自动化会话隔离保存到独立目录里。

### Vibe 与 Auto 彻底分家，推出 `Humanize Desktop 0.3.0`

10 月 4 日到 11 日，张子健干脆推翻了早期把各类任务混在同一个终端里的做法，明确指出 **Vibe Working 和 Auto Working 必须彻底分家**：Auto 是长程无人值守攻坚，Vibe 则是高频人机交互的控制问题，纯终端 TUI 信息密度太低，也缺少并发任务的消息推送。由此定型了**“远端 Daemon + SSH Tunnel + 本地 GUI”**的架构。

11 月 18 日内置操作员 **`Ai-chan`** 之后，11 月 22 日正式以 Apache-2.0 协议开源发布了 **`Humanize Desktop 0.3.0`**（支持 macOS 与 Windows + WSL 2），把 13 款 CLI 统一指挥、必填硬预算熔断、`Fence` 系统级沙箱（macOS Seatbelt / Linux Landlock 与 bubblewrap）、`Outworlder` 结构化表单、只读副本 `/btw`、`Exomyth` 火焰图、`Ai-chan` 操作员，以及 SSH、配对码与 EasyTier 远程联机全部整合到了一个界面里。到了 11 月 29 日，看到前沿模型已经能裸跑 `ssh` 直接接管 6 片 VP1902 FPGA 之后，张子健迅速校准了下一阶段的架构重点：**“`hmz` 后续的方向是大量 session，而不只是大量 env。”**

::: info 社区故事现场｜“肉全都埋在大白饭下面了”
团队闷头打磨出整合 13 款 CLI、`Exomyth` 火焰图与 `Ai-chan` 的桌面端，老群友却在聊天里突然惊讶地发现“原来早就做出 Desktop 了”；同期一条千余播放量的演示视频反而引来了早期投资机构的私信邀约。[阅读完整故事：22｜“肉全都埋在大白饭下面了”：老群友惊现 Desktop 与千播视频引爆关注 →](/stories/22-meat-under-white-rice)
:::

---

## 多 Agent 拓扑尚未收敛：为什么 `hmz` 仍有存在必要

聊完模型、范式、算力账本和运行时演进，最后绕不开的一个核心问题是：多 Agent 协作到底有没有收敛出一套标准拓扑？

先看大家已经实测碰过壁的路线：**毫无拓扑约束的裸留言板式 Swarm**，通信开销和协作摩擦会迅速把并发收益吃光。

9 月 6 日，刘思皓测试 `Astra Ultra` 自由派发子代理，原本想靠多路并发提速，结果子代理之间互相通信就吃掉了大约三分之一 Token，还有约 60% 的概率陷入 `true / echo waiting / sleep 0.1` 的空转等待，跑超一天就在 `git log` 里织出十余层复杂的合并网，最后被迫无视局部测试强行合入 `main`，再开 `Max` 花了半天才把测试全修绿。到了 11 月 17 日，HuggingFace PyBot 实验（Lewis Tunstall 等）动用 1,000 个 `DeepSeek V4.1 Flash` 在类 Slack 留言板里写 63 万行零依赖 Python 规则机器人，竟然互发了 **17.5 万条消息**、合并了约 8,000 个 PR。紧接着 11 月 19 日，Bespoke Labs 发布 **Multi Agent Coordination Bench**，结果进一步印证了这一点：8 智能体团队虽然打赢了单代理，但增益主要来自数量堆叠，协作加分微乎其微（只有 `Opus 5.5` 以 `0.534` 显示出正向协调迹象，`GPT-6.1 Sol` 为 `0.406`，`Gemini 4 Argon` 仅 `0.319`）。这个现象本质上在于，实验只给了没有协调结构的裸留言板，信息噪音很快盖过了协作收益。

所以在真实工程里，大家其实都在用各种不同的机制去约束 Swarm 拓扑。一线实战并行走出了三条各自成立的实用路线：

```mermaid
flowchart TB
    Root["Multi-Agent Coordination (Bare Message Board Friction Too High)"]
    Root --> R1["Path 1: Orchestrator-less Git Native Gating"]
    Root --> R2["Path 2: Task Board & Role Permissions"]
    Root --> R3["Path 3: Deterministic Top-Level Flow + Shallow Subagents"]

    R1 --> D1["Issue blocks deps + PR merge wakeup scripts + Robust CI/CD"]
    R2 --> D2["Adventurer's Guild task board / Hierarchical Attention Heads + Cleanup Agent"]
    R3 --> D3["Outer Python Flow controls budget & checkpoints + Specialized inner models"]
```

### 路线一：无编排器 Git 原生门控

10 月 9 日，刘思皓干脆把中心化 Orchestrator 整个删掉了，只在 `CONTRIBUTING.md` 里写了几条极简规矩：干活先开 GitHub Issue，标明 `blocks` 与 `blocked by` 依赖；某个 PR 跑通 CI 合并进主干后，由一段确定性脚本自动唤醒下游解除阻塞的 Issue，再拉起新的 Agent 认领推进。配套的硬前提，是单 PR 控制在 1,000 行以内、并且不可绕过的强健 CI/CD（刘思皓把好的 CI/CD 称作“软件工程的 test time scaling”，占 40% 的功劳）。他当时丢出一句很快出圈的判断：**“我感觉似乎大部分所谓的编排工作流，都只不过是对 Git 的拙劣模仿。”** 旁边群友顺着补了一句很精准的注脚：“因为 Git 以前就是给 Human 用的 Harness。”

### 路线二：任务板与角色权限分工（“异世界冒险者公会”拓扑）

12 月 1 日，一位跨模型实战开发者提出，既然裸留言板摩擦太大，可以把不同角色的职责、工具权限和审核层级切分清楚，全部挂到同一块任务板上，再配合事件驱动唤醒，**“就和异世界的冒险者公会一样”**。沿着这条思路，大家在日常工程里衍生出了很多务实的组合：比如配廉价的 Sonnet 当专职 `reader` 负责检索阅读；又比如前面那位单月烧掉 `$120k` 的量化开发者，用 10 个独立的 Opus 主会话充当 Human 的 `attention head`，每个主会话维护局部任务上下文并自主拉起 Subagent 细化方案，背后再单开一个清理 Agent 专职善后。

### 路线三：确定性顶层 Flow + 浅层动态 Subagent

这也是 Humanize 2.0 长期坚持的主线。9 月 7 日，刘思皓把它概括为“顶层固化 Flow，内部浅层 Ultra”；9 月 27 日，张子健实测确认确定性代码工作流现阶段远比纯自由编排可靠；11 月 5 日，张子健进一步点明了 Flow 不可替代的三项工程价值：**提高等效 TPS、缓解长上下文衰减、保障探索多样性**。

从后训练机理来看，这套分层同样立得住。11 月 26 日，朱力耕把 Harness 寿命划成了两层：Markdown 级别的提示词规则很快就会被下一代模型的 SFT、RL 和 OPD 吸收掉，而跨会话的 Flow 级 Harness 消化慢得多、生命周期也长得多。刘思皓同期提出了 **Harness 五条公理**，说得很坦白：做 Harness 的最大目标其实是为了尽快跑出高质量 Rollout 供后训练吸收、尽快被下一代模型吃掉，单个 Flow 本身并不神圣，关键在于新 Flow 的演进速度要跑赢模型发布的速度。落到具体编排上，外层由 Python `@flow` 管住硬预算、`Fence` 沙箱、共享 `Service` 缓存和 `Outworlder` 审批检查点，内层则按 RPG 属性表把极限优化、并发实现和严苛审查分派给 `GPT-6.2`、`DeepSeek V4.1 Flash` 或 `Gemini 4 Neon` 这些特化模型。

2026 年 12 月 1 日下午，那位提出“异世界冒险者公会”的开发者在群里感叹了一句：“就感觉现在没有什么收敛的方案，每位开发者或每个团队都有自己的一套。”

一分钟后，张子健敲回了短短十四个字，很自然地回答了全书的核心问题：

> **“要是收敛了，`hmz` 就没有存在必要了。”**

只要前沿模型的性格还在分化、形式化与仿真验证环境还在演进、多 Agent 的组织拓扑还在各自摸索，一线工程师就需要一套干净、可编程、带硬预算和内核围栏的公共运行时，把每一种新冒出来的协作设想快速写成代码、拉上集群跑出实测数据，再把验证胜出的模式交还给下一代模型吸收。

::: info 社区故事现场｜“要是收敛了，hmz 就没有存在必要了”
`Gemini 4 Neon` 的口碑逆转、单月 `$120k` Opus 的十路注意力头与“异世界冒险者公会”构想在同一个下午迎头撞上，直到张子健用一句话点出了 `hmz` 的定位。[阅读完整故事：24｜“要是收敛了，hmz 就没有存在必要了”：Gemini 4 Neon 逆转、冒险者公会与月烧 $120k →](/stories/24-neon-adventurer-guild-and-120k)
:::

---

## 实战速查：按任务类型选择 Humanize Flow

走到这里，全书从单次对话、Humanize 1.0、2.0 运行时、Flow 科学、`Outworlder` / `Ai-chan`、Humanize NEXT 到多模型分化、上下文治理与拓扑演进的脉络已经完整串了起来。当你明天接到一个新的 Coding 任务时，对照下面这张速查表，基本就能很快定下起手方案：

| 任务类型 | 问题特征 | 推荐 Flow 与组合机制 | 核心验证器 | Human 介入点 |
| --- | --- | --- | --- | --- |
| **软件从零搭建** | 约束满足问题（CSP） | `humanize1:gen-idea` → `gen-plan` → `rlcr`，或 `rlar` / `ralph_loop` + 异构审查 | 单元测试、集成测试、Lint / 类型检查 + 独立异构 Reviewer（如 Codex 审 Claude） | 量化验收标准前置进 Plan、守住关键接口契约、最终 PR 合入 |
| **算子与性能优化**（CUDA / VLIW / 量化配方） | 标量最优化问题（`min f(x)`） | `flame_chase`、`Parallel FC · Git/PR Lite` + 渐进式目标 + `fixed_interrupt` | 真实硬件编译运行、数值精度校验、隐藏基准集耗时/吞吐评测 | 定义防作弊评测基准与硬件配额、复核异常捷径 |
| **复杂 OS 与架构探索** | 多目标耦合、无单一标量指标 | 外层 Agent 定制 Flame-Chase 变体 + 多路探索 + `Outworlder` 检查点 + `Ai-chan` 汇总 | 端到端系统测试、并发与故障注入测试、Lean / TLA+ 核心不变式验证 | 多路 `git diff` 架构选型、核心数据结构与模块分层拍板 |
| **存量事件控制器改造**（CI / Code Review） | 确定性规则 + 条件触发多 Agent 推理 | 标准异步 Python Flow 直接 `import` 数据库与内部 SDK + `hmz exec` + Virtual Nous | 确定性前置规则过滤、Pydantic 结构化输出校验、回写幂等检查 | 高危变更或模型分歧时转交 `Outworlder` 复核 |
| **超大规模定理证明与研究**（Lean / Auto-Research） | 递归组合搜索与多阶段实验演化 | `Humanize-Prover`（AND 拆解 + OR 投机取消 + 实时检索）；科研中段用 `HMA` / `QDA` | Lean / Nanoda 单次装载并发重放与共享 `Service` 缓存；隐藏验证集与消融对照 | 科研前段立项选题与假设收敛、后段论文学术表达润色 |

动手开跑之前，记住四条很朴素但能省掉很多麻烦的一线习惯：第一，永远先配好 `budget.duration` 与 `budget.cost` 硬预算，并且放在 `Fence` 沙箱里跑，绝不把生产安全赌在提示词口头承诺上；第二，常驻的 `AGENTS.md` 严守 50 行以内，阶段收尾立刻存盘 `/clear`，用被动式 Wiki 索引替代硬灌长文档；第三，扩大并发之前先开 `Exomyth` 查清楚关键路径瓶颈，避免把单路低效直接放大几十倍；第四，把 Flow 当作一等工程代码放进 Git，按精确 Commit 锁版本管理，让真实的消融数据和成本账本决定哪一套方案留下来。

全书引用的全部论文编号、仓库地址与版本勘误详见[附录 A｜论文、仓库与实践资源索引](/appendix/a-resources)与[附录 B｜史料核查与版本勘误表](/appendix/b-errata-and-archive)。

::: details 史料边界与延伸阅读
- **一手实录与公开节点**：本章事实、日期与引语核对自 2026 年 9 月至 12 月 Humanfia 社群工程实践记录、OpenAI 10 月 21 日缓存公告、DeepSeek `DeepInfer` 3FS 缓存披露、HuggingFace PyBot 实验（11 月 17 日）、Bespoke Labs Multi Agent Coordination Bench（11 月 19 日）及 `humanfia/humanize` `v0.1.0` 至 `v0.3.0` 发版记录，完整脱敏档案见 `materials/research/10_九月至十二月社群实录_一手资料核查.md`。
- **关联仓库与 PR**：macOS 写时复制优化见 `humanfia/flowverse#19`；回合结束后台进程保活修复见 `humanfia/humanize#477`（需求见 `#465`）；其余核心仓库与论文清单见[附录 A](/appendix/a-resources)。
- **关联故事**：[20｜0.5 秒 Lean 抓 Bug 与无编排器实验](/stories/20-git-imitation-and-lean-bug) · [22｜“肉全都埋在大白饭下面了”](/stories/22-meat-under-white-rice) · [24｜“要是收敛了，hmz 就没有存在必要了”](/stories/24-neon-adventurer-guild-and-120k) · [18｜把 Human 请回 Flow 里当节点：141 并发四维挂谷与 MFCP 现场交锋](/stories/18-outworlder-and-mfcp)。
:::
