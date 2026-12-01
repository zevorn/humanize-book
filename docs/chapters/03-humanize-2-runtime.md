# Humanize 2.0 运行时

接连放弃自造 DSL 和自研终端 Agent 之后，2026 年 7 月 24 日建仓的 [humanfia/humanize](https://github.com/humanfia/humanize)（命令名 `hmz`，采用 Apache-2.0 协议）走上了一条很克制的工程路线。这个仓库由张子健（Zijian Zhang）主导核心代码实现，刘思皓（Sihao Liu）、朱力耕（Ligeng Zhu）以及社区贡献者共同参与。项目推进节奏比较稳定：10 月 10 日发布 `v0.1.0`，10 月 17 日推出 `v0.2.0`，到 11 月 22 日的 `v0.3.0` 时，已经补齐了 `Outworlder`、`Ai-chan`、网页端与桌面端等主要能力。

## 三层架构与黑箱原生 CLI 原则

从结构上看，Humanize 2.0 把一次复杂长程 Coding 任务的运行拆成了三个职责清楚的层次：

1. **模型层（Model Layer）**：负责底层推理与 Token 供应，涵盖 OpenAI（`GPT-6 Astra`、`GPT-5.6 Sol`）、Anthropic（`Claude Fable 5.1`、`Claude Opus 5`），以及通过官方接口、OpenRouter 或 LiteLLM 接入的 `Kimi K3`、`DeepSeek-V4 Pro`、`GLM-5.3` 等模型。
2. **Harness 与 Flow 运行时层（`hmz`）**：负责从 `Flowverse` 或本地目录加载原生异步 Python Flow，由本机守护进程（`Daemon`）托管 `Epic` 的整个生命周期、预算护栏、模型配置与故障回退，再从外部去调度各个 Agent CLI 节点，并在关键环节把 Human 接入回路。
3. **环境层（Environment Layer）**：也就是 Agent 实际读写代码、编译构建和运行测试的目录与计算节点，覆盖本机目录、Git Worktree、`SSH` 服务器、`Docker` 容器、`Docker Swarm`、`Apple container` 与 `Slurm` 集群。再配合操作系统级的 `Fence` 沙箱（Linux 上使用 `Landlock + seccomp` 或 `bubblewrap`，macOS 上使用 `Seatbelt`）与 `CogAnchor` 远程执行映射，“Harness 跑在哪”和“代码跑在哪”就能够彼此分开。

![Humanize 2.0 三层架构与核心词表关系图](/figures/03-hmz-architecture.svg)

*图 3-1：四类前端接入统一守护进程，由 `hmz` 运行时将原生异步 Python Flow 调度到底层 13 款原生 CLI 与多种物理或容器环境。*

和市面上很多多 Agent 框架对比，Humanize 2.0 有一个很关键的设计取舍：**不自己重做底层工具调用循环，坚持把每一款厂商的原生 Agent CLI 当作黑箱节点来编排。**

平时看市面上不少框架，常有的现象就是直接调大模型的底层 API，再从零重写文件编辑工具、补丁应用、Bash 终端、上下文压缩和命令审批。但我们在 `h2-dev` 和 `oh-my-humanize` 上接连踩过两轮坑以后，回头把这笔工程账算了一遍，发现坚持调用原生 CLI 背后其实有三个很现实的原因：

- **保留厂商联合训练带来的稳定性**：Anthropic 会围绕 Claude Code 的工具格式、思维节奏和上下文管理专门做后训练，OpenAI 也会围绕 Codex CLI 打磨补丁应用、沙箱和多轮续跑。这就导致同一款模型权重，放进自家官方 CLI 里跑，往往比套在第三方通用工具循环里稳定得多。
- **避免陷入兼容层维护消耗**：模型接口、思维链参数和提示词缓存策略每隔几周就可能调整。如果外围团队自己维护整套底层循环，大量精力很快就会耗在修兼容性上面，腾不出时间去研究跨 Session、跨模型、跨环境的顶层编排和 Flow 规律。
- **自然守住账号合规边界**：直接启动本机已经登录好的官方 CLI，不托管 API Key，也不做 OAuth 反代，从一开始就能避开厂商风控带来的封号隐患。

换句话说，把单个 Agent CLI 当成黑箱封装起来以后，Humanize 2.0 自己的职责边界一下子就清楚了：向上给开发者提供可控的异步 Python 编排原语，向下则把环境隔离、权限约束、限流回退和过程观测做扎实。

## 核心概念词表

为了让不同入口的操作体验保持一致，`hmz` 用十组定义明确的概念把整套系统串了起来。不管你是在桌面端、浏览器、终端 TUI 还是无界面命令行里操作，同一个词对应的都是同一件事：

| 概念 | 准确定义与工程职责 |
| --- | --- |
| **Flow** | 决定向谁提问、按什么顺序执行、何时停止的原生异步 Python 程序。**`hmz` 运行时本体不捆绑任何 Flow**，全部通过 Flowverse 按需安装，或放在项目目录 `.hmz/flows/` 下以 `@local/<flow>` 调用。 |
| **Flowverse** | 以 Git 仓库维护的 Flow 清单索引（官方索引为 `humanfia/flowverse`，建仓于 2026-08-12）。它不存 Flow 源码本体，只通过 `flow.yaml` 把每个语义化版本锁定到源仓库的精确 `commit` 哈希，保证不同机器跑出一致行为。 |
| **Epic** | 一次带预算护栏（时长、费用或输出 Token）的 Flow 完整运行记录。结束后的 `Epic` 不可重新打开；支持断点恢复的 Flow 会启动新 `Epic` 从上一次检查点接着跑。（无 Flow、无预算的单 Agent 对话则叫 `Chat`。） |
| **Nous** | Agent 思考所依托的四元组配置，格式为 `HARNESS[@ACCOUNT]/MODEL[:EFFORT]`（例如 `claude@work/claude-opus-5:high`；省略 `@ACCOUNT` 默认复用本机登录态 `Local`，省略 `:EFFORT` 沿用默认思考档位）。每个 `Nous` 可设重试次数、退避延迟与总超时；**Virtual Nous** 用一个短名（如 `careful`）封装多节点重试图、加权负载均衡（`Shuffle`、`Round robin`、`Least busy`、`Fastest`、`Least used`、`Cheapest`）与跨模型、跨 CLI 的故障回退链。 |
| **Environment** | 单轮任务读写代码与执行命令的工作目录。默认取当前项目目录，也可在桌面端选独立临时目录，或通过 `-e ROLE=BACKEND[@RUNTIME][/WORKDIR]` 映射到远端主机与容器路径。 |
| **Runtime** | 预先保存并检查过的计算节点配置，包括本机（`This machine`）、`SSH` 服务器、`Docker` 容器（临时拉起或接入已有容器）、`Docker Swarm`、`Apple container` 与 `Slurm` 集群；支持按角色限定 CPU、GPU 与内存配额。`Environment` 即某个 `Runtime` 上的目录。 |
| **Daemon** | 每台机器每个用户一个后台守护进程，自动启动并托管所有 `Epic` 与 `Chat`。关掉终端或桌面窗口，长程任务依然在后台继续推进。 |
| **Outworlder** | 将 Human 直接声明为 Flow 内部的标准一等 Agent 角色，支持推送 `Markdown`、`Diff`、`Table`、`Code`、`Image`、`Json`、`Chart` 上下文，并按 Pydantic `output_schema` 一次渲染成完整表单收集结构化决策；在 `hmz exec` 等无人值守场景下自动标记 `away` 并按字段默认值安全回退（详见[第五章](/chapters/05-human-in-the-loop)）。 |
| **Ai-chan** | 面向 `Daemon` 的操作员 Agent（Operator Agent），让用户用自然语言追问各 `Epic` 进展、翻阅日志轨迹，或在授权范围内启动、纠偏和终止任务。会话创建时锁定两档权限预设（`Read only` / `Full access`）与三级作用域（`Daemon` / `Workspace` / `Epic`），由守护进程逐条核验越权调用。 |
| **四类前端** | 共同接入同一个 `Daemon` 的四种交互面：终端界面（TUI，`hmz`）、桌面应用（**Humanize Desktop**）、浏览器页面（`hmz web`）和脚本命令行（CLI，`hmz exec` / `hmz ai`）。多个前端可以同时附着观察和接管同一场 `Epic`。 |

这组设计里，**Agent Role 与 Nous 的分离**在跑长程任务时特别实用。写 Flow 的时候，你只需要声明逻辑角色（比如 `actor` 和 `reviewer`）。而在实际跑任务的过程中，我们常会遇到某个厂商接口突然限流（429）或者超时的情况；如果模型配置硬写在代码里，排查和改起来就很麻烦。把角色和 `Nous` 分开之后，直接用命令行配一条 Virtual Nous 顶上就行，Flow 源码连一个字符都不用改：

```sh
# 扫描本机所有已装 CLI 支持的模型，配置重试与跨 CLI 回退链
hmz nous list --concrete
hmz nous set claude/claude-opus-5:high --tries 3 --timeout 600
hmz nous set careful --graph codex/gpt-5.6-sol --graph claude/claude-opus-5:high

# 运行 Flow 时直接把角色绑定到 Virtual Nous
hmz exec -f rlar \
  -a actor=careful,reviewer=claude/claude-opus-5:high \
  -p budget.cost=5 \
  "Add a discount code to checkout"
```

（`hmz nous` 子命令尚未进入 `v0.3.0` 发布版，需使用 `main` 分支上更新的构建。）

这样配置之后，Codex 一旦触发限流，守护进程就会按退避策略等待，并在必要时把当前回合平滑切到 Claude Code 接着跑，同时在日志里记清楚每一次切换。

另外还有两处偏生产环境的细节也很有帮助。第一是沙箱隔离：所有受限权限的角色在启动时都会由操作系统级 `Fence` 沙箱包住整棵进程树（Linux 默认优先用 `Landlock + seccomp`，环境不支持时退回 `bubblewrap`；macOS 则走 `Seatbelt`）。如果 Flow 里给某个角色声明了 `network=False`，本地代理就只会放行对应模型和登录态的主机，即便 Agent 在里面试图用 `curl` 访问外网或拉取第三方依赖，也会直接返回 `403`。第二是多任务观测：当你后台同时跑着好几个 `Epic` 时，不用挨个切窗口翻日志，可以从桌面端侧边栏、终端 `/ai` 或者命令行 `hmz ai new "今天哪些 epic 失败了？" --wait` 调出 `Ai-chan`。默认 `Read only` 权限下，她只负责查状态、读轨迹、整理摘要；只有在显式切到 `Full access` 并限定作用域之后，守护进程才会放行启动、纠偏或终止这类写操作。

## 从 118 个胶水文件到 7 个文件

从早期的插件脚本外壳切换到原生异步 Python 运行时，工程复杂度究竟降了多少？我们把同一套 Humanize 1.0 工作流放在新旧两个仓库下并排对比，差距非常直观：

| 对比维度 | 旧版 `PolyArch/humanize` | 新版 `humanfia/humanize1-flow` |
| --- | --- | --- |
| 文件总数 | **118 个文件** | **7 个文件**（减少了 **94%**） |
| 详细构成 | 14 个 hook、22 个脚本、64 个 prompt 模板、6 个 skills、5 个命令、4 个 agents 配置、2 个配置文件 | **1 个 Python Flow 文件 + 6 个 prompt 模板** |
| 代表脚本体量 | `setup-rlcr-loop.sh` **1,541 行**、`loop-codex-stop-hook.sh` **2,221 行** | 全部编排、轮次控制与门控逻辑收拢进同一份异步 Python 文件 |
| 拦截与状态机制 | `bash` + `jq` + JSON 状态文件 + 正则提取 + 环境变量 + 进程信号跨进程拼装 | 原生 Python 运行时 API，例如一行 `builder.on_permission_request(guard)` 替代整段 shell hook |

维护过旧版 `PolyArch/humanize` 的工程师，对那两份几千行的 shell 脚本都深有体会。在这个过程中，常有的现象就是少写一个引号转义、macOS 和 Linux 下某个基础命令的参数略有差别，或者子进程信号没接稳，整条夜班循环就可能在凌晨三点悄悄挂起或崩溃。5 月我提交 Coach Mode `PR #159` 时，光是为了在各层计划检查之间串联状态文件与退出码，就得在好几个脚本和提示词模板之间反复对照修改。

迁到 Humanize 2.0 的 `humanfia/humanize1-flow` 之后，同样涵盖 `gen-idea`、`gen-plan` 与 `rlcr` 三阶段的完整流程，缩减到了 **1 个 Python Flow 加 6 个 prompt 文件**。原本塞在两千行 shell hook 里的权限拦截、轮次计数、结果校验和停止条件，全都回到了标准的 Python 控制流，再配合一行 API 注册（例如 `builder.on_permission_request(guard)`）就能说清楚。这样一来，代码本身就是工作流，看懂一条复杂 Flow 的时间从半天缩短到了十分钟左右。

![从 118 个胶水文件到 7 个文件的架构减法对比](/figures/03-118-to-7.svg)

*图 3-2：抛弃跨进程 shell 胶水、转向原生异步 Python 编排后，同样的 Humanize 1.0 实现从 118 个文件缩减至 7 个文件。*

::: info 社区故事现场｜从 118 个胶水文件砍到 7 个文件：2.0 换道与 864 周期刷榜之夜
归档 `oh-my-humanize`、把几千行 shell 脚本精简成 7 个文件之后，新运行时明显加快了实验迭代的周转速度。社区成员借着这套新底座，在 Anthropic 性能赛题上把周期数优化到了 864，在 `vliw-challenge` 并列第一的 9 个席位里占了 5 席。[阅读完整故事：从 118 个胶水文件砍到 7 个文件：2.0 换道与 864 周期刷榜之夜 →](/stories/17-from-118-to-7-and-864-cycles)
:::

## 五步实战上手

理清了架构和核心概念之后，熟悉这套工具最快的方式就是自己动手跑通一遍。从安装到写出并运行第一条自定义 Flow，整体只需要五个步骤。

### 第一步：安装与原生登录态复用

`hmz` 已经发布到 PyPI，用 `uv` 一条命令就能装好：

```sh
# 安装核心命令行与守护进程
uv tool install hmz

# 如需同时安装 DeepSeek Harness (dsh)、Kimi Code (kimi) 与 LiteLLM 后端扩展
uv tool install 'hmz[all]'
```

习惯用图形界面的开发者，也可以直接去 `humanfia/humanize` 的 GitHub Releases 页面下载 **Humanize Desktop**。

截至 `v0.3.0`，`hmz` 原生支持驱动 **13 款编程 Agent CLI**：`claude`、`codex`、`cursor-agent`、`agy`、`grok`、`kimi`、`qwen`、`opencode`、`dsh`、`mimo`、`mcode`、`pi` 和 `omp`。平时你在终端里怎么登录这些工具，装好 `hmz` 以后照旧使用就行：运行时不托管 API Key，也不劫持登录态，不用来回拷贝密钥，也能避免触发账号风控。

### 第二步：交互式首次运行与预算护栏

进入项目根目录，敲下 `hmz` 就能打开终端交互界面；也可以用 `hmz web` 打开浏览器界面，或者直接启动 **Humanize Desktop**。这三套界面背后接的是同一个后台 `Daemon`，表单结构和操作方式保持一致：

1. 在终端输入 `/flow`，选择一条已经安装好的工作流（比如 `ralph_loop`）；
2. 为工作流里声明的各个角色指定对应的 `Nous`（例如 `claude/claude-opus-5:high`）；
3. **先设好预算护栏**，比如给一个 `20m` 时长和 `$0.50` 费用上限。每一场 `Epic` 都强制带有预算参数，这是跑长程自动化任务时成本最低的安全措施；
4. 保存配置，输入任务目标后回车启动。任务会在守护进程里持续运行；如果想中途停下来，连按两次 `Ctrl+C` 即可，随后直接用 `git diff` 逐行检查工作区的改动。

### 第三步：无人值守与 CI 集成

等到要批量跑消融实验、跑夜间任务或者对接 CI 流水线时，直接切到无界面的 `hmz exec` 命令会更方便：

```sh
hmz exec -f ralph_loop \
  -a agent=claude/claude-opus-5:high \
  -p budget.duration=2h,budget.cost=10 \
  "$(cat TASK.md)"
```

如果任务需要放到远端 GPU 机器或者容器里执行，再加一个 `-e ROLE=BACKEND[@RUNTIME][/WORKDIR]` 参数指定目标环境就行（例如 `-e workspace=ssh@gpu-box` 或 `-e workspace=docker@sandbox`）。这套无头模式既方便写进 `cron` 做定时巡检，也适合让本机的总控 Agent 通过 SSH 到多台机器上批量拉起实验。把它接入 GitHub Actions 或企业内部 CI 同样遵循标准四步：

1. 在 CI Runner 中安装 `hmz` 与目标原生 Agent CLI；
2. 从 CI Secret 注入运行所需的账号或 API 凭据；
3. 执行带严格时长与费用预算上限的 `hmz exec` 命令；
4. 推送变更分支并自动发起 Pull Request，进入 Human 或自动化合并门控。

### 第四步：复用 `Flowverse` 生态

写和运行 Flow 的门槛降下来之后，官方与社区陆续整理出一批可以直接复用的工作流，统一索引在 [humanfia/flowverse](https://github.com/humanfia/flowverse) 里：

| 类别 | 代表 Flow | 核心机制 |
| --- | --- | --- |
| **官方基础 Flow** | `ralph_loop`、`stateful_ralph`、`continue_loop`、`goal`、`flame_chase`、`rlar` | 覆盖每轮重置上下文循环、状态保留循环、持续续跑、异构模型交替与独立审查 |
| **Humanize 1 三阶段** | `humanize1:gen-idea`、`humanize1:gen-plan`、`humanize1:rlcr` | 按 2.0 规范拆分为三段独立 Flow，阶段间经由项目工作区文件交接草案与计划 |
| **Flame-Chase 变体** | `agent_cleanup_ralph_loop`、`agent_cleanup_flame_chase`、`fixed_interrupt`、`parallel_git_pr`、`parallel` | 定期清理工作区膨胀状态、固定时长强行打断重置上下文防跑偏、多路并行与 Git PR 实测门控合入 |
| **元 Flow 与数学证明** | `aot`、`recursive_lean_prover` | 用 Flow 编写、冒烟测试并审查新 Flow 的元工作流；递归规划、证明、比对与审查 Lean 定理 |

从包管理方式上看，`Flowverse` 借鉴了 `winget-pkgs` 的清单治理思路：索引仓库本身不存放 Flow 源码，每个版本目录下只放一份不可变的 `flow.yaml`，把语义化版本精确绑定到源仓库的 `commit` 哈希上。后续要修改逻辑只能发新版本，不会原地改写历史清单。下面是 `recursive_lean_prover` 的真实清单结构：

```yaml
name: recursive_lean_prover
version: 0.1.0
description: Recursively plan, prove, compare, review and catalogue Lean theorems.
repo: humanfia/recursive-lean-prover-flow
ref: v0.1.0
commit: 6cfb688a5a38b51965b641fed8ad7aa063ae197f
subdir: recursive_lean_prover
license: Apache-2.0
dependencies:
  humanize1: ">=0.1.0,<0.2.0"
```

平时在 `hmz` 里打开 `/flow` → `Install more…` 就能浏览安装。如果只是想临时试用，或者在脚本里固定到某个具体版本，连安装步骤都可以省掉，直接通过 `git+https://...` 按 ref 拉起：

```sh
hmz exec \
  -f "git+https://github.com/humanfia/humanize1-flow@v0.2.0#humanize1:gen-idea" \
  -a drafter=claude/claude-opus-5:high \
  -p budget.duration=30m \
  "Design a lock-free ring buffer for the telemetry pipeline"
```

### 第五步：编写自己的 Flow

如果你想按自己团队的习惯写一条自定义 Flow，只需要在项目目录下新建 `.hmz/flows/twice/__init__.py`。下面这二十多行标准异步 Python 代码，就实现了一个“第一轮写代码、第二轮在同一会话里自审并修复”的完整工作流 `twice`：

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


class Agents(AgentCollection):
    builder: Agent


class Envs(EnvCollection):
    workspace: LocalEnv


@flow(agents=Agents, envs=Envs, params=FlowParams)
async def twice(
    task: str, *, agents: Agents, envs: Envs, params: FlowParams, ctx: FlowContext
) -> None:
    """Implement the task, then review and fix it in the same session."""
    builder = agents["builder"]
    workspace = envs["workspace"]
    session = await builder.spawn()
    await builder.run(task, session=session, env=workspace)
    await builder.run(
        "Now review what you just did. Check edge cases, run tests, and fix any issues.",
        session=session,
        env=workspace,
    )
```

文件保存以后会立刻生效，不需要编译，也不用重启守护进程，命令行和桌面端的下拉菜单都会直接识别出 `@local/twice`：

```sh
hmz exec -f @local/twice \
  -a builder=claude/claude-opus-5:high \
  -p budget.duration=15m \
  "Add exponential backoff to the webhook dispatcher"
```

更进一步说，如果希望审查轮数可以在运行时配置，只需要继承 `FlowParams` 声明类型化参数并放进循环里：

```python
class Params(FlowParams):
    rounds: int = 2
```

接着把装饰器和函数签名里的 `FlowParams` 换成 `Params`，第二段改成 `for _ in range(params.rounds):`，运行时用 `-p rounds=3` 传参就可以了。这里面还有一个很省心的细节：如果敲命令时不小心少写了一个字母，打成了 `-p round=3`，Pydantic 会在任务真正启动之前就报错拦下来，避免带着错误参数白白消耗预算。除了时长和费用，预算护栏同样支持按输出 Token 精确截断（例如 `-p budget.output_tokens=20000`），这在做自动化回归或者控制批处理开销时很实用。

说到实际企业环境里的对接，11 月 13 日 MFCP 分享现场，刘恺问起过一个一线研发团队普遍关心的问题：“公司里已经有一套确定性的 Code Review 控制器，需要连数据库和内部 API，迁到 Humanize 上是不是还得在外面另搭一层胶水服务？”张子健的回答很直接：**Flow 本质上就是一份普通的 Python 文件**，MySQL 驱动、内部 SDK、企业 API 直接 `import` 进来照常调用就行，Agent 会话和环境在里面就是标准的异步函数调用，整个审查流程可以直接收在同一个 Flow 里运行。反过来，如果在提交代码前或者架构分叉的地方需要 Human 工程师亲自确认，只要在 `AgentCollection` 里加一个 `human: Outworlder` 角色，把 `git diff` 放进 `Diff(patch=...)` 连同测试结果表一起推给用户确认即可，不用再切到另一套独立的审批系统。

## 四大前沿领域实绩（2026 年 6 至 11 月）

构建、修改和验证一条 Flow 的成本降下来之后，由朱力耕（Ligeng Zhu）和刘思皓（Sihao Liu）牵头组建的 Humanfia 跨机构团队（包括张子健在内约十位核心贡献者），在 2026 年 6 月到 11 月这五个月里，用同一套运行时平台在四个前沿领域做出了一批实打实的成绩：

| 领域 | 代表项目 / 论文 | 核验核心成绩 |
| --- | --- | --- |
| **数学与形式化证明** | `HOA`、`Humanize-Prover`、`arXiv:2610.13897` | **Lean-Eval** 266/304 登顶（LeanEval v1 首发解 30 题第一，归档集 170/171）；**PutnamBench** 100% 全解（672/672，并列官方榜首）；**IMO 2026** 满分 6/6；完成 **Hamilton-Perelman 几何化猜想**证明形式化；首次形式化**四维挂谷猜想（4D Kakeya）**等 8 道 OpenAI 难题 |
| **科学奥赛与学科推理** | `HOA`（`arXiv:2610.13632`） | **IOI 2026** 满分 6/6（Codeforces 评测）；**IPhO 2026** 理论 23/23（30.00/30.00，41 子部分完成无 `sorry` 形式化）；**IChO 2026** 全部 68 个子问全形式化（68/68）；**IBO 2024** 理论满分（100 题 / 400 判定全对）；量子算法与量子信息论双 **100%**；**Physics Cup 80%**、**HLE 63%**、**SuperChem 62.4%** |
| **算子与系统性能** | `KDA`、`QDA`（`arXiv:2611.23388`） | **MLSys 2026 FlashInfer** 全赛道超越 Human SOTA（Full-Agent 赛道 MoE 第 1、DSA 第 2、GDN 第 3）；**SOLExecBench L1** 登顶并产出 **71 个榜首算子**；**MSA Prefill** 最高加速 **14×**、**VAE 解码 2.7×**；优化 **40 多个 SGLang 算子**并修掉 **cuDNN** 隐蔽 Bug；11 月 18 日开源 **QDA** 大模型量化配方设计系统 |
| **机器学习工程** | `HMA`（`arXiv:2610.13494`） | **MLE-bench**（75 题，6 小时预算）获 **78.2% 夺牌率**（五种对比方案第一）与 **53.8% 金牌率**，**90.7%** 任务超越 Human 中位数；6 组模型组合相比各自单 Agent 均值平均高出 **6.4 个百分点**；前身在 **39 场真实 Kaggle 竞赛**中 **3 次进入最终榜前 5** |

把这四张成绩单拆开来看，背后其实能总结出四条很有启发性的工程观察。

**第一，在数学与形式化证明上，客观内核裁判让长程循环真正跑得稳，但下一阶段的竞争已经转向成本。** Lean 4 编译器本身就是一个不会产生幻觉的确定性验收器，所以 Worker 负责写证明、Lean 和 Comparator 负责核验、独立 Reviewer 调用 AXLE 负责裁定这套循环能够放心持续跑下去。Humanfia 团队在 PutnamBench 50 题上做过一组很清楚的三层对照：固定同一款 GPT 模型，裸调 API 只解出 **2 题**；装进带 Shell 和编译器的厂商 CLI 后解出 **18 题**；再把同一个 CLI 放进 Humanize Flow 里运行，解出了全部 **50/50**。而在完整 PutnamBench 672 题被四支团队并列全解之后，团队也很坦诚地提到，接下来的竞争重点已经转向单题证明成本（Humanfia 均值 $44.50/题，已有对手通过更便宜的模型组合把单题成本压低了一个量级），这反过来也促使 Flow 设计把 Token 效率当成一等目标来考虑。

**第二，在科学奥赛与学科推理上，独立审查能有效补住单会话里的松懈损耗。** 以 IChO 2026 的 68 道理论子问形式化为例，如果直接跑原生 `/goal`，`GPT-5.6 Sol` 只通过了 32 题，`Kimi K3` 只通过了 31 题；套上带形式化审查与证明审查双关卡的 Humanize 循环之后，两款模型都走到了 **68/68**。Flow 并没有改动模型的任何参数，它解决的是单会话里模型容易过早放弃或者草草收尾的问题。

**第三，在算子与系统性能上，实测反馈回路从竞赛场景一直延伸到了推理引擎上游和量化配方设计。** `KDA`（Kernel Design Agents）把真实硬件的编译与性能反馈接进优化循环后，在 Kimi Delta Attention 上相比 FlashKDA 获得了最高 2.96× 的几何平均加速。合入 SGLang 主线的 NVFP4 GEMM 算子（PR `#36865`）把 Qwen3.5-4B 的单并发输出吞吐提升了 8.73%；另一笔 GB10 QSA 解码算子（PR `#36845`）还修掉了长上下文下静默算错的隐患，同时提速 2.07×，并在引擎里注册了 `KernelBackend.KDA` 溯源标记。11 月 18 日开源的 [humanfia/qda](https://github.com/humanfia/qda)（Quantization Design Agents）又把同一套循环搬到了大模型 3/4-bit 量化领域：Agent 提出量化配方组合，QDA 在几分钟内构建完成，再用 Agent 不可见的留出提示词集测 KL 散度，并做长生成防复读检验，最终产出原版 `vLLM` 和 `llama.cpp` 无需修改代码就能直接加载的权重。论文报告其在四款推理模型上平均比最强公开配方高出 0.9 到 2.2 个百分点，GLM-5.3-Flash 的 NVFP4 权重保住了 98.3% 的 FP8 精度（对比厂商最佳 96.9%），双 H100 上的 GPTQ 构建速度比 `llm-compressor 0.15` 快 2.95× 至 10.69×。

**第四，在机器学习工程上，保留磁盘产物、主动清空旧上下文往往比硬撑长会话效果更好。** `HMA`（Humanize MLE Agents）的思路很简洁，但第一眼看过去有点反直觉：在 6 小时统一预算和共享工作区里，让 `Claude Opus 5` 和 `GPT-5.6-sol` 轮流上场，每轮最多拿到 5 次有效提交就立即结束当前会话。所有代码、训练好的模型和候选提交都留在磁盘上，但旧会话里越积越长的推理历史全部清掉，下一位选手带着干净上下文接着优化，最后 15 分钟统一择优。正是靠“上下文刷新”加上“异构探索风格互补”这两层作用，这套方案拿到了 **78.2%** 的夺牌率，明显高出两款模型各自单跑 6 小时的 **72.4%** 和 **68.0%**。

回头来看，四个差别很大的领域都在同一套运行时上拿到了实实在在的结果。顺着这个现象，大家自然会接着问一个更深的问题：这些效果很好的 Flow，究竟只是碰巧凑效的个案经验，还是背后存在可以定量测量、跨任务迁移的普遍规律？下一章[第四章｜Flow 科学：Agent 的管理学与五大实证规律](/chapters/04-flow-science)，我们就直接看受控消融实验给出的数据答案。

::: details 史料边界与延伸阅读
1. **仓库与版本时间线**：`humanfia/humanize` 建仓于 2026-07-24（Apache-2.0），`v0.1.0` 发布于 2026-10-10，`v0.2.0` 发布于 2026-10-17，`v0.3.0` 发布于 2026-11-22；`humanfia/flowverse` 建仓于 2026-08-12；`humanfia/qda` 开源于 2026-11-18。
2. **评测标准与自报数据说明**：
   - 科学奥赛（IPhO 2026、IChO 2026、IBO 2024、量子信息论）成绩来自 Humanfia 公开仓库依据官方评分细则、标准答案或 Lean 4 内核及自动化语义审查所作的评测（IOI 2026 由 Codeforces 评测），非官方奥赛评委会现场裁定。
   - **Lean-Eval** 榜单于 2026 年 8 月将题目拆分为冻结的 `LeanEval v1`（128 题，Humanfia 首发解 30 题第一、总解题 79 题）与 `Archive`（171 题，170/171 并列第一）；后随题库扩展，跨范围累计通过数在 10 至 11 月报告中达到 266/304。
   - **PutnamBench** 672/672 对应官方榜单 `lean-wsolution`（提供答案）列，经 `trishullab/PutnamBench#350`（2026-09-01 合并）收录，与 Aleph Prover、NEAR AI、Forall 并列榜首；Humanfia 报告均值约 $44.50/题。
   - **HMA** 在 MLE-bench 上的 78.2% 夺牌率与 53.8% 金牌率来自 `humanfia/hma` 与 `arXiv:2610.13494` 自报实验结果。
   - **SGLang 算子**：截至 2026 年 10 月 1 日官方博客记录 6 笔核心 KDA PR 合入 SGLang 主线（另有一笔 `Flash-KMeans` PR 合入次日回滚）；至 11 月 13 日 MFCP 分享时累计优化规模达 40 多个 SGLang 算子。
3. **关键源码与文档参考**：概念与命令语法核对自 `humanfia/humanize/docs/user/concepts.md`、`nous.md`、`outworlder.md`、`ai-chan.md`、`runtimes.md`、`sandbox.md` 与 `docs/tutorials/first-flow.md`；完整仓库与系列论文索引见[附录 A｜论文、仓库与实践资源索引](/appendix/a-resources)与[附录 B｜史料核查与版本勘误表](/appendix/b-errata-and-archive)。
:::
