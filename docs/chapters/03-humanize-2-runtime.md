# Humanize 2.0 运行时

放弃自造 DSL 与自研终端底座之后，2026 年 7 月 24 日建仓的 [humanfia/humanize](https://github.com/humanfia/humanize)（命令名 `hmz`，Apache-2.0 协议）确立了克制清晰的工程边界。核心代码由张子健（Zijian Zhang）主导实现，刘思皓（Sihao Liu）、朱力耕（Ligeng Zhu）及社区贡献者共同参与。项目在秋季稳步迭代：10 月 10 日发布 `v0.1.0`，10 月 17 日推出 `v0.2.0`，11 月 22 日发布的 `v0.3.0` 补齐了 `Outworlder`、`Ai-chan`、共享 `Service` 层以及网页端与桌面端。

## 分层架构与黑箱原生 CLI 原则

Humanize 2.0 将一次复杂长程 Coding 任务的运行解耦为职责分明的四层结构：

1. **模型层（Model Layer）**：负责底层推理与 Token 供应，覆盖 OpenAI（`GPT-6 Astra`、`GPT-5.6 Sol`）、Anthropic（`Claude Fable 5.1`、`Claude Opus 5`），以及通过官方接口、OpenRouter 或 LiteLLM 接入的 `Kimi K3`、`DeepSeek-V4 Pro`、`GLM-5.3` 等模型。
2. **Harness 与 Flow 运行时层（`hmz`）**：负责从 `Flowverse` 或本地目录加载原生异步 Python Flow，由本机守护进程（`Daemon`）托管 `Epic` 的完整生命周期、硬预算护栏、异构模型路由与故障回退，从外部调度各原生编程节点，并在关键分叉处将 Human 接入回路。
3. **环境层（Environment Layer）**：承载代码读写、编译构建与测试执行的工作目录及计算节点，涵盖本机目录、Git Worktree、`SSH` 主机、`Docker` 容器、`Docker Swarm`、`Apple container` 与 `Slurm` 集群；配合操作系统级 `Fence` 沙箱与 `CogAnchor` 远程执行映射，实现“Harness 运行位置”与“代码运行位置”彻底分离（底层机制详见[第六章](/chapters/06-humanize-next)）。
4. **共享服务层（Service Layer）**：11 月中旬面对百路并发重复构建与 CI 限流时独立拆出的基础设施层，提供跨环境的精确 Commit 级 CI 结果缓存与 `lake` 等重型编译共享服务（演进背景详见[第九章](/chapters/09-economics-infra-and-topologies)）。

![Humanize 2.0 分层架构与核心词表关系图](/figures/03-hmz-architecture.svg)

*图 3-1：四类前端接入统一守护进程，由 `hmz` 运行时将原生异步 Python Flow 调度到底层 13 款原生 CLI（或官方 App Server）及多类物理与容器环境，并经共享 Service 层复用构建与 CI 缓存。*

与市面上重写底层工具循环的多 Agent 框架不同，Humanize 2.0 坚守一项核心取舍：**绝不重造文件编辑与命令执行循环，将各厂商原生 Agent CLI（或 `codex app server` 等官方服务接口）严格当作黑箱节点编排。** 在 `h2-dev` 与 `oh-my-humanize` 两轮试错后，这笔工程账算得非常清楚：

- **保留厂商联合后训练的稳定性红利**：Anthropic 围绕 Claude Code 的工具格式、思考节奏与上下文压缩专门做后训练，OpenAI 也针对 Codex 打磨补丁应用与多轮续跑；同一模型权重在自家官方工具链中的表现显著稳于第三方通用工具循环。
- **摆脱无休止的兼容层维护消耗**：模型接口、推理参数与缓存策略每隔数周便会调整，省去底层工具兼容维护后，团队才能集中精力研究跨会话、跨模型、跨环境的顶层 Flow 规律。
- **天然守住账号合规边界**：直接复用本机已登录的官方工具，不托管 API Key，也不做 OAuth 反向代理，从源头规避厂商风控封号隐患。

## 核心概念词表

为保证桌面端、浏览器、终端 TUI 与无头脚本命令行体验一致，`hmz` 用十组严格定义的概念贯穿整套系统：

| 概念 | 准确定义与工程职责 |
| --- | --- |
| **Flow** | 决定向谁提问、按何顺序执行、何时停止的原生异步 Python 程序。**`hmz` 本体不捆绑任何 Flow**，全部通过 Flowverse 按需安装，或置于 `.hmz/flows/` 下以 `@local/<flow>` 调用。 |
| **Flowverse** | 以 Git 仓库维护的 Flow 清单索引（`humanfia/flowverse`，2026-08-12 建仓）。索引库不存放源码，仅通过 `flow.yaml` 将每个语义化版本锁定到源仓库精确 `commit` 哈希。 |
| **Epic** | 一次附带硬预算护栏（时长、费用或输出 Token）的 Flow 完整运行记录。结束后的 `Epic` 只读封存；断点续跑会创建新 `Epic` 从检查点恢复（无 Flow、无预算的单会话对话称为 `Chat`）。 |
| **Nous** | Agent 推理配置四元组 `HARNESS[@ACCOUNT]/MODEL[:EFFORT]`（如 `claude@work/claude-opus-5:high`；省略 `@ACCOUNT` 复用本机 `Local` 登录态，省略 `:EFFORT` 取默认档位）。**Virtual Nous** 用短别名（如 `careful`）封装多节点重试图、加权负载均衡与跨 CLI 故障回退链。 |
| **Environment** | 单轮任务读写代码与执行命令的工作目录，支持本地目录、临时隔离目录，或通过 `-e ROLE=BACKEND[@RUNTIME][/WORKDIR]` 映射至远端主机与容器。 |
| **Runtime** | 预先保存并通过健康检查的计算节点配置，覆盖本机（`This machine`）、`SSH`、`Docker`、`Docker Swarm`、`Apple container` 与 `Slurm` 集群，支持按角色限定 CPU、GPU 与内存配额。 |
| **Daemon** | 每台机器每用户唯一的后台守护进程，统一托管全部 `Epic` 与 `Chat`；关闭终端或桌面窗口不影响后台长程任务推进。 |
| **Outworlder** | 将 Human 声明为 Flow 内部的标准一等角色，支持推送富文本、`Diff`、表格、图像与图表，并按 Pydantic `output_schema` 渲染结构化审批表单；无人值守时按 `away` 默认值安全降级（详见[第五章](/chapters/05-human-in-the-loop)）。 |
| **Ai-chan** | 面向 `Daemon` 的内置操作员 Agent，支持用自然语言查询各 `Epic` 进展、调阅轨迹，或在显式授权的作用域内启停与纠偏任务（详见[第五章](/chapters/05-human-in-the-loop)）。 |
| **四类前端** | 接入同一 `Daemon` 的终端界面（`hmz`）、桌面端（**Humanize Desktop**）、网页端（`hmz web`）与脚本命令行（`hmz exec` / `hmz ai`），支持多端同时附着同一场 `Epic`。 |

其中，**逻辑角色与 `Nous` 解耦**直接解决了长跑中最棘手的接口限流问题。Flow 代码只需声明 `actor`、`reviewer` 等抽象角色；遇到厂商 429 限流或超时，无需改动任何业务代码，直接在命令行配置一条 Virtual Nous 回退链即可：

```sh
# 扫描本机可用模型，配置重试参数与跨 CLI 故障回退图
hmz nous list --concrete
hmz nous set claude/claude-opus-5:high --tries 3 --timeout 600
hmz nous set careful --graph codex/gpt-5.6-sol --graph claude/claude-opus-5:high

# 运行 RLAR（Ralph Loop with Agent Review，将 RLCR 泛化为任意 Nous 独立审查）
hmz exec -f rlar \
  -a actor=careful,reviewer=claude/claude-opus-5:high \
  -p budget.cost=5 \
  "Add a discount code to checkout"
```

（`hmz nous` 子命令尚未进入 `v0.3.0` 发布版，需使用 `main` 分支上更新的构建。）

当 `codex` 触发限流时，守护进程自动按退避策略等待，必要时将当前回合无缝切换至 `claude` 续跑，并将每次切换完整写入审计日志。同时，受限角色启动时均由操作系统级 `Fence` 沙箱包裹整棵进程树；多任务并发运行时，也可直接通过 `hmz ai new "今天哪些 epic 失败了？" --wait` 唤起默认只读的 `Ai-chan` 汇总全局状态。

## 从 118 个胶水文件到 7 个文件

从插件脚本外壳迁移至原生异步 Python 运行时带来的复杂度下降，可以通过同一套 Humanize 1.0 工作流在新旧仓库中的对照直观衡量：

| 对比维度 | 旧版 `PolyArch/humanize` | 新版 `humanfia/humanize1-flow` |
| --- | --- | --- |
| 文件总数 | **118 个文件** | **7 个文件**（缩减 **94%**） |
| 详细构成 | 14 个 hook、22 个脚本、64 个 prompt 模板、6 个 skills、5 个命令、4 个 agents 配置、2 个配置文件 | **1 个 Python Flow 文件 + 6 个 prompt 模板** |
| 代表脚本体量 | `setup-rlcr-loop.sh` **1,541 行**、`loop-codex-stop-hook.sh` **2,221 行** | 全部编排、轮次控制与门控逻辑收拢进同一份异步 Python 文件 |
| 拦截与状态机制 | `bash` + `jq` + JSON 状态文件 + 正则提取 + 环境变量 + 进程信号跨进程拼装 | 原生 Python 运行时 API，例如一行 `builder.on_permission_request(guard)` 替代整段 shell hook |

维护过旧版仓库的工程师对那两份数千行的 Shell 脚本记忆犹新：漏掉一处引号转义、macOS 与 Linux 基础命令参数存在细微差异，或者子进程信号未能正确捕获，整夜运行便会在凌晨无声挂起或崩溃。5 月我提交 Coach Mode `PR #159` 时，仅为了在各层计划检查间串联状态文件与退出码，就需要在多份脚本和模板间反复核对。

迁入 `humanfia/humanize1-flow` 后，完整覆盖 `gen-idea`、`gen-plan` 与 `rlcr` 三阶段的流程收敛为 **1 个 Python Flow 加 6 个 Prompt 模板**。原先塞在两千行 Shell Hook 中的权限拦截、轮次计数与终止判定全部回归标准 Python 控制流，读懂一条复杂工作流的时间从半天缩短至十分钟。

![从 118 个胶水文件到 7 个文件的架构减法对比](/figures/03-118-to-7.svg)

*图 3-2：抛弃跨进程 shell 胶水、转向原生异步 Python 编排后，同样的 Humanize 1.0 实现从 118 个文件缩减至 7 个文件。*

::: info 社区故事现场｜从 118 个胶水文件砍到 7 个文件：2.0 换道与 864 周期刷榜之夜
归档 `oh-my-humanize`、把几千行 shell 脚本精简成 7 个文件之后，新运行时明显加快了实验迭代的周转速度。社区成员借着这套新底座，在 Anthropic 性能赛题上把周期数优化到了 864，在 `vliw-challenge` 并列第一的 9 个席位里占了 5 席。[阅读完整故事：17｜从 118 个胶水文件砍到 7 个文件：2.0 换道与 864 周期刷榜之夜 →](/stories/17-from-118-to-7-and-864-cycles)
:::

## 从安装到编写自定义 Flow

### 安装、登录态复用与硬预算护栏

`hmz` 已发布至 PyPI，通过 `uv tool install hmz`（或包含 `dsh`、`kimi` 与 LiteLLM 扩展的 `uv tool install 'hmz[all]'`）即可一键安装，图形界面用户可直接下载 **Humanize Desktop**。截至 `v0.3.0`，`hmz` 原生支持调度 `claude`、`codex`、`cursor-agent`、`agy`、`grok`、`kimi`、`qwen`、`opencode`、`dsh`、`mimo`、`mcode`、`pi`、`omp` 共 **13 款编程 CLI**，直接沿用本机终端已有登录态。

无论通过交互界面（`hmz` / `hmz web` / Desktop）还是无头命令行 `hmz exec` 启动任务，**每一场 `Epic` 都强制要求配置预算护栏**（支持时长 `budget.duration`、费用 `budget.cost` 或输出量 `budget.output_tokens`）：

```sh
hmz exec -f ralph_loop \
  -a agent=claude/claude-opus-5:high \
  -p budget.duration=2h,budget.cost=10 \
  -e workspace=ssh@gpu-box \
  "$(cat TASK.md)"
```

接入 GitHub Actions 或企业内部 CI 时，只需在 Runner 中安装 `hmz` 与目标 CLI、注入凭据并执行带硬预算上限的 `hmz exec`，完成后自动推送分支发起 Pull Request 即可进入合并门控。

### 复用 `Flowverse` 精确锁版本生态

官方与社区沉淀的可复用工作流统一索引在 [humanfia/flowverse](https://github.com/humanfia/flowverse) 中：

| 类别 | 代表 Flow | 核心机制 |
| --- | --- | --- |
| **官方基础 Flow** | `ralph_loop`、`stateful_ralph`、`continue_loop`、`goal`、`flame_chase`、`rlar` | 覆盖每轮重置上下文循环、状态保留循环、持续续跑、异构模型交替与通用独立审查 |
| **Humanize 1 三阶段** | `humanize1:gen-idea`、`humanize1:gen-plan`、`humanize1:rlcr` | 按 2.0 规范拆为三段独立 Flow，阶段间经工作区文件交接草案与计划 |
| **Flame-Chase 变体** | `agent_cleanup_ralph_loop`、`agent_cleanup_flame_chase`、`fixed_interrupt`、`parallel_git_pr`、`parallel` | 定期清理膨胀状态、固定时长中断重置上下文防偏航、多路并行与实测 Git PR 门控合入 |
| **元 Flow 与数学证明** | `aot`、`recursive_lean_prover` | 自动编写、冒烟测试并审查新 Flow 的元工作流；递归规划、证明与核验 Lean 定理 |

借鉴 `winget-pkgs` 的治理模式，`Flowverse` 每个版本目录仅存放一份不可变的 `flow.yaml`，将语义化版本严格绑定到源仓库精确 `commit` 哈希（例如 `recursive_lean_prover 0.1.0` 锁定 `6cfb688a...` 并声明 `humanize1` 版本依赖）。除在交互界面安装外，脚本中也可直接通过 `git+https://github.com/humanfia/humanize1-flow@v0.2.0#humanize1:gen-idea` 按引用免安装拉起。

### 二十行异步 Python 自定义 Flow 与企业内聚集成

在项目目录下新建 `.hmz/flows/twice/__init__.py`，二十余行标准异步 Python 即可实现“首轮编码、次轮同会话自审修复”的完整自定义 Flow：

```python
from hmz.flows import (
    Agent,
    AgentCollection,
    EnvCollection,
    FlowContext,
    FlowParams,
    LocalEnv,
    flow,
)


class Params(FlowParams):
    rounds: int = 2


class Agents(AgentCollection):
    builder: Agent


class Envs(EnvCollection):
    workspace: LocalEnv


@flow(agents=Agents, envs=Envs, params=Params)
async def twice(
    task: str, *, agents: Agents, envs: Envs, params: Params, ctx: FlowContext
) -> None:
    builder, workspace = agents["builder"], envs["workspace"]
    session = await builder.spawn()
    await builder.run(task, session=session, env=workspace)
    for _ in range(params.rounds):
        await builder.run(
            "Review your changes, check edge cases, run tests, and fix any issues.",
            session=session,
            env=workspace,
        )
```

保存后无需编译或重启守护进程，即可通过 `hmz exec -f @local/twice -p rounds=3 ...` 直接调用；若命令行误写为 `-p round=3`，Pydantic 会在任务启动前立即拦截报错，避免带着错误配置空耗预算。

这种“标准 Python 即工作流”的设计在企业存量系统对接上同样省去了外围胶水层。11 月 13 日 MFCP 分享现场，刘恺问及企业既有确定性 Code Review 控制器（需读写内部数据库与 API）迁移时是否要额外部署中间服务；张子健指出，直接在 Flow 文件中 `import` MySQL 驱动、内部 SDK 与企业 API 客户端即可与异步 Agent 会话并排调用，遇到高危架构变更再通过 `Outworlder` 将 `Diff` 与测试表推送给工程师签字确认，整条链路可完整收拢在同一份 Python Flow 内。

## 四大前沿领域实绩（2026 年 6 至 11 月）

依托这套统一运行时，由朱力耕（Ligeng Zhu）与刘思皓（Sihao Liu）牵头的 Humanfia 跨机构团队（含张子健等约十位核心贡献者）在 2026 年 6 月至 11 月间，于四个前沿领域取得了一系列公开可核验的成果：

| 领域 | 代表项目 / 论文 | 核验核心成绩 |
| --- | --- | --- |
| **数学与形式化证明** | `HOA`、`Humanize-Prover`、`arXiv:2610.13897` | **Lean-Eval** 266/304 登顶（`LeanEval v1` 首发解 30 题第一，归档集 170/171）；**PutnamBench** 100% 全解（672/672，并列官方榜首）；**IMO 2026** 满分 6/6；完成 **Hamilton-Perelman 几何化猜想**证明形式化；首次形式化**四维挂谷猜想（4D Kakeya）**等 8 道 OpenAI 难题 |
| **科学奥赛与学科推理** | `HOA`（`arXiv:2610.13632`） | **IOI 2026** 满分 6/6（Codeforces 评测）；**IPhO 2026** 理论 23/23（30.00/30.00，41 子部分无 `sorry` 形式化）；**IChO 2026** 全部 68 个子问全形式化（68/68）；**IBO 2024** 理论满分（100 题 / 400 判定全对）；量子算法与量子信息论双 **100%**；**Physics Cup 80%**、**HLE 63%**、**SuperChem 62.4%** |
| **算子与系统性能** | `KDA`、`QDA`（`arXiv:2611.23388`） | **MLSys 2026 FlashInfer** 全赛道超越人类 SOTA（Full-Agent 赛道 MoE 第 1、DSA 第 2、GDN 第 3）；**SOLExecBench L1** 登顶并产出 **71 个榜首算子**；**MSA Prefill** 最高加速 **14×**、**VAE 解码 2.7×**；优化 **40 多个 SGLang 算子**并修复 **cuDNN** 隐蔽缺陷；11 月 18 日开源 **QDA** 量化配方设计系统 |
| **机器学习工程** | `HMA`（`arXiv:2610.13494`） | **MLE-bench**（75 题，6 小时预算）获 **78.2% 夺牌率**（五种对比方案第一）与 **53.8% 金牌率**，**90.7%** 任务超越人类选手中位数；前身在 **39 场真实 Kaggle 竞赛**中 **3 次进入最终榜前 5** |

横向拆解四份成绩单，可以提炼出四条清晰的工程启示：

**第一，客观内核裁判让形式化长程循环彻底告别幻觉，竞争焦点随之转向单题成本。** Lean 4 编译器天然具备零幻觉的确定性验收能力，使“Worker 编写证明 → Lean 与 Comparator 校验 → 独立 Reviewer 调用证明审计工具 AXLE 裁决”能够持续数日稳定运转。当完整 PutnamBench 672 题被四支团队并列全解后，竞争重心已从“能否证出”转向单题证明成本（Humanfia 均值约 $44.50/题，已有团队借低价模型混排将单题成本压低一个量级），促使 Flow 设计将 Token 效率列为一等指标。

**第二，双关卡独立审查有效弥合了单会话过早松懈造成的损耗。** 在 IChO 2026 全部 68 道理论子问形式化中，直接运行原生 `/goal` 时，`GPT-5.6 Sol` 与 `Kimi K3` 分别仅通过 32 题与 31 题；放入包含形式化规约审查与证明审查双关卡的 Humanize Flow 后，两款模型均在不修改任何模型参数的前提下达成 **68/68** 全过。

**第三，实测反馈循环已从算子竞赛延伸至推理引擎上游与大模型量化配方搜索。** `KDA`（Kernel Design Agents）在 Kimi Delta Attention 上较 FlashKDA 实现最高 2.96× 几何平均加速；合入 SGLang 主线的 NVFP4 GEMM 算子（PR `#36865`）将 Qwen3.5-4B 单并发输出吞吐提升 8.73%，GB10 QSA 解码算子（PR `#36845`）修复长上下文静默算错隐患并提速 2.07×，上游引擎专门为此注册了 `KernelBackend.KDA` 溯源标识。11 月 18 日开源的 [humanfia/qda](https://github.com/humanfia/qda)（Quantization Design Agents）将同一回路拓展至 3/4-bit 量化：Agent 搜索配方、QDA 分钟级构建并在隔离留出集上评测 KL 散度与长文本防复读，直接产出原版 `vLLM` 与 `llama.cpp` 免改代码即可加载的权重，在四款推理模型上较最强公开配方平均提升 0.9 至 2.2 个百分点，GLM-5.3-Flash 的 NVFP4 权重保留了 98.3% 的 FP8 精度（对比厂商最佳 96.9%），双 H100 上 GPTQ 构建速度较 `llm-compressor 0.15` 提升 2.95× 至 10.69×。

**第四，保留磁盘工作区产物并主动清空旧上下文，显著优于硬撑超长单会话。** `HMA`（Humanize MLE Agents）在 6 小时预算与共享工作区内让异构模型轮流上场，每轮最多完成 5 次有效提交便强制终止当前会话：代码、训练权重与候选提交保留在磁盘上，冗长的历史对话彻底清空，交由下一位干净会话继续迭代，从而以 **78.2%** 的夺牌率大幅超越单模型连续长跑。

四个差异悬殊的领域在同一套运行时上取得突破，引出了一个更本质的方法学追问：这些高效工作流背后，是否存在可跨领域迁移、可通过受控消融定量验证的普遍规律？接下来在[第四章｜Flow 科学](/chapters/04-flow-science)中展开实证解答。

::: details 史料边界与延伸阅读
1. **仓库与版本时间线**：`humanfia/humanize` 建仓于 2026-07-24（Apache-2.0），`v0.1.0` 发布于 2026-10-10，`v0.2.0` 发布于 2026-10-17，`v0.3.0` 发布于 2026-11-22；`humanfia/flowverse` 建仓于 2026-08-12；`humanfia/qda` 开源于 2026-11-18。
2. **评测标准与自报数据说明**：
   - 科学奥赛（IPhO 2026、IChO 2026、IBO 2024、量子信息论）成绩来自 Humanfia 公开仓库依据官方评分细则、标准答案或 Lean 4 内核及自动化语义审查所作的评测（IOI 2026 由 Codeforces 评测），非官方奥赛评委会现场裁定。
   - **Lean-Eval** 榜单于 2026 年 8 月将题目拆分为冻结的 `LeanEval v1`（128 题，Humanfia 首发解 30 题第一、总解题 79 题）与 `Archive`（171 题，170/171 并列第一）；后随题库扩展，跨范围累计通过数在 10 至 11 月报告中达到 266/304。
   - **PutnamBench** 672/672 对应官方榜单 `lean-wsolution`（提供答案）列，经 `trishullab/PutnamBench#350`（2026-09-01 合并）收录，与 Aleph Prover、NEAR AI、Forall 并列榜首；Humanfia 报告均值约 $44.50/题。
   - **HMA** 在 MLE-bench 上的 78.2% 夺牌率与 53.8% 金牌率来自 `humanfia/hma` 与 `arXiv:2610.13494` 自报实验结果。
   - **SGLang 算子**：截至 2026 年 10 月 1 日官方博客记录 6 笔核心 KDA PR 合入 SGLang 主线（另有一笔 `Flash-KMeans` PR 合入次日回滚）；至 11 月 13 日 MFCP 分享时累计优化规模达 40 多个 SGLang 算子。
3. **关键源码与文档参考**：概念与命令语法核对自 `humanfia/humanize/docs/user/concepts.md`、`nous.md`、`outworlder.md`、`ai-chan.md`、`runtimes.md`、`sandbox.md` 与 `docs/tutorials/first-flow.md`；完整仓库与系列论文索引见[附录 A｜论文与仓库索引](/appendix/a-resources)与[附录 B｜史料核查与勘误](/appendix/b-errata-and-archive)。
:::
