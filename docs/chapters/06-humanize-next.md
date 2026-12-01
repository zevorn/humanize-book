# 第六章｜Humanize NEXT：迈向大规模可扩展 Flow 基础设施

## 当单机 Flow 被模型吸收之后：迈向 Agent Flow Infra

到了 2026 年下半年，社区里越来越常听到一个很直接的问题：`Claude Fable 5.1`、`Claude Opus 5`、`GPT-5.6 Sol` 和 `GPT-6 Astra` 已经把年初那套许愿式编程（Wishful Coding）流程直接训进了自家模型和官方 Harness 里，以后很多单机上的 Coding 任务，大概给一句 Prompt 就能自己跑通，那 Humanize 还有多大的存在空间？

如果把视野从单台开发机挪到真正的前沿工程上，答案其实非常清楚。单机上两三个 Agent 轮流改代码这件事，确实正在逐步被模型原生能力吸收；但高难度科学发现和超大型工程所需的并发量级，早就跳出了单机能承载的范围。比如 OpenAI 在攻克 Navier-Stokes 方程相关问题时，调度了 **10,000 个 Agent**；Anthropic 在推进费马大定理形式化的时候，也动员了 **1,000 个 Agent**。

回头来看，眼下整个 AI 基础设施圈存在一个很明显的失衡。平时大家一提 AI Infra，聊的基本都是 **Serving Infra**，也就是怎么优化 KV Cache、怎么写更快的 CUDA 算子、怎么把单个模型的推理吞吐尽量做高。可另一个同样关键的层面，目前却几乎还没有公共的工程体系：**当你要同时运行几百、几千甚至上百万个 Agent，让它们在动态演化的任务图里协作、竞速、验证、回滚时，这套 Agent Flow Infra 究竟该怎么建？**

从技术脉络上看，在[第三章](/chapters/03-humanize-2-runtime)完成统一 Python 运行时抽象、在[第四章](/chapters/04-flow-science)验证 Flow 可以作为独立扩展维度之后，**Humanize NEXT** 要做的就是把这条路再往前推进一步：从双 Agent 轮流接力的单机 `Flame-Chase`，转向大规模动态 DAG 协同并发基础设施。

---

## 从 Flow 科学推导出的四大系统级需求

Flow 科学实验总结出的每一条规律，放到系统设计里都会直接转化成对底层运行时的明确需求：

| Flow 科学实证规律 | 底层系统级需求 | Humanize 2.0 / NEXT 现有实现 |
| --- | --- | --- |
| 单会话长程思考预算缩水 29.8% 到 45.0%，重置上下文保留 86.4% | Session 必须足够轻量、用完即弃，进展留在工作区且支持廉价回滚 | `spawn` / `run` 轻量会话、Git worktree 与 `reflink`、`git ref` 快照回滚、只追加日志与检查点续跑 |
| 异构模型交替显著拉高上限，单一模型易陷局部最优 | 统一接口屏蔽异构模型池，内置重试、负载均衡与跨厂商回退链 | 13 款原生 CLI + LiteLLM，四元组 `Nous` 与可编程 `Virtual Nous` 均衡/回退图 |
| AND 拆解与 OR 竞速有效，朴素并行浪费 3 倍以上 Token | 动态 DAG 调度器，支持投机执行、暂停、嵌套预算与即时取消 | Python 原生 `asyncio` 调用树（`gather`、`TaskGroup`）、嵌套预算与上层 DAG 控制器 |
| 并发上去后，编译、测试与内核校验立刻成为吞吐瓶颈 | 运行与验证环境随并发规模横向扩展，按角色硬隔离配额 | `local`、`ssh`、`docker`、`swarm`、`slurm`、`apple-container` 六类 Runtime |

### 轻量、用完即弃的 Session 与廉价回滚

长程对照实验给出的结论很直接：硬拉着一个会话连续跑上十几个小时，单次输出长度会明显缩短，指标曲线也会彻底走平。所以在这个基础上，既然需要高频销毁旧会话、不断重开新会话，那 `spawn` / `run` 的启动开销就必须压得很低，并且把所有有效状态都直接留在代码工作区里。

一旦并发扩大到几十路甚至上百路分支同时试错，直接拷贝整个目录很快就会把磁盘 IO 拖慢。因此 Humanize 在工作区层组合使用了 **Git worktree** 与写时复制文件系统 **reflink**，再配套基于 **`git ref` 的快照与回滚机制**。这样无论哪一条探索分支改坏了指标或者跑偏了方向，都能按 ref 立刻回退，主干不会受到污染。整个 Epic 采用只追加日志来记录事件；如果中途发生异常中断，旧 Epic 会封存为只读，新 Epic 则读取检查点接着往前跑。

### 统一异构 Nous 池与故障回退链

异构模型交替在消融实验里可以领先单一模型四五十个周期，但真放到百级并发的长跑场景里，我们显而易见会遇到一堆运维问题：接口限流、账号额度耗尽、网络偶尔抖动。如果把重试逻辑和切换模型的代码写进每一个 Flow，工作流很快又会被异常处理胶水塞满。

为了把这一层彻底解耦，Humanize 把思考能力抽象成了四元组 **`Nous`**：`HARNESS[@ACCOUNT]/MODEL[:EFFORT]`，覆盖 13 款原生 CLI（`claude`、`codex`、`cursor-agent`、`agy`、`grok`、`kimi`、`qwen`、`opencode`、`dsh`、`mimo`、`mcode`、`pi`、`omp`）与 LiteLLM 网关；再通过 **Virtual Nous** 把多个具体 `Nous` 编排成一张带重试、负载均衡和故障转移边的执行图：

- 每个节点可以单独设置额外重试次数、总时限与退避方式（比如防惊群的 `Exponential with jitter` 带抖动指数退避，或者 `Fibonacci`、`Linear`）；
- `balance` 节点支持按权重分发流量，内置 `Shuffle`、`Round robin`、`Least busy`、`Fastest`、`Least used`、`Cheapest` 六种调度策略；
- 某个节点耗尽重试次数或触发 `throttled` 等故障时，系统会沿边或 `then` 图自动跨 CLI、跨账号、跨模型切换。

```sh
hmz nous set claude/claude-opus-5:high --tries 3 --timeout 600
hmz nous set resilient --graph codex/gpt-5.6-sol --graph claude/claude-opus-5:high
hmz exec -f flame_chase -a first_chaser=resilient,second_chaser=claude/claude-fable-5 \
  -p budget.duration=12h,budget.cost=80 "$(cat TASK.md)"
```

这样一来，Flow 作者只需要面向角色写业务逻辑，上游的抖动与限流全部留在 `Nous` 层内部消化掉。

### 支持 AND/OR 投机取消的动态 DAG 调度

`Parason`（`arXiv:2608.24658`）以及大规模形式化证明实践，都指出了两种互补的并行形态：**AND 并行**是把大目标拆成必需的子任务分头推进；**OR 并行**则是针对同一个节点同时派发多路策略或模型去竞速，谁先通过验证器就算谁胜出。

在这个过程中，Humanize 直接基于 Python 原生异步机制，用 **`asyncio.gather` 与 `asyncio.TaskGroup` 构成动态调用树**，把时长、费用与输出 Token 封装成可嵌套预算，再由上层 DAG 控制器统一管理投机取消和暂停。当同一个节点派发了多路 OR 竞速时，控制器只要收到第一条通过验证器的返回结果，就会立刻向同级的其余任务发出取消信号：对应的子会话随即中止，挂在远端主机或容器里的进程树也会一并清理掉。这就避免了常有的浪费现象，不会出现答案已经出来了、旁边几路还在白白消耗几十美元的情况。

### 横向扩展运行与验证吞吐

当并发跨过几十路之后，代码编译、单元测试、GPU 算子测速以及形式化内核检查，很快就会成为整条流水线的吞吐瓶颈。Humanize 把这些算力节点抽象成了保存在 `~/.config/humanize/settings.toml` 里的 **Runtime**，在命令行里通过 `-e ROLE=BACKEND[@RUNTIME][/WORKDIR]`，就能把任意角色的目录绑定到远端机器、容器或集群上，原生支持六类后端：

| Runtime 后端 | 标识符 | 资源形态与生命周期 |
| --- | --- | --- |
| 本机 | `This machine` | 内置默认，直接使用本机目录与进程 |
| SSH 主机 | `ssh` | 自动下发辅助程序至远端主机，支持直接导入 `~/.ssh/config` |
| Docker 容器 | `docker` | 按运行拉起独立容器并挂载工作目录、结束即清；也支持附着已有容器 |
| Docker Swarm | `swarm` | 以单任务服务调度至集群空闲节点，结束后销毁 |
| Apple 容器 | `apple-container` | 在 macOS 上通过 Apple `container` 工具拉起轻量 Linux 虚拟机，结束即删 |
| Slurm 集群 | `slurm` | 用 `sbatch` 提交单节点任务（支持 `srun` 或 `tcp`），结束自动 `scancel` |

每个 Runtime 都支持配置 `CPUs`、`Memory, GiB`、`GPUs`、`GPU memory, GiB` 以及并发上限（`Max containers` / `Max tasks` / `Max jobs`），方便按角色分配配额，也可以配置 `Falls back to` 备用队列（例如主集群排满时自动回退到 `ssh:build-1, docker:sandbox`）。启动前还可以用一键健康检测（`Check`）核对可用核数、显存和节点状态；一旦任务异常退出，系统会自动回收残留容器。

---

## 三大核心底座技术：Exomyth、CogAnchor 与 Fence

当并发量推到将近两百路时，工程上很快会遇到三个很具体的问题：看不清整体耗时卡在哪一层、目标硬件根本装不上编程 CLI、无人值守运行的进程树随时可能越界读写。针对这三件事，Humanize NEXT 构建了三项核心底座技术：**Exomyth**、**CogAnchor** 与 **Fence**。

![Exomyth 四层时间轴火焰图与 CogAnchor 跨环境会话迁移架构](/figures/06-exomyth-coganchor.svg)

*图 6-1：Exomyth 四层时间轴火焰图与 CogAnchor 跨环境会话迁移架构。*

### Exomyth（神话之外）：把 Agent 执行当程序来做 Profiling

张子健在 MFCP 分享上提到，DeepSeek Harness 后来也做了形态相近的可视化追踪器，而 Humanfia 团队做 **Exomyth** 的时间其实早得多。它背后的思路非常朴素：**Agent Flow 的执行过程本身就是一段程序；既然是程序，就可以像传统系统软件一样做系统级性能剖析（Profiling）。**

Exomyth 把从顶层编排一直到操作系统子进程的整条执行链，都放进了同一张四层时间轴里：

`EPIC → SESSION → LANE → SPAN`

顶层的 Flow 与子 Flow 调用排在最上方；往下钻到每个角色（比如构建者 `claude`、审查者 `codex`），`session`、`turn`、模型思考（`llm`）、工具调用（`tool`，如 `Bash`、`Edit`）与事件（`message`、`event`）按类别着色展开；再继续往下钻，工具内部拉起的真实 OS 子进程（比如 `pytest -q`、`bench.py` 到底跑了多久、线程卡在哪个阶段）全部落在同一根时间标尺上。

每次运行 Epic 时系统默认会记录基础 Trace，需要深入采样时，只要在 `hmz exec` 后面加上两个只读旁路开关就行（采样属于旁路观测，绝不会导致 Epic 失败）：

```sh
hmz exec -f rlar \
  -a actor=claude/claude-opus-5:high \
  -a reviewer=codex/gpt-5.6-sol \
  -p budget.output_tokens=200000 \
  --profile-flow --profile-environment \
  "Refactor scheduler and verify full test suite"
```

- `--profile-flow` 以 **1 ms** 周期采样 Flow 的 Python 调用帧（显示为 `python` 进程与 `sample` span）；
- `--profile-environment` 以 **50 ms** 周期采样 Agent 拉起的外部程序及各个线程。

在 Humanize Desktop、`hmz web`（运行中每 2 秒刷新）以及终端界面（监控页按 `ctrl+e`，每 3 秒刷新）里，Exomyth 同时提供 **Timeline（时间轴）**、**Flame（火焰图）** 与 **Slices（切片统计表）** 三个视图。界面支持缩放、平移、框选时间区间汇总 Token 以及按名称检索；火焰图可以按 `Time`、`Tokens in`、`Tokens out`、`Count` 切换度量，支持 `Merge sessions` 与 `Bottom up`；Slices 表会展示最多 200 类 span 的 `Count`、`Total`、`Self`、`Avg`、`P50`、`P95`、`Max` 及输入输出 Token。引擎实测可以流畅渲染 **50,000 个 span**，大规模 Flow 到底卡在哪个环节、哪些环境在空转，打开视图就能查得很清楚。

### CogAnchor（识刻锚）：Hook 接管与跨环境会话迁移

Humanize 2.0 刻意把各家原生 Agent CLI 当作黑箱来调度。但实际做系统工程的时候经常会遇到一种情况：目标代码跑在断网内网机、极简容器或者 FPGA 开发板上，这些机器根本装不下体积沉重的编程 CLI，也不方便存放各家厂商的登录凭据。

**CogAnchor（识刻锚）** 解决的就是 Harness 和执行环境的解耦问题。控制端的 **CogAnchor Hook** 会接管 Agent CLI 的全部操作与观测请求，透明转发给远端机器或容器上运行的轻量 **CogAnchor Worker** 执行，再把结果原样回传给 CLI。模型本身感受不到中间隔着一层网络，交互起来就像直接坐在目标终端前调试一样。

这套机制顺带打开了两种很高频的使用场景：

1. **访问内网与受限硬件**：目标机器不需要安装编程 CLI，也不用保存账号凭据，配合按需系统调用镜像、NAT 打洞与 **EasyTier** 组网，跨网段同样可以稳定互联；
2. **单会话跨环境无缝“迁移”**：以 FPGA 工程为例，同一个 Session 可以先锚定到多核大编译机上完成耗时的综合与比特流构建；随后保留全部对话上下文，把锚点无缝切到接有真实 FPGA 开发板的小机器上烧录并采集实测波形；拿到反馈以后再切回大编译机修改重编。整个过程中上下文不会断裂，算力也始终和当前阶段匹配。

### Fence 沙箱与单机 194 并发极限

无人值守长跑不能靠弹窗等 Human 来点确认，权限边界必须由操作系统内核强制执行。**Fence** 沙箱把 Agent CLI 连同它的整棵子进程树（包括 Agent 现场编写并运行的脚本）一并放进内核围栏里：

- **Linux**：优先采用内核级 **`Landlock + seccomp`**（5.13+ 支持文件系统限制，6.7+ 支持断网控制，6.12+ 支持隔离跨围栏信号与抽象 Unix Socket），环境不支持时自动切换为 **`bubblewrap`（`bwrap`）**，也可以通过 `settings.toml` 中的 `sandbox.backend` 锁定后端；
- **macOS**：采用原生 **`Seatbelt`**。

如果目标机器拉不起满足权限要求的沙箱，Humanize 会在首轮对话开始前直接拒绝启动，不会私自放宽权限。用户也可以在 `settings.toml` 里配置 `sandbox.native = ["codex"]` 来改用 Codex 自带沙箱，但这属于显式权衡：Codex 自带沙箱只约束它拉起的子命令，管不住 Codex 进程本身以及它加载的 MCP Server 和 Hook，所以一旦涉及跨主机执行或者路径收紧，Humanize 依然会强制套上完整 Fence。

当某个角色设为断网（`network=False`）时，Fence 会通过内置的**统一本地网络代理**（`HTTPS_PROXY`）只放行模型提供商、认证域名与云端网关（Bedrock / Vertex / Foundry），关掉 CLI 网页搜索并拦截其余所有外联（`curl` 等外访直接返回 `403`）；对于网页搜索跑在厂商服务器上、没法在本地做隔离的 CLI（`cursor-agent`、`mcode`），断网角色会直接拒绝分配。跨机执行时（`Harness runs on` 为 `local` 而仓库在远端），控制机与远端机分别受各自的内核围栏约束，如果不受信任的仓库配置了 `.codex/config.toml` 里的 `hooks` 或 MCP Server，运行时也会直接拦截，堵住宿主机代码注入的风险。

在这套轻量会话、Fence 沙箱与 DAG 控制器的底座之上，Humanize 单机运行时已经实测跑通了 **194 个并发 Session**，能够在单台物理机上同时驱动将近两百个互不干扰的隔离 Agent 推进长程任务。

---

## 超大规模并发案例：Humanize-Prover 与四维挂谷猜想

真正把这套基础设施放到超大规模场景下检验的第一个案例，是面向前沿数学形式化证明的 **Humanize-Prover**。把一篇当代前沿数学论文完整写进 Lean 4，动辄涉及几百条引理、上百万行证明代码，靠单个会话远远撑不住。Humanize-Prover 把整套流程拆成了四个协同运转的核心模块：

- **（A）引理 AND 拆解**：把主定理递归拆成带依赖关系的子引理树，所有互不依赖的分支全面并发推进；
- **（B）多路 OR 投机与提前起草**：针对同一条引理，同时派发“继续向下拆分”和“交由 `GPT-6.1-Sol`、`Fable 5.1` 等多模型直接证明”多路竞速，率先通过内核验证的分支立即胜出并取消同级其余分支；父定理则先假设子引理成立提前起草，把跨层级的等待时间重叠掉；
- **（C）实时引理检索引擎**：索引超过 **350 万条**既有引理和本次运行新证出来的成果，支持从 **4.9 ms（`instant`）** 到 **4.3 s（`best`）** 五档延迟与精度调节，刚证完的新引理几秒内就能被全局其他并发 Agent 搜到并复用；
- **（D）Lean 核心与基建优化**：实现子树/链式合并、Master / Worker 队列调度、编译模块缓存与已验证常量账本，同时实现了 **Lean** 与 **Nanoda** 验证器的单次环境装载并发内核重放，消除了百路并发反复冷启动 Mathlib 带来的巨大开销。

![Humanize-Prover AND/OR 并发架构与四维挂谷猜想 94 倍加速对比](/figures/06-humanize-prover-kakeya.svg)

*图 6-2：Humanize-Prover AND/OR 并发架构与四维挂谷猜想 94 倍加速对比。*

这套系统最终完成了 **四维挂谷猜想（4D Kakeya Conjecture，OpenAI 问题 074）的首次 Lean 形式化**（开源在 `humanfia/kakeya-four-dimensions-lean`），整次运行的实测账本如下：

| 核心指标 | Humanize-Prover 实测数据 | 折算与对比参照 |
| --- | --- | --- |
| 峰值并发 | **141 个 Agent** | 单机已实测支撑 194 并发 Session |
| 端到端墙钟时间 | **40.6 小时** | 不到两天完成全量形式化 |
| 引理处理与通过 | 拆解 **296 个引理**，**241 个通过** | AND 拆解 + OR 竞速动态收敛 |
| 最终代码产出 | **138 万行 Lean 证明** | 全部通过 Lean / Nanoda 内核校验 |
| 折合总生成量 | 约 **13.8 亿 Token** | 按每行含探索约 1,000 Token 折算 |
| 等效加速比 | 相比单 Agent 提速约 **94 倍** | Human 专家（200 Token/min 不停歇）约 **13 年**；单个 `Opus 5.5`（100 Token/s 不停歇）约 **160 天** |

回头来看这次实测，141 路并发沿着 AND/OR 拓扑展开，350 万条实时索引减少了大量重复摸索，OR 投机取消帮系统守住了预算，单次环境装载重放扛住了高频验证压力。Agent Flow Infra 第一次在前沿数学难题上，用实测数据跑出了“靠组织与调度换绝对时间”的效果。

::: info 社区故事现场｜Outworlder、141 并发与 MFCP 交锋
2026 年 11 月 13 日晚的 MFCP 开源实践分享上，张子健刚展示完四维挂谷猜想 141 并发与 40.6 小时的实测曲线，问答区很快涌出一连串很具体的一线追问：单机 194 并发跑通之后，那些缺少单一数值指标的系统工程，究竟该怎么把 Human 接回 Loop？[阅读完整故事：Outworlder、141 并发与 MFCP 交锋 →](/stories/18-outworlder-and-mfcp)
:::

---

## 演进路线、社区共建与长期愿景

单机 194 并发对个人开发者和小团队来说已经相当充裕了；更进一步说，如果要把这套体系推向百万级并发规模，Humanize NEXT 接下来瞄准的就是 **Flow 层面的 Scaling Law**，重点补齐四块能力：

1. **原生 DAG 与投机原语**：把动态 DAG 调度与 OR 投机取消固化成运行时一等原语；
2. **跨机与跨数据中心全局调度**：按账号 Token 限额与机房算力配额做全局统一编排；
3. **云原生热环境池与跨运行缓存**：提前预热容器、依赖库与验证缓存，把高频 `spawn` 时的环境准备时间压到秒级以内；
4. **多机分布式日志与跨集群控制平面**：让跨主机运行的数千上万个 Session 汇聚进同一条追踪流里，交由 Exomyth 实时剖析。

在 MFCP 分享上，Humanfia 团队也向社区指出了当下最值得投入的三个共建方向：

- **UI/UX 与移动端监控操控**：长程任务动辄跑上十几个小时，开发者需要一套轻量顺手的移动端界面，在健身房掏出手机就能一眼看清实验进度、预算消耗以及等待拍板的 `Outworlder` 卡片；
- **跨网络客户端与服务端互联**：集成 **Tailscale**、**EasyTier** 等异地组网工具，方便随时安全连上远端守护进程，同时为多机集群把网络层铺平；
- **垂直场景专属 Flow**：比如 3D 建模、视频与动漫等多模态创作，以及大规模软件的跨语言整体迁移（像把老旧的 C/C++ 子系统迁往 Rust），这些领域目前都很需要社区贡献可复用的标准 Flow。

目前核心运行时开源在 [`github.com/humanfia/humanize`](https://github.com/humanfia/humanize)（Apache-2.0），欢迎大家提交 PR 或者边界清晰的 Issue；自研工作流托管在独立仓库后，也可以提 PR 收录进 [`github.com/humanfia/flowverse`](https://github.com/humanfia/flowverse)；如果刚开始上手，也可以直接去 MFCP 任务广场认领已经拆解好的实践任务。

在 11 月 13 日分享的最后一页，张子健勾勒了一幅 5 到 10 年后的图景：在同一套统一的 Flow 基础设施之上，运行 **100T 参数模型**、达到 **1K TPS** 吞吐，调度 **100 万个并发 Agent** 在 **100 万个运行环境与容器**中持续协同运转 **100 万分钟**，合力去推进可控核聚变或者攻克癌症这类需要极高智力与算力协作的难题。

就像分享最后写下的那句话一样：Ad Astra，奔赴星辰。

当这套运行时和底层并发设施真正投进日常工程以后，大家很快面对的，就是 2026 年下半年接踵而来的新现实：各家前沿模型在吞吐速度、订阅性价比、安全护栏和长程性格上迅速拉开了差异。接下来我们在[第七章｜多模型分化与异构分工](/chapters/07-model-differentiation)里，先拆解一线开发者怎么按长板搭配这些脾气各异的模型。

::: details 史料边界与延伸阅读
- **公开来源**：2026 年 11 月 13 日 MFCP 开源实践分享《Humanize：让 AI Agent 从单次任务走向复杂工程协作》（[分享整理博客](https://missionhub-oss.github.io/mfcp/blogs/humanize-runtime-and-flow-science/)、[B 站完整回放](https://www.bilibili.com/video/BV1eyWB6FEkn/)、[原始幻灯片 PDF](https://missionhub-oss.github.io/mfcp/slides/humanize-agent-flow-infra-2026-11-13.pdf)）。
- **技术文档核验**：Exomyth 采样参数与视图功能核对自 `humanfia/humanize` 仓库 `docs/user/tracing.md`；Fence 内核门槛（Linux Landlock 5.13 / 6.7 / 6.12、bubblewrap、macOS Seatbelt）与本地网络代理细节核对自 `docs/user/sandbox.md`；六类 Runtime 配置核对自 `docs/user/runtimes.md`；Virtual Nous 图与调度策略核对自 `docs/user/nous.md`。
- **四维挂谷猜想估算方式**：代码仓库位于 `github.com/humanfia/kakeya-four-dimensions-lean`（创建于 2026-10-27）；*Humanize-Prover* 论文处于投稿阶段。文中 13.8 亿 Token、Human 专家约 13 年（200 Token/min 不停歇）及单个 `Opus 5.5` Agent 约 160 天（100 Token/s 不停歇）均系 Humanfia 团队按每行 Lean 代码含探索试错折合 1,000 Token 测算的公开数据。
- **关联资料**：AND/OR 并行分析见 `Parason`（`arXiv:2608.24658`）；全书论文与仓库总索引见[附录 A｜论文、仓库与实践资源索引](/appendix/a-resources)与[附录 B｜史料核查与版本勘误表](/appendix/b-errata-and-archive)。
:::
