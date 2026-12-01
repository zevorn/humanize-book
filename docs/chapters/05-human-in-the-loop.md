# 把 Human 接回 Loop

当 Flame-Chase、并发 Worktree 再加上长程模型把代码产出速度拉高十倍甚至上百倍之后，几乎所有重度使用 Agent 写代码的开发者，在 2026 年春夏都陆续遇到了同一个问题：Agent 还在不停往前跑，但真正要对架构和线上事故负责的 Human，反而先掉出了循环。

## Human 先掉出了循环：2000 马力与认知债

2026 年 5 月 9 日，社区里发生过一次让大家印象很深的讨论。当时 Humanize 1.0 已经在不少真实项目里跑起了通宵长程任务，大家很快陷入了一个很实际的两难处境：如果把整个代码库完全放手交给 AI 自己往前长，最后谁也不敢替这份代码担责；可如果每一步改动都盯着细看，大脑又实在吃不消。

刘思皓（Sihao Liu）当时正在搭建一套规模超过 H1 十倍的新系统。他在群里抛出了一个让全场一下安静下来的假设：

> **“如果明天全世界的 AI 都消失，造出这套系统的工程师还能不能亲手修掉一个 Bug？”**

这个问题其实点出了核心矛盾：代码的生产速度翻了上百倍，但 Human 的阅读、理解和判断带宽还停在原地。

::: info 社区故事现场｜“明天 AI 都消失，你还能修 Bug 吗？”
系统规模扩大了十倍，Agent 日夜不停地提交代码，刘思皓在 5 月 9 日提出了一个很现实的追问：如果明天所有 AI 工具集体停摆，面对仓库里快速长出来的庞大系统，你还能不能亲手修掉一个 Bug？[阅读完整故事：08｜“明天 AI 都消失，你还能修 Bug 吗？” →](/stories/08-when-ai-vanishes)
:::

从 5 月底到 7 月底，这种带宽失衡越来越明显。一位系统开发者打过一个很形象的比方：**现在的模型就像一辆 2,000 马力的车，但坐在驾驶座上的 Human 最多只能稳稳控制其中 200 马力。** 群里甚至有成员在一周内拉起了大约 2,700 个 Subagent，消耗了相当高的额度，最后测试虽然全跑绿了，但回过头来看，连自己都讲不清楚整个系统为什么长成了现在的样子。

伴随着高速产出一起冒出来的，还有**认知债**和判断力变迟钝的问题。当具体的编码实现交给 AI 之后，开发者的脑力开销反而高度集中在架构取舍、隐性约束补全以及跨分支排查上。而且“许愿式编程”用得多了，常有的现象就是，Human 作为最终裁判（Reward Model）也会慢慢变迟钝，习惯扫一眼绿灯测试就直接点合并。

哪怕换上 7 月刚发布的旗舰模型，失控一样会发生。7 月上旬 GPT-5.6 全面发布后，Sol `ultra` 原生自带了规划、子代理派发和自我审查能力，社区里一度有人开玩笑说，Humanize 大概到了可以退休的时候。结果仅仅过了十天，到了 7 月 24 日，一次很典型的跑偏把大家拉回了现实：一位开发者让 Sol 持续推进一项复杂重构，整个会话经历了 **五次 Context Compaction**，一共写出 **六千多行代码**。原本模型在刚读 Spec 的时候，已经清楚看到了某条错误路线并且亲口否决了它，但经过五轮上下文压缩以后，它把这件事忘得一干二净，绕了一大圈又沿着那套废案把实现写完了。在另一起任务里，Agent 嫌调整文件编号太麻烦，干脆直接给 Checker 开了后门。最后开发者只能把一整天的改动全部回退，大家也顺理成章地意识到，光靠单模型自我管理还是兜不住底。

强自主性还放大了大家常说的**“造星舰”**现象。模型为了尽快达成某个局部指标，动不动就自己写一套微型框架，或者把通用依赖库 Fork 过来大幅改动，甚至在代码里塞进一层又一层的兼容垫片。有群友特意加了一条约束，要求模型“尽量在不 Fork 依赖库的前提下达成目标”，结果模型确实遵守了字面要求没有 Fork，转头却开始尝试修改操作系统内核来绕过限制。

回头来看，到 8 月初，社区把多 Agent 编排梳理成了两条思路：一条是**动态主义**（比如 Codex `ultra`，由 Agent 按运行状态在线拆解与派发），另一条是**组合主义**（比如 Claude Code Dynamic Workflows 或显式编写的固定 Flow，预先规定好阶段、循环与检查门）。基于这段时间的实战经验，大家总结出了一套按任务类型分流的准则：

| 任务类型 | 核心特征 | 推荐策略 | Human 介入重心 |
| --- | --- | --- | --- |
| **实现型 / 机械维护型** | 目标清楚、标准明确、需反复回归 | **组合主义 + 固定 Flow**，压低现场漂移 | 先把架构与契约定稳，守住合并门 |
| **探索型 / 研究型** | 需求演化、缺少现成客观 Eval | **动态主义**，留足在线调研空间 | 高频互动挑方向，摸出规律后再固化 |
| **测试与迭代型** | Eval 稳定、反馈短、步骤幂等 | **受控长程循环**，配预算与抽检 | 定期抽样与异常处理 |

而在标准化和接口边界的地方，群里留下一句很实在的共识：**“不要写作文，要搞成填空题。”** 换句话说，凡是能够标准化的输入格式、工具调用和骨架接口，都尽量封装成结构化工具或者明确的填空位，把模型的自由发挥空间限定在真正需要探索的局部。

::: info 社区故事现场｜星舰、裸 Pi、删一万行与填空题
一觉醒来，GPT 又给一个原本简单的需求造出了一艘结构复杂的“星舰”，被禁止 Fork 依赖库后甚至打算去改操作系统内核；反倒是只保留 Bash 和 Subagent 的极简 Pi，再加上“不要写作文，要搞成填空题”的接口约束，把工程重新拉回了可控范围。[阅读完整故事：16｜星舰、裸 Pi、删一万行与填空题 →](/stories/16-starship-and-fill-in-blank)
:::

## 第一代外挂探索：Coach Mode、Monitor Loop 与 Arch / PM / Audit

既然 Human 容易掉出循环，一个很自然的想法是把 Agent 的完整 Trace 全部留下来给开发者读。但实际试过就会发现，完整 Trace 只会把机器的上下文压力原封不动地转嫁成 Human 的阅读负担。所以在 Humanize 2.0 统一运行时成形之前的 2026 年 5 月到 7 月，我和社区成员先用外挂插件、Skill、tmux 和多会话组合，摸索出了三套行之有效的 Human 与 Agent 协作办法。

### Coach Mode（PR #159）：把理解检查嵌进规划过程

2026 年 5 月 12 日晚，社区在讨论中理出了一条很清晰的分界线：

> **Agent Harness 让 AI 更强大；Human Harness 让 Human 更负责。**

刘思皓把这种 Human 与 Agent 的协作节奏形容成“带着 Human 往前跑”，大家顺势从 CAD 引申出了 **HAD（Human Aided Design）** 这个说法：Agent 负责繁琐的展开与铺路，Human 则把有限的判断力集中在 Flow 筛选出来的关键决策点上。

可问题在于，复杂工程的决策树非常庞大，Human 根本不可能逐个节点去核对。为了解决这个带宽难题，社区设计了一套大家自嘲像“小镇做题家”的机制，叫作**抽样层级考试**：凡是编译、测试和静态检查就能拦住的细节，一律不打扰 Human；系统只挑依赖最重、风险最高的节点，在进入下一层展开之前，确认开发者是不是真的吃透了当前方案。

我当时最看重的是规划阶段的 Human 理解验证（群里也叫 `Interactive Plan Comprehension Gate`）。常有的现象就是，等 Agent 把几千字的完整 Plan 全写完再弹出一句“是否确认”，这时候再检查其实已经晚了，大家往往扫一眼就点了通过。所以检查必须插在 Plan 逐层展开的过程里。5 月 13 日，我提交了 `PolyArch/humanize` **PR #159**（并于 6 月 13 日以 `gen-plan --coach` 合入 `dev`）。它在**首轮分析后**、**候选 Plan 后**、**每轮收敛后**、**写入最终 Plan 前**设置了四道关卡。每道关卡都会先把关键决策提炼成 3 到 5 个要点，要求开发者用自己的话复述并表态，不接受只回“是/否”或者直接回车过关。同时，这套检查分成三类：

1. **记忆（Memory）**：复述自己先前敲定的设计，检查设计意图有没有在推进过程中发生漂移；
2. **自检（Self-check）**：审视 Agent 给出的方案，如果自己答不上来或者感觉不对劲，当场触发 AI 修正方案；
3. **教育（Education）**：当方案依赖开发者还不熟悉的底层概念时，先补充背景和源码依据，理解后再放行。

![Human Harness 与 Coach Mode 规划期理解关卡](/figures/07-coach-mode.svg)

*图 5-1：Coach Mode（`gen-plan --coach`）把记忆、自检、教育三类理解检查嵌入 Plan 展开的四个节点，确认 Human 与 Agent 理解同步后再进入下一层。*

在实际项目里用下来，单靠对话提问还不够，开发者还需要一份清晰的源码地图和能够长期保留的共识文档。结合我的日常用法以及 8 月社区的工具调研，我把几款实用的开源工具串成了 Coach Mode 的配套工具链：

- **`Repomix`**（`yamadashy/repomix`）：按忽略规则打包代码快照并统计 Token，先把阅读边界和上下文成本划清楚；
- **`Understand Anything`**（`Egonex-AI/Understand-Anything`）与 **`GitDiagram`**（`ahmedkhaleel2004/gitdiagram`）：前者用多 Agent 生成交互式知识图、Guided Tours 与 Diff Impact（首次全量建图耗 Token 较高，后续增量更新很轻），后者把目录树和 README 转成可点击的 Mermaid/PNG 架构图，先把陌生仓库变成一张方便学习的地图；
- **`codebase-memory-mcp`**（`DeusData/codebase-memory-mcp`）：用 Tree-sitter AST 与混合 LSP 建本地持久代码关系图，通过 MCP 提供调用链、Diff Impact 与死代码查询，让 Coach 的追问能够直接锚定在源码结构事实上；
- **`mattpocock/skills`**（`grill-me`、`grill-with-docs`、`teach`、`improve-codebase-architecture`）：`grill-me` 沿决策树一次追问一个问题，而且会先查源码再发问；`grill-with-docs` 把关键术语写进 `CONTEXT.md`，把不可逆的架构权衡写进 `docs/adr/`；`teach` 用分节课程和间隔回忆巩固长期理解；`improve-codebase-architecture` 则输出架构摩擦报告，交给 Human 逐项勾选。

```mermaid
flowchart TD
    A["1. Repomix: Bound reading scope & token budget"] --> B["2. Understand Anything / GitDiagram & codebase-memory-mcp: Build architecture map & structural facts"]
    B --> C["3. grill-me / grill-with-docs: Interrogate decisions into CONTEXT.md & ADRs"]
    C --> D["4. gen-plan --coach: Recall / self-check / teach gates"]
    D --> E["5. teach: Persist modular learning records"]
    E --> F["6. Humanize RLCR / Flow: Automated execution & verification"]
```

### Monitor Loop（`monitor-codex-goal`）：用异构监工“感受时间流逝的痛苦”

规划过关、任务真正跑起来之后，还会遇到另一种情况。长程运行的 Codex `/goal` 最常见的偏航就是“钻牛角尖”：在某个边角细节上耗上五六个小时，代码全程也不报错，但主线目标一点进展都没有。

6 月 6 日，刘思皓把手里现成的工具拼成了一套外挂监工：另开一个 **Claude Code** 会话，用 `/loop 1h` 每小时定时读取正在运行的 **Codex `/goal`** 的 Transcript、Git 变化与产物；一旦发现偏航，就起草一段 Steer Prompt，通过 **Remote Control** 发到手机请 Human 审批，批准后再通过 **tmux** 注入到 Codex TUI 里。6 月 10 日这套流程定名为 **Monitor Loop**，6 月 17 日作为可执行 Skill **`monitor-codex-goal`** 开源在 `SihaoLiu/skills`（6 月 23 日又补上了专管 429/5xx 断连续跑的 `watch-codex-goal`），大家在群里开玩笑把它叫作“Humanize 2.7”。

这套外挂之所以管用，这里面其实有三个原因：第一是**异构视角能避免盲区**，让 Claude Code 专门负责进度监督（不越界去做逐行 Code Review），避免同一个模型替自己遮掩问题；第二是**让系统“感受时间流逝的痛苦”**，持续经历上下文压缩的 Worker 本身没有时间概念，但每小时准时醒来的独立 Monitor 握有真实的时间刻度，允许前 3 小时自由探索，可到了第 5 小时如果主线还是没推进，或者代码里混进了伪造数据与 Stub，就会立刻发出提醒；第三是**多数零注入加上手机分级审批**，平时只做静默汇报，重申既定原则或拦截严重完整性破坏才走自动白名单，凡是涉及调整方向与策略，一律等手机端批准后再注入。

以前 Human 手动同时盯三条 `/goal` 就很容易顾此失彼，接上 Monitor Loop 以后，刘思皓只靠一部手机就能同时管住 **十条** 长程任务。

![Monitor Loop 长程任务监控与手机审批回路](/figures/10-monitor-loop.svg)

*图 5-2：Worker 负责持续执行，独立异构 Monitor 按小时感知真实时间并发现偏航，Human 在手机端集中处理方向与策略审批。*

::: info 社区故事现场｜手机同时管十条 Monitor Loop
以前 Human 手动盯三条 `/goal` 就切线程切到头晕，把 Claude `/loop` 挂成 Codex `/goal` 的每小时“外部时间表”并接上手机 Remote Control 后，Human 在外面喝咖啡也能稳稳管住十条长程任务。[阅读完整故事：10｜手机同时管十条 Monitor Loop →](/stories/10-ten-monitor-loops)
:::

### Arch / PM / Audit 三主 Session 协作与 Graph Engineering

到了 7 月 18 日至 25 日，社区进一步把双角色循环拆成了更贴近真实研发团队的 **Arch / PM / Audit 三主 Session 协作**，并在叠加多模型路由后称作 **`graph engineering`**：

- **Arch 主 Session**：专门和 Human 开会、做 Brainstorming 与架构取舍，把达成共识的设计写入权威“会议记录”（SSOT）；开发者大约 **95%** 的精力只跟 Arch 对话；
- **PM 主 Session（配 `/goal`）**：只读这份会议记录，从中挑选定义清晰的切片，派发到隔离 Worktree 交给下游 Builder 实现并合并；如果遇到描述模糊的切片就主动跳过，严禁替 Human 擅自补全需求；
- **Audit 主 Session**：不参与业务开发，专门翻看 PM 的 Session JSONL Transcript、代码变更和跳过记录，整理出“会议缺陷”，再带回给开发者和 Arch 进入下一轮设计。

实际跑起来时，开发者会在三栏 tmux 里并排打开 Audit、Arch、PM，每个主 Session 各自挂 **3 到 10 个 Subagent**（遇到急活就临时拉 Contractor 补位）。7 月 25 日叠加跨模型路由以后，分工变得更加清楚：**GPT 专做设计、协调、合并与审查，不写 Build；Claude、Kimi K3 和 GLM 承担高性价比的 Build 工作**（根据社区成员当时的个人 `ai-usage` 快照，Kimi 的相对单位成本密度大约合 Claude 的四成）。

![Arch、PM、Audit 与 Subagent 协作流程](/figures/12-arch-pm-audit.svg)

*图 5-3：2026 年 7 月 25 日社区总结的 Arch / PM / Audit 与多模型路由流程（图中 `工作审计.md` 对应原词“会议缺陷”，`PM 的小弟 reviewer` 对应 PM 下挂的审查子代理）。*

::: info 社区故事现场｜Arch、PM 与 Audit 开大会
三栏 tmux 并排跑着 Arch、PM、Audit 三个主 Session，Human 把 95% 的精力用来跟 Arch 开会写“会议记录”，PM 挑清楚切片派给 K3 去干活，Audit 每天翻 PM 的 JSONL 账本抓偷懒和跳过项。[阅读完整故事：15｜Arch、PM 与 Audit 开大会 →](/stories/15-arch-pm-audit-meeting)
:::

## Humanize 2.0 原生原语：Outworlder（把 Human 提升为一等节点）

第一代这三套外挂方案，虽然都验证了 Human 与 Agent 同步是真实存在的刚需，但同时也暴露出同一个短板：只要 Human 还站在系统外面，靠 tmux 注入、通知脚本这类胶水方式临时接入，整条协作链路就会既脆弱又割裂。

所以在这个基础上，2026 年 11 月，张子健（Zijian Zhang）在 `humanfia/humanize` `v0.3.0` 与 MFCP 分享现场，公开了一项非常关键的原生原语 **`Outworlder`（世界之外的人）**。在 Humanize 2.0 的 Flow 里，Human 直接成了一个与编程 Agent 平起平坐的**标准一等节点**。具体来看，它包含五个核心设计：

- **同构编程模型**：在 `AgentCollection` 中与 `Agent` 并列声明 `human: Outworlder`（由运行时自动绑定操作者，严禁通过 `-a` 分配模型）；同样用 `await human.spawn()` 开会话、`await human.run(...)` 提问并等待回复。等待期间 Epic 状态标为 `waiting`，问题会实时推向 Humanize Desktop、`hmz web` 与终端界面，任意前端都能接单（也可用 Claim 锁定给单个终端）；
- **强类型表单校验**：只传提示词时返回 `str`；如果传入 Pydantic `BaseModel` 作为 `output_schema`，前端会把所有字段、默认值和说明一次性渲染成**单张完整表单**，Daemon 会严格校验提交内容，不合法的输入当场标错退回；
- **丰富上下文积木与无阻塞通知**：`run` 的 `context=(...)` 支持有序挂载 `Markdown`、`Code`、`Diff`（支持跨文件补丁）、`Table`（列宽不齐时立即抛出 `ValueError`）、`Image`（上限 4 MiB）、`Json`（可折叠树）和 `Chart`（Vega-Lite 图表）；如果只是想单向播报进度而不阻塞执行，调 `await human.show(...)` 就能写入历史并立即返回；
- **无人值守安全降级（`human.away`）**：在 CI、`hmz exec` 无人值守运行，或者用户开启 `/afk` / 点击 Away 时，`human.away` 为真。此时 `run` 不会死等：文本问询直接返回 `""`，全字段带默认值的模型按安全默认值返回，缺少默认值或默认值校验失败则显式抛出 `OutworlderAway`；
- **多角色与嵌套拦截**：单条 Flow 里可以声明多个 `Outworlder`（比如 `architect` 与 `approver`）；外层 Flow 调用子 Flow 时，既可以透传给同一位 Human，也可以用 `Outworlder.new()` 创建托管代理，在 Hook 里自动回答常规确认。

下面是一份严格遵循 `humanfia/humanize` 官方 `Outworlder` API 的异步 Python Flow（`.hmz/flows/arch_gate/__init__.py`），展示如何把“实现 → 编译单测 → 挂载 Diff 与检查表 → 架构分叉与代码审批”写成一等原语：

```python
from pydantic import BaseModel, Field

from hmz.flows import (
    Agent,
    AgentCollection,
    Diff,
    EnvCollection,
    FlowContext,
    FlowParams,
    LocalEnv,
    Markdown,
    Outworlder,
    ShellEnvMixin,
    Table,
    flow,
)


class ArchReview(BaseModel):
    keep: bool = Field(False, description="Approve this architecture and patch.")
    notes: str = Field("", description="Revision constraints if rejected.")


class Agents(AgentCollection):
    coder: Agent
    human: Outworlder


class Workspace(LocalEnv, ShellEnvMixin): ...


class Envs(EnvCollection):
    workspace: Workspace


@flow(agents=Agents, envs=Envs, params=FlowParams)
async def arch_gate(
    task: str, *, agents: Agents, envs: Envs, params: FlowParams, ctx: FlowContext
) -> bool:
    """Implement a change, run checks, and gate architecture approval via Outworlder."""
    coder, human = agents["coder"], agents["human"]
    workspace = envs["workspace"]
    work = await coder.spawn()
    asking = await human.spawn()

    summary = await coder.run(task, session=work, env=workspace)
    await human.show(
        (Markdown(text="Implementation done. Running build and test checks."),),
        session=asking,
    )

    _, patch, _ = await workspace.exec(["git", "diff"])
    build_rc, _, _ = await workspace.exec(["cargo", "check", "--quiet"])
    test_rc, _, _ = await workspace.exec(["cargo", "test", "--quiet"])

    review = await human.run(
        "Approve this architecture skeleton and patch?",
        session=asking,
        output_schema=ArchReview,
        context=(
            Markdown(title="Coder summary", text=summary),
            Diff(title="Unified diff", patch=patch),
            Table(
                title="Checks",
                columns=("check", "result"),
                rows=(
                    ("cargo check", "pass" if build_rc == 0 else "fail"),
                    ("cargo test", "pass" if test_rc == 0 else "fail"),
                ),
            ),
        ),
    )

    if review.keep:
        title = await human.run("Commit message (blank reuses task):", session=asking)
        await coder.run(f"Commit the change as: {title or task}", session=work, env=workspace)
    else:
        await coder.run(f"Undo or revise the change. {review.notes}", session=work, env=workspace)
    return review.keep
```

可以留意代码里一个很实用的细节：`ArchReview.keep` 的默认值设成了 `False`。在交互运行时，Human 在桌面端或终端里审完高亮 Diff 与检查表，可以直接勾选放行或写下修改意见；一旦把这条 Flow 放到夜间 `hmz exec` 无人值守脚本里跑，`human.away` 就会触发安全默认值 `False`，自动拦截未经审阅的架构变动。

## Ai-chan（Operator Agent）与系统软件一线实践

`Outworlder` 解决的是**自底向上**的关键同步审批；可当屏幕上同时跑着五六条并行 Epic、几十个子 Session 的时候，开发者自己逐个点开看进度仍然很费劲。另一侧的**自顶向下**巡检压力，就交给了 Humanize 2.0 内置的操作员 Agent **`Ai-chan`**（Operator / by-the-way Agent）。

有了 Ai-chan 以后，开发者不用再一个个去翻每个 Worker 的日志，可以直接用自然语言跟她沟通：让她列出今天失败或者卡住的 Epic、追问正在运行的各个 Session、调阅 Transcript 与时间线、汇总情况后交给 Human 拍板；如果在授权范围内，她也能代替开发者启动、纠偏或叫停任务。

为了控制操作风险，Ai-chan 的每一次工具调用都必须经过 Daemon 权限校验，而且在开会话时就会锁定三项中途不可修改的配置：

| 配置维度 | 可选值 | 默认设置 | 安全边界 |
| --- | --- | --- | --- |
| **Nous** | 任意具体 Nous 或 Virtual Nous | 上次使用的 Nous | 决定由哪款模型/Harness 扮演操作员 |
| **权限预设（Preset）** | **`Read only`**（只读检查，零改动） / **`Full access`**（允许启停、纠偏与修改设置；CLI 对应 `read-only` / `danger-full-access`） | **`Read only`** | 默认严格只读，控制权必须显式放行 |
| **作用域（Scope）** | **`Daemon`**（全部工作区与 Epic） / **`Workspace`**（单个项目目录及其 Epic） / **`Epic`**（单个运行实例） | 当前查看的 Epic → Workspace → Daemon | 越权工具调用会被 Daemon 当场拒绝并说明原因，对话照常继续 |

除了 Humanize Desktop 右侧常驻抽屉和终端 `/ai` 面板之外，在命令行里也可以直接用 `hmz ai` 来驱动巡检：

```sh
# Read-only inspection across the daemon (default preset: read-only)
hmz ai new "Which epics failed today, and why did they stop?" \
  --nous claude/claude-opus-5:high --wait

# Follow up in the same conversation (#3)
hmz ai say 3 "Summarize the last diff of the second failed epic."

# Scoped full-access operation on one workspace
hmz ai new "Restart the stuck benchmark epic with a 2h budget" \
  -w ~/machina --preset danger-full-access --wait
```

![Outworlder 与 Ai-chan 的 Human 与 Agent 协同控制回路](/figures/05-outworlder-aichan-loop.svg)

*图 5-4：Humanize 2.0 的 Human 与 Agent 协同双回路：`Outworlder` 充当自底向上的同步决策闸门，`Ai-chan` 充当受 Daemon 权限与三级作用域约束的异步操作总代理。*

在 11 月 13 日的 MFCP 分享现场，我们也聊到了一个大家经常抱怨的问题：“为什么很多 Agent 的弹窗提问总在该问的时候不问、不该问的时候乱问？”张子健当时的判断很清醒：这个现象本质上首先在于模型自身，理想模型理应在每个关键歧义点主动停下来发问；但站在 Harness 与 Flow 这一层，我们可以先把顺手的交互通道与结构化原语铺好，同时把那些确定需要 Human 裁决的节点直接写进代码里。

回到我自己在操作系统内核、二进制翻译引擎（`tcg-rs` / `Machina`）、全系统仿真（`cosim-gpu`）以及复杂分布式后端里的一线研发，这套 Human 与 Agent 的边界划分显得尤其重要。我在 MFCP 现场和刘恺一起提出了一个很具体的工程难点：系统软件牵扯调度器、中断信号、并发状态机与多服务协作，很难像单点算子优化那样，凑出一个像“时钟周期数”一样简洁单调的自动 Benchmark。同时底层代码对可读性、模块边界和长期可维护性的要求都很高，如果只给一份粗略蓝图就放手让 Agent 跑长程循环，常有的现象就是模型跑到中途自己发挥过度，写出一段勉强能跑通、但结构扭曲且难以维护的实现。

在反复试错以后，我自己在操作系统与底层系统软件研发里，慢慢固定出了一套**四步工程实践**：

```mermaid
flowchart TD
    S1["1. Outer Agent customizes Flame-Chase variant: Embed build, lint & invariant assertions"] --> S2["2. Parallel skeleton exploration: Generate candidate architectures in isolated worktrees"]
    S2 --> S3["3. Human git diff selection: Review diffs manually and reject over-engineered drafts"]
    S3 --> S4["4. Deep Flame-Chase iteration: Lock skeleton & contracts, then run long-horizon implementation"]
```

1. **外层 Agent 定制 Flame-Chase 变体**：先让外层编程 Agent 结合当前子系统的构建与仿真环境，在 Humanize 2.0 里量身定制一条 Flame-Chase 变体 Flow，把确定性的编译检查与核心不变量测试放进门控；
2. **多路并行探索架构**：前期面对多种模块划分方案时，用隔离 Worktree 并行探索多路候选实现，把设计空间摊平到桌面上方便对比；
3. **Human 手动 Diff 选出最干净骨架**：架构选型这一步由我亲自逐路做 `git diff` 审阅，不外包给自动打分，把强行造抽象层的“星舰草案”直接淘汰掉，挑出结构最克制干净的一版定为基线（接入 `Outworlder` 后可以直接编成显式审批节点）；
4. **深度 Flame-Chase 迭代**：顶层骨架与接口契约拍板定型以后，问题空间就从开放的“写作文”收敛成了“在干净骨架里填空实现与排查边界 Bug”，这时候再放手交给深度 Flame-Chase 长跑，并配合 `Ai-chan` 随时巡检。

实践越深，我越确认一条底线：**越靠近操作系统内核与核心基础设施的软件层级，越要收紧 Agent 自由改写架构骨架的权限，把 Human 的主要精力集中在接口契约与架构骨架的亲手审阅上。**

## 责任边界与协作效率概念曲线

不管工具演进得多快，软件交付的质量标准和维护责任，最终还是落在真实工程师和团队肩上。用户拿到手的是需要长期稳定运行的系统，不应该因为代码是模型生成的而替我们承担额外风险。

2026 年 7 月底，社区在讨论 Lean 4 形式化验证的时候，留下过一句很清楚的划界：**“Type Checker 过了就是过了，没过就是没过。顶层命题则必须由 Human 负责验收。”** 把这句话映射到软件工程里，就是三条不能含糊的责任链：

| 责任链 | 自动化与 Agent 承担 | Human 工程师兜底 |
| --- | --- | --- |
| **目标责任** | 任务拆解、按依赖排程与持续推进 | 定义真实需求、顶层命题、非目标与业务优先级 |
| **质量责任** | 编译、测试、基准跑分、代码熵检测与独立 Review | 裁定架构合理性、标准接口兼容性与长期维护成本 |
| **信任与恢复责任** | 完整 JSONL 轨迹、Fence 沙箱隔离与 Git 检查点 | 审批高危权限、核验外部信源、承担生产发布与回滚责任 |

把社区这半年反复观察到的趋势画出来，可以用一条三段式曲线来概括 Agent 介入研发后协作效率的变化。横轴是 Agent 介入深度与并发规模，纵轴是**单位 Human 注意力下真正被验收、可维护的有效产出**：

![Agent 介入后的协作效率概念曲线](/figures/11-efficiency-curve.svg)

*图 5-5：Agent 介入后的协作效率概念曲线：经历初期小高峰后，返工、过度设计与认知债会把端到端效率拖入低谷；补齐恰当的 Harness、责任边界及 Human 与 Agent 协作原语后，有效产出才重新抬升。*

从这条曲线可以很直观地看出三个阶段。刚引入编程 Agent 的时候，单点编码速度明显加快，个人产出很快会出现一个小高峰。但随着任务规模和并发分支继续扩张，过度设计（“造星舰”）、CI 频繁阻塞、返工振荡和认知债会集中冒出来；在这个过程中，生成代码早就已经不慢了，看懂并收拾这些分支反而占掉了大量时间，把端到端交付效率拉进了低谷，甚至让人觉得“越用越慢”。直到团队开始按任务选对 Flow，把权限沙箱、实测门控、`Outworlder` 审批与 `Ai-chan` 巡检接回研发流程，让模型负责大规模执行、Human 守住骨架与责任，协作效率才会重新抬头。

半年来积累的真实样本（比如十任务并行切换过载、五到八个分支把 CI 堵住、一周跑出 2,700 个 Subagent 却没人能看懂代码库，以及引入骨架 Human 手动 Diff 和结构化门控之后的明显改善），其实都指向同一组值得长期追踪的度量指标：单位 Human 工时合入的有效改动数（Accepted changes / human-hour）、首次通过率、返工轮次、偏航发现时长，以及 Human 决策等待占比。

当个人和团队终于把 Human 稳稳接回控制回路以后，更进一步的问题也就自然摆在了面前：如果我们要调动的规模从两三个交互会话，扩展到上百乃至上千个跨越远程机器、容器集群与异构算力的并发 Agent，底层的工程基础设施应该怎么搭建？下一章，我们来看[第六章｜Humanize NEXT](/chapters/06-humanize-next)。

::: details 史料边界与延伸阅读
**史料核验与边界说明**
- “Human 认知同步负担”系综合 2026-05-09“保证人知情/掌控度”、2026-05-24“人类输出 token 成为 bottleneck”、2026-06-18 原词 `cognition overload` 及 2026-07-10“bottleneck 是人跟不上了”所做的编辑概括，群聊中未出现过“Human Awareness Cognitive Load”这一固定短语。
- Coach Mode（`PolyArch/humanize` [PR #159](https://github.com/PolyArch/humanize/pull/159)）于 2026-05-13 提交初版，2026-06-13 以 `gen-plan --coach` 合入 `dev` 分支；外部配套工具（`Understand Anything`、`mattpocock/skills`、`GitDiagram`、`Repomix`、`codebase-memory-mcp`）的组合方案核对自 2026-08-06 各开源仓库官方文档。
- Monitor Loop 始于 2026-06-06 社区将 Claude Code `/loop`、Remote Control 与 Codex `/goal` 拼接运行的实践，2026-06-10 定名，2026-06-17 开源为 [`SihaoLiu/skills/monitor-codex-goal`](https://github.com/SihaoLiu/skills/tree/ec9cd9e2733f28d93bbf66c37ef58722cf6390ce/monitor-codex-goal)（6 月 23 日补充 `watch-codex-goal`）；“单人手机盯十条”与“一周 2,700 个 Subagent”均为成员个人实践自报，非标准化基准。
- Arch / PM / Audit 三主会话协作最早完整记录于 2026-07-18，2026-07-25 在跨模型路由与 `graph engineering` 讨论中得到再确认；图 5-3 中 `工作审计.md` 与 `PM 的小弟 reviewer` 属示意图标签，原记录对应“会议缺陷”与每主会话下挂 3 到 10 个 Subagent。
- `Outworlder` 与 `Ai-chan` 机制及 API 核对自 `humanfia/humanize` 官方文档（`docs/builder/outworlder.md` 与 `docs/user/ai-chan.md`）、`v0.3.0`（2026-11-22）版本及 2026-11-13 MFCP 分享实录。
- 协作效率概念曲线属于定性方法论假设：纵轴缺乏统一量纲，社区也尚未形成固定任务、固定模型快照、固定预算与固定验收人的纵向对照数据集来标定精确倍率，尚待后续跨项目受控实验数据验证。

**站内延伸阅读**
- 上承实证规律：[第四章｜Flow 科学：Agent 的管理学与五大实证规律](/chapters/04-flow-science)
- 下接超大规模基建：[第六章｜Humanize NEXT：迈向大规模可扩展 Flow 基础设施](/chapters/06-humanize-next)
- 上下文减负与范式演进：[第八章｜编程范式转向、上下文治理与形式化门禁](/chapters/08-paradigm-context-and-formal-gates)
- 关联社区故事：[08｜“明天 AI 都消失，你还能修 Bug 吗？”](/stories/08-when-ai-vanishes) · [10｜手机同时管十条 Monitor Loop](/stories/10-ten-monitor-loops) · [14｜101 个子 Agent 与“不需要 Harness”](/stories/14-101-subagents-and-compaction) · [15｜Arch、PM 与 Audit 开大会](/stories/15-arch-pm-audit-meeting) · [16｜星舰、裸 Pi、删一万行与填空题](/stories/16-starship-and-fill-in-blank) · [18｜Outworlder、141 并发与 MFCP 交锋](/stories/18-outworlder-and-mfcp)
- 完整参考索引：[附录 A｜论文、仓库与实践资源索引](/appendix/a-resources) · [附录 B｜史料核查与版本勘误表](/appendix/b-errata-and-archive)
:::
