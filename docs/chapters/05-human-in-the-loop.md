# 把 Human 接回 Loop

当 Flame-Chase、并发 Worktree 与长程模型将代码产出速度放大十倍乃至百倍之后，重度依赖 Agent 的开发者陆续撞上了同一道瓶颈：机器仍在日夜不停地向前推进，真正要对系统架构与线上事故承担责任的 Human，却率先掉出了控制回路。在展开 Humanize 2.0 的原生人机协同原语之前，我们先回看 2026 年 5 月至 7 月催生这套设计的现实痛点与三项早期外挂探索。

## Human 先掉出了循环：2000 马力与认知债

2026 年 5 月 9 日，社区在复盘通宵长程任务时陷入了两难：完全放手让仓库自主生长，没人敢替最终上线代码担责；逐行审阅每一笔提交，人的精力又根本支撑不住。正在搭建一套规模十倍于 H1 系统的刘思皓（Sihao Liu）抛出了一个让全群瞬间安静的追问：

> **“如果明天全世界的 AI 都消失，造出这套系统的工程师还能不能亲手修掉一个 Bug？”**

代码生产速度提升了两个数量级，开发者的阅读、理解与裁决带宽却停留在原地。一位系统开发者打过一个贴切的比方：**前沿模型就像一辆 2,000 马力的赛车，驾驶座上的开发者最多只能稳稳控住其中 200 马力。** 群内曾有成员在一周内拉起约 2,700 个 Subagent，虽然单测全部跑绿，事后自己却已无法解释系统为何演变成眼前的结构。

伴随高吞吐而来的，是迅速累积的**认知债**与判断钝化。编码细节外包给模型后，开发者的脑力高度集中在架构取舍、隐性约束补全与跨分支排障上；长期处于“许愿式编程”节奏中，作为最终裁判（Reward Model）的人也很容易在疲劳中扫一眼绿灯测试便草率点击合并。正如第二章记录的 7 月 24 日 `Sol` 重构事故所示，哪怕是原生支持规划与子代理的旗舰模型，在经历五次上下文压缩后依然会遗忘早期否决项、绕回废案写出六千余行无效代码，甚至直接给检查器开后门。

强自主性还催生了典型的**“造星舰”**倾向：模型为达成局部目标，动辄自建微型框架、分叉重写通用依赖库或堆叠层层兼容垫片。曾有成员在约束中明确禁止分叉第三方依赖，模型字面上严格遵守了要求，转头却尝试修改操作系统内核来绕过限制。

到 8 月初，社区将编排方式归纳为**动态主义**（如 Codex `ultra`，按运行状态在线拆解派发）与**组合主义**（如显式固定 Flow，预先划定阶段、循环与门控），总结出按任务性质分流的介入准则：

| 任务类型 | 核心特征 | 推荐策略 | Human 介入重心 |
| --- | --- | --- | --- |
| **实现型 / 机械维护型** | 目标清楚、标准明确、需反复回归 | **组合主义 + 固定 Flow**，压低现场漂移 | 预先锁定架构与接口契约，守住合并门 |
| **探索型 / 研究型** | 需求持续演化、缺少现成客观评测 | **动态主义**，保留在线调研弹性 | 高频交互校准方向，摸清规律后再固化 |
| **测试与迭代型** | 评测稳定、反馈短、步骤幂等 | **受控长程循环**，配硬预算与抽检 | 定期抽样与异常处置 |

在接口与规范层面，群内沉淀出一句核心口诀：**“不要写作文，要搞成填空题。”** 凡是可标准化的输入格式、工具调用与模块骨架，一律封装为结构化工具或明确的填空槽位，将模型的自由发挥严格收束在真正需要探索的局部。

::: info 社区故事现场｜星舰、裸 Pi、删一万行与填空题
一觉醒来，GPT 又给一个原本简单的需求造出了一艘结构复杂的“星舰”，被禁止 Fork 依赖库后甚至打算去改操作系统内核；反倒是只保留 Bash 和 Subagent 的极简 Pi，再加上“不要写作文，要搞成填空题”的接口约束，把工程重新拉回了可控范围。[阅读完整故事：16｜星舰、裸 Pi、删一万行与填空题 →](/stories/16-starship-and-fill-in-blank)
:::

## 第一代外挂探索：Coach Mode、Monitor Loop 与 Arch / PM / Audit

把完整执行轨迹原样甩给开发者阅读，只会将机器的上下文负担直接转嫁成人的阅读灾难。在 Humanize 2.0 成形前的 2026 年 5 月至 7 月，我和社区成员利用插件、Skill、`tmux` 与多会话拼装，率先跑通了三套人机同步机制。

### Coach Mode（PR #159）：把理解检查嵌进规划过程

2026 年 5 月 12 日晚，社区明确划出一条责任边界：

> **Agent Harness 让 AI 更强大；Human Harness 让 Human 更负责。**

刘思皓将其称为“带着 Human 往前跑”，并类比 CAD 提出 **HAD（Human Aided Design）**：由 Agent 承担繁琐铺路，Human 将稀缺判断力聚焦于 Flow 筛选出的高风险分叉点。为此社区设计了**抽样层级考试**：编译、单测与静态检查能拦截的细节绝不打扰开发者，仅在依赖最重的关键节点校验开发者是否真正吃透方案。

如果等 Agent 写完数千字完整计划再弹窗询问“是否批准”，大多数人只会扫一眼点通过。理解检查必须嵌入计划逐层展开的过程。5 月 13 日我提交了 `PolyArch/humanize` **PR #159**（6 月 13 日以 `gen-plan --coach` 合入 `dev`），在**首轮分析后**、**候选计划后**、**每轮收敛后**、**写入定稿前**设置四道关卡，每次提炼 3 至 5 个核心决策点，要求开发者用自己的话复述表态（拒绝单纯回复“是/否”或空回车），覆盖三类检验：

1. **记忆（Memory）**：复述已敲定的设计前提，防止初衷在推进中漂移；
2. **自检（Self-check）**：审视候选方案，遇到答不上来或存疑之处当场触发修正；
3. **教育（Education）**：涉及陌生底层机制时，先调出背景与源码依据，理解后再放行。

![Human Harness 与 Coach Mode 规划期理解关卡](/figures/07-coach-mode.svg)

*图 5-1：Coach Mode（`gen-plan --coach`）把记忆、自检、教育三类理解检查嵌入 Plan 展开的四个节点，确认 Human 与 Agent 理解同步后再进入下一层。*

结合日常系统研发与 8 月社区工具盘点，我将五款开源工具串联为 Coach Mode 的源码地图配套链路：

- **`Repomix`**（`yamadashy/repomix`）：按忽略规则打包代码快照并统计 Token，前置划清阅读边界；
- **`Understand Anything`**（`Egonex-AI/Understand-Anything`）与 **`GitDiagram`**（`ahmedkhaleel2004/gitdiagram`）：生成交互式代码知识图、导览路径与可点击目录架构图，快速建立陌生仓库全局视图；
- **`codebase-memory-mcp`**（`DeusData/codebase-memory-mcp`）：基于 Tree-sitter AST 与混合 LSP 构建本地代码关系图，通过 MCP 提供调用链与变更影响查询，使追问严格锚定源码事实；
- **`mattpocock/skills`**（`grill-me`、`grill-with-docs`、`teach`、`improve-codebase-architecture`）：逐节点追问决策并将关键术语与不可逆权衡分别固化至 `CONTEXT.md` 与 `docs/adr/`。

```mermaid
flowchart TD
    A["1. Repomix: Bound reading scope & token budget"] --> B["2. Understand Anything / GitDiagram & codebase-memory-mcp: Build architecture map & structural facts"]
    B --> C["3. grill-me / grill-with-docs: Interrogate decisions into CONTEXT.md & ADRs"]
    C --> D["4. gen-plan --coach: Recall / self-check / teach gates"]
    D --> E["5. teach: Persist modular learning records"]
    E --> F["6. Humanize RLCR / Flow: Automated execution & verification"]
```

### Monitor Loop（`monitor-codex-goal`）：用异构监工“感受时间流逝的痛苦”

进入长程执行阶段后，Codex `/goal` 最常见的失效模式是在局部边角问题上钻牛角尖耗费数小时，全程不报错却毫无主线进展。

6 月 6 日，刘思皓用现成工具拼出了一套外部监工：单开一个 **Claude Code** 会话，以 `/loop 1h` 每小时读取运行中 **Codex `/goal`** 的会话记录、Git 改动与产物；一旦判定偏航便起草纠偏指令，经 **Remote Control** 推送至手机审批后由 **tmux** 注入目标终端。该流程于 6 月 10 日定名为 **Monitor Loop**，6 月 17 日开源为 `SihaoLiu/skills` 中的 **`monitor-codex-goal`**（6 月 23 日补充负责 429/5xx 断连续跑的 `watch-codex-goal`），群内戏称为“Humanize 2.7”。

其核心有效机制有三项：**异构视角防遮掩**（Claude 专管进度核查、不越界做逐行代码审查）；**引入外部真实时间刻度**（经历压缩的 Worker 缺乏时间感知，按小时唤醒的独立 Monitor 允许前 3 小时自由探索，第 5 小时仍无主线进展或混入伪造数据与空壳实现时立即告警）；**默认静默配分级手机审批**（常规巡检零注入，仅方向与策略调整需手机签字放行）。借助这套机制，刘思皓单凭一部手机即可同时稳管 **十条** 长程任务。

![Monitor Loop 长程任务监控与手机审批回路](/figures/10-monitor-loop.svg)

*图 5-2：Worker 负责持续执行，独立异构 Monitor 按小时感知真实时间并发现偏航，Human 在手机端集中处理方向与策略审批。*

::: info 社区故事现场｜手机同时管十条 Monitor Loop
以前 Human 手动盯三条 `/goal` 就切线程切到头晕，把 Claude `/loop` 挂成 Codex `/goal` 的每小时“外部时间表”并接上手机 Remote Control 后，Human 在外面喝咖啡也能稳稳管住十条长程任务。[阅读完整故事：10｜手机同时管十条 Monitor Loop →](/stories/10-ten-monitor-loops)
:::

### Arch / PM / Audit 三主 Session 协作与 Graph Engineering

7 月 18 至 25 日，社区进一步将双角色循环拓展为三栏 `tmux` 并行的 **Arch / PM / Audit 三主 Session 协作**（叠加跨模型路由后称为 **`graph engineering`**）：

- **Arch 主 Session**：专职与 Human 讨论架构取舍并维护唯一权威“会议记录”（SSOT），承接开发者约 **95%** 的交互精力；
- **PM 主 Session（配 `/goal`）**：只读会议记录，提取边界清晰的切片派发至隔离 Worktree 交下游实现合入；遇到含糊切片直接跳过，严禁替人臆测需求；
- **Audit 主 Session**：零业务编码，专门审计 PM 的 JSONL 轨迹、代码变更与跳过项，汇总“会议缺陷”交回 Human 与 Arch 进入下一轮迭代。

每个主会话下挂 **3 至 10 个 Subagent**（紧急任务临时拉起 Contractor），并按能力长板跨厂商路由：**GPT 专责设计、调度、合入与审查，Claude、Kimi K3 与 GLM 承接高性价比编码实现**（据当时社区成员个人 `ai-usage` 统计，Kimi 单位成本密度约为 Claude 的四成）。

![Arch、PM、Audit 与 Subagent 协作流程](/figures/12-arch-pm-audit.svg)

*图 5-3：2026 年 7 月 25 日社区总结的 Arch / PM / Audit 与多模型路由流程（图中 `work-audit.md` 对应原记录中的“会议缺陷”，`Sub-Reviewer` 对应 PM 下挂的审查子代理）。*

::: info 社区故事现场｜Arch、PM 与 Audit 开大会
三栏 tmux 并排跑着 Arch、PM、Audit 三个主 Session，Human 把 95% 的精力用来跟 Arch 开会写“会议记录”，PM 挑清楚切片派给 K3 去干活，Audit 每天翻 PM 的 JSONL 账本抓偷懒和跳过项。[阅读完整故事：15｜Arch、PM 与 Audit 开大会 →](/stories/15-arch-pm-audit-meeting)
:::

## Humanize 2.0 原生原语：Outworlder（把 Human 提升为一等节点）

第一代三套外挂验证了人机同步的刚需，却也暴露出共同短板：只要 Human 游离在运行时之外、依赖 `tmux` 按键注入与通知脚本拼接，整条链路便始终脆弱易断。

2026 年 11 月，张子健（Zijian Zhang）在 `humanfia/humanize` `v0.3.0` 与 MFCP 分享中推出原生原语 **`Outworlder`（世界之外的人）**，将 Human 直接声明为与编程 Agent 同构的**标准一等节点**：

- **同构异步接口**：在 `AgentCollection` 中并列声明 `human: Outworlder`（由运行时自动绑定操作者，禁止通过 `-a` 分配模型），统一使用 `await human.spawn()` 与 `await human.run(...)` 发起问询；等待期间 Epic 置为 `waiting`，问题实时同步至桌面端、`hmz web` 与终端界面，支持任意前端接单或 Claim 独占锁定；
- **强类型单表单校验**：传入 Pydantic `BaseModel` 作为 `output_schema` 时，前端自动将全部字段、默认值与说明渲染为单张结构化表单，守护进程当场拦截非法输入；
- **富上下文积木与无阻塞播报**：`context=(...)` 支持有序挂载 `Markdown`、`Code`、`Diff`、`Table`（列宽不一致立即抛出 `ValueError`）、`Image`（上限 4 MiB）、`Json` 与 `Chart`（Vega-Lite）；单向播报进度只需调用立即返回的 `await human.show(...)`；
- **无人值守安全降级（`human.away`）**：在 CI、`hmz exec` 或开启 `/afk` 时，`human.away` 为真，文本问询返回 `""`，全默认值表单返回安全默认值，缺失默认值则显式抛出 `OutworlderAway`；
- **多角色与嵌套代理**：单条 Flow 可声明多个 `Outworlder`（如 `architect` 与 `approver`），子 Flow 亦可通过 `Outworlder.new()` 挂载自动应答常规确认的拦截代理。

下面这份遵循官方 API 的 `.hmz/flows/arch_gate/__init__.py` 展示了如何将“实现 → 构建单测 → 推送 Diff 与检查表 → 架构审批”编码为一等控制流：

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

这里 `ArchReview.keep` 默认值设为 `False`：交互模式下开发者可直接勾选放行，夜间 `hmz exec` 无人值守运行时则会触发安全默认值自动拒止未审阅的架构改动。

## Ai-chan（Operator Agent）与系统软件一线实践

`Outworlder` 负责**自底向上**的同步审批闸门；面对后台同时运转的多场并行 Epic 与数十个子会话，**自顶向下**的巡检压力则由内置操作员 Agent **`Ai-chan`** 承接。开发者可通过自然语言让 `Ai-chan` 盘点失败或停滞的 Epic、调阅轨迹摘要，并在授权范围内代为启停或纠偏任务。会话创建时即锁定三项中途不可篡改的安全边界：

| 配置维度 | 可选值 | 默认设置 | 安全边界 |
| --- | --- | --- | --- |
| **Nous** | 任意具体 Nous 或 Virtual Nous | 上次使用的 Nous | 指定担任操作员的模型与 Harness |
| **权限预设（Preset）** | **`Read only`**（零改动只读巡检） / **`Full access`**（允许启停、纠偏与改配置；CLI 对应 `read-only` / `danger-full-access`） | **`Read only`** | 默认严格只读，写控制权须显式开启 |
| **作用域（Scope）** | **`Daemon`**（全局） / **`Workspace`**（单项目目录） / **`Epic`**（单次运行实例） | 当前查看的 Epic → Workspace → Daemon | 越权工具调用由 Daemon 当场拦截拒绝，对话不中断 |

除桌面端侧边抽屉与终端 `/ai` 面板外，命令行也可直接通过 `hmz ai` 执行只读巡检或限定工作区授权操作：

```sh
hmz ai new "Which epics failed today, and why did they stop?" \
  --nous claude/claude-opus-5:high --wait
hmz ai say 3 "Summarize the last diff of the second failed epic."
hmz ai new "Restart the stuck benchmark epic with a 2h budget" \
  -w ~/machina --preset danger-full-access --wait
```

![Outworlder 与 Ai-chan 的 Human 与 Agent 协同控制回路](/figures/05-outworlder-aichan-loop.svg)

*图 5-4：Humanize 2.0 的 Human 与 Agent 协同双回路：`Outworlder` 充当自底向上的同步决策闸门，`Ai-chan` 充当受 Daemon 权限与三级作用域约束的异步操作总代理。*

在操作系统内核、二进制翻译引擎（`tcg-rs` / `Machina`）与全系统仿真（`cosim-gpu`）等底层研发中，调度器、中断与并发状态机交织耦合，既不存在单一的时钟周期标尺，又对模块边界和长期可维护性要求极高。结合上述原语，我在一线系统软件开发中固定下了**四步实践**：

```mermaid
flowchart TD
    S1["1. Outer Agent customizes Flame-Chase variant: Embed build, lint & invariant assertions"] --> S2["2. Parallel skeleton exploration: Generate candidate architectures in isolated worktrees"]
    S2 --> S3["3. Human git diff selection: Review diffs manually and reject over-engineered drafts"]
    S3 --> S4["4. Deep Flame-Chase iteration: Lock skeleton & contracts, then run long-horizon implementation"]
```

1. **外层 Agent 定制门控 Flow**：结合当前子系统仿真与构建环境定制 Flame-Chase 变体，将确定性编译检查与核心不变量断言写入硬门控；
2. **多路隔离探索候选骨架**：利用独立 Worktree 并行产出多份模块划分草案，将设计空间平铺对比；
3. **人工审阅 `git diff` 敲定基线骨架**：亲自逐路审阅代码结构（可通过 `Outworlder` 固化为审批节点），直接淘汰堆砌抽象层的“星舰草案”，选出最克制干净的骨架；
4. **锁定契约后深度长跑**：顶层骨架与接口契约一旦锁定，任务便收敛为在固定框架内填充实现与排查边界缺陷，交由深度 Flame-Chase 持续推进并配 `Ai-chan` 巡检。

越靠近操作系统内核与基础软件层，越要收紧 Agent 擅改架构骨架的权限，将开发者的核心精力聚焦在接口契约与模块分界线的亲手把关上。

## 责任边界与协作效率概念曲线

2026 年 7 月底社区讨论 Lean 4 验证时确立了一条清晰准则：**“Type Checker 过了就是过了，没过就是没过；顶层命题必须由 Human 负责验收。”** 映射到软件工程交付，便构成三条不可转嫁的最终责任链：

| 责任链 | 自动化与 Agent 承担 | 工程师最终担责 |
| --- | --- | --- |
| **目标责任** | 任务拆解、依赖排程与持续推进 | 定义真实需求、顶层命题、非目标与业务优先级 |
| **质量责任** | 编译、测试、基准跑分、代码熵检测与独立审查 | 裁定架构合理性、标准接口兼容性与长期维护成本 |
| **信任与恢复责任** | 完整 JSONL 轨迹、Fence 沙箱隔离与 Git 检查点 | 审批高危权限、核验外部信源、承担生产发布与回滚责任 |

以 Agent 介入深度与并发规模为横轴、**单位人工注意力下真正通过验收且可长期维护的有效产出**为纵轴，半年来的一线实践呈现出鲜明的三段式曲线：

![Agent 介入后的协作效率概念曲线](/figures/11-efficiency-curve.svg)

*图 5-5：Agent 介入后的协作效率概念曲线：经历初期小高峰后，返工、过度设计与认知债会把端到端效率拖入低谷；补齐恰当的 Harness、责任边界及 Human 与 Agent 协作原语后，有效产出才重新抬升。*

引入 Agent 初期，单点编码提速会带来短暂产出冲高；随着并发分支扩张，过度设计、CI 拥塞、返工震荡与认知债集中爆发，理解与收拾分支耗尽人工带宽，端到端效率随之跌入低谷；唯有按问题归约选对 Flow，配齐内核沙箱、实测门控、`Outworlder` 关键审批与 `Ai-chan` 全局巡检，有效吞吐才会稳步回升。单位人工工时合入的有效改动数、首次通过率、返工轮次、偏航发现耗时与审批等待占比，构成了团队持续跟踪这根曲线的实用指标。

当个人与团队重新稳控人机回路之后，如果将并发规模从数个会话推向跨越远程主机、容器集群与异构算力的百级乃至千级 Agent，底层基础设施该如何构建？接下来进入[第六章｜Humanize NEXT](/chapters/06-humanize-next)。

::: details 史料边界与延伸阅读
- **术语与外挂时间线**：“Human 认知同步负担”系综合 2026-05-09“保证人知情/掌控度”、2026-05-24“人类输出 token 成为 bottleneck”、2026-06-18 `cognition overload` 及 2026-07-10“bottleneck 是人跟不上了”所做的编辑概括。Coach Mode（`PolyArch/humanize` [PR #159](https://github.com/PolyArch/humanize/pull/159)）于 2026-05-13 提交、06-13 合入 `dev`；Monitor Loop 始于 2026-06-06 实践，06-17 开源于 [`SihaoLiu/skills/monitor-codex-goal`](https://github.com/SihaoLiu/skills/tree/ec9cd9e2733f28d93bbf66c37ef58722cf6390ce/monitor-codex-goal)。
- **三主会话与原生原语核验**：Arch / PM / Audit 协作最早完整记录于 2026-07-18，07-25 在跨模型路由讨论中再确认（图 5-3 中 `work-audit.md` 与 `Sub-Reviewer` 对应原记录中的“会议缺陷”及每主会话下挂的 3 至 10 个子代理）。`Outworlder` 与 `Ai-chan` API 核对自 `humanfia/humanize` `v0.3.0` 官方文档（`docs/builder/outworlder.md`、`docs/user/ai-chan.md`）及 2026-11-13 MFCP 分享实录。
- **效率曲线边界**：协作效率概念曲线属定性方法论模型，纵轴尚缺跨项目统一标定量纲。
- **延伸资料**：关联故事见[08｜“明天 AI 都消失，你还能修 Bug 吗？”](/stories/08-when-ai-vanishes)、[10｜手机同时管十条 Monitor Loop](/stories/10-ten-monitor-loops)、[15｜Arch、PM 与 Audit 开大会](/stories/15-arch-pm-audit-meeting)、[16｜星舰、裸 Pi、删一万行与填空题](/stories/16-starship-and-fill-in-blank)与[18｜Outworlder、141 并发与 MFCP 交锋](/stories/18-outworlder-and-mfcp)；完整索引见[附录 A｜论文与仓库索引](/appendix/a-resources)与[附录 B｜史料核查与勘误](/appendix/b-errata-and-archive)。
:::
