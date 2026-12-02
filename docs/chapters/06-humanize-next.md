# Humanize NEXT

2026 年下半年，`Claude Fable 5.1`、`Claude Opus 5`、`GPT-5.6 Sol` 与 `GPT-6 Astra` 相继将年初的许愿式编程循环吸收进官方运行时。单台开发机上两三个 Agent 轮流改代码的场景确实正逐步被模型原生能力接管，但前沿科学攻关与超大型工程所需的并发规模早已跨出单机边界：OpenAI 攻关 Navier-Stokes 方程相关问题时调度了 **10,000 个 Agent**，Anthropic 形式化费马大定理时也动员了 **1,000 个 Agent**。

审视当下的 AI 基础设施生态，行业重心高度集中在优化 KV Cache、提升单模型吞吐的 **Serving Infra** 上；而在另一侧，**当成百上千乃至百万个 Agent 需要在动态演化的任务图中协作、竞速、验证与回滚时，支撑它们的 Agent Flow Infra 该如何构建**，仍缺少成熟的公共工程体系。在第三章确立统一 Python 运行时、第四章验证 Flow 独立扩展规律、第五章补齐人机控制原语之后，**Humanize NEXT** 将演进重心推向大规模动态 DAG 并发基础设施。

## 从 Flow 科学推导出的四大系统级需求

第四章总结的每一条受控消融规律，进入百级并发场景后都会直接转化为底层运行时的硬性设计指标：

| Flow 科学实证规律 | 底层系统级需求 | Humanize 2.0 / NEXT 现有实现 |
| --- | --- | --- |
| 单会话长程思考预算缩水 29.8% 至 45.0%，重置上下文保留 86.4% | Session 极度轻量、用完即弃，状态留驻工作区且支持秒级回滚 | `spawn` / `run` 轻量会话、Git worktree 配 `reflink`、`git ref` 快照回滚、只追加日志与检查点续跑 |
| 异构模型交替显著拉高上限，单一模型易困局部最优 | 屏蔽异构模型差异，内置防惊群退避、加权负载均衡与跨厂商故障转移 | 13 款原生 CLI + LiteLLM，四元组 `Nous` 与可编程 `Virtual Nous` 均衡/回退图 |
| AND 拆解与 OR 竞速有效，朴素并行浪费 3 倍以上 Token | 动态 DAG 调度器，支持投机竞速、嵌套预算与跨机进程树即时取消 | 原生 `asyncio` 调用树（`gather`、`TaskGroup`）、嵌套预算与上层 DAG 控制器 |
| 并发拉高后，编译、测试与内核校验率先成为吞吐瓶颈 | 执行与验证节点横向扩展，支持按角色配额隔离与溢出回退队列 | `local`、`ssh`、`docker`、`swarm`、`slurm`、`apple-container` 六类 Runtime |

### 轻量即弃的 Session 与写时复制回滚

高频销毁旧会话、拉起新会话要求 `spawn` / `run` 开销极低，且一旦数十上百条探索分支并行试错，全量复制目录会迅速拖垮磁盘 I/O。Humanize 在工作区层组合采用 **Git worktree** 与文件系统写时复制 **`reflink`**，配合 **`git ref` 快照回滚**：任一探索分支若劣化指标或偏离主线，按 ref 即可瞬时回退而不污染主干；异常中断时旧 Epic 只读封存，新 Epic 直接从追加日志检查点续跑。

### 高并发 `Virtual Nous` 防惊群与流量调度

在第三章介绍的四元组 `Nous` 基础上，百路并发长跑频繁遭遇上游接口限流、配额耗尽与瞬时抖动。**Virtual Nous** 将单点配置升级为有向流量调度图，把运维容错彻底剥离出业务 Flow：

- **节点级防惊群退避**：每个节点可独立配置重试次数、总超时及退避曲线（含防并发惊群的带抖动指数退避 `Exponential with jitter`、`Fibonacci` 与 `Linear`）；
- **六种加权均衡策略**：`balance` 节点支持 `Shuffle`、`Round robin`、`Least busy`、`Fastest`、`Least used`、`Cheapest` 按权重分发请求；
- **跨通道自动转移**：节点耗尽重试或触发 `throttled` 时，沿回退边或 `then` 图自动切换至备用账号、备用 CLI 或异构模型。

### 支持 AND/OR 投机取消的动态 DAG 调度

`Parason`（`arXiv:2608.24658`）与大规模定理证明揭示了两类互补并行：**AND 并行**将总目标拆解为必需子任务分头推进；**OR 并行**针对同一节点同时派发多套策略或异构模型竞速，率先通过验证器者胜出。

Humanize 基于原生 `asyncio.gather` 与 `asyncio.TaskGroup` 构建动态调用树，将时长、费用与输出 Token 封装为可嵌套预算。在多路 OR 竞速中，一旦首条通过验证器的结果返回，上层 DAG 控制器立即向同级兄弟分支广播取消信号，同步终止子会话并清理远端主机或容器内的整棵进程树，杜绝答案已出而旁路仍在空烧预算的浪费。

### 横向扩展六类执行与验证 `Runtime`

并发跨过数十路后，编译构建、GPU 基准测试与形式化内核检查便成为主要吞吐瓶颈。保存在 `~/.config/humanize/settings.toml` 中的六类 **Runtime** 支持将不同角色的工作目录透明分发至异构算力池：

| Runtime 后端 | 标识符 | 资源形态与生命周期 |
| --- | --- | --- |
| 本机 | `This machine` | 内置默认，直接使用本机目录与进程 |
| SSH 主机 | `ssh` | 自动下发轻量辅助程序至远端主机，支持直接导入 `~/.ssh/config` |
| Docker 容器 | `docker` | 按运行拉起独立容器挂载目录、结束即清；亦支持附着已有容器 |
| Docker Swarm | `swarm` | 以单任务服务调度至集群空闲节点，结束后销毁 |
| Apple 容器 | `apple-container` | 在 macOS 上通过 Apple `container` 拉起轻量 Linux 虚拟机，结束即删 |
| Slurm 集群 | `slurm` | 通过 `sbatch` 提交作业（支持 `srun` 或 `tcp`），结束自动执行 `scancel` |

每类 Runtime 均可限定 `CPUs`、`Memory, GiB`、`GPUs`、`GPU memory, GiB` 与最大并发上限（`Max containers` / `Max tasks` / `Max jobs`），支持配置主集群满载时的 `Falls back to` 溢出备用队列（如 `ssh:build-1, docker:sandbox`）、启动前一键健康自检（`Check`）及异常退出后的孤儿容器自动回收。

## 三大核心底座技术：Exomyth、CogAnchor 与 Fence

并发规模逼近两百路时，三个棘手的系统工程难题随之浮现：无法定位全局墙钟时间消耗在哪一层、受限目标硬件无法安装重型 CLI、无人值守进程树存在越界读写隐患。Humanize NEXT 为此构建了三项底座技术：**Exomyth**、**CogAnchor** 与 **Fence**。

![Exomyth 四层时间轴火焰图与 CogAnchor 跨环境会话迁移架构](/figures/06-exomyth-coganchor.svg)

*图 6-1：Exomyth 四层时间轴火焰图与 CogAnchor 跨环境会话迁移架构。*

### Exomyth（神话之外）：对 Agent Flow 做系统级性能剖析

既然运行中的 Agent Flow 本质上是一段并发程序，就应当像传统系统软件一样接受严格的性能剖析（Profiling）。Humanfia 团队很早构建的 **Exomyth** 将顶层编排直至操作系统子进程全部排列在同一根四层时间轴上：

`EPIC → SESSION → LANE → SPAN`

顶层展示 Flow 与子 Flow 调用链；向下展开各角色的 `session`、`turn`、模型推理（`llm`）、工具调用（`tool`）与事件；最底层直接关联工具拉起的真实 OS 子进程与线程（如 `pytest -q` 或 `bench.py` 的精确耗时与阻塞区间）。除默认基础追踪外，执行 `hmz exec` 时追加两个只读旁路参数即可开启高频采样（采样与主任务完全解耦，绝不会导致 Epic 失败）：

```sh
hmz exec -f rlar \
  -a actor=claude/claude-opus-5:high \
  -a reviewer=codex/gpt-5.6-sol \
  -p budget.output_tokens=200000 \
  --profile-flow --profile-environment \
  "Refactor scheduler and verify full test suite"
```

其中 `--profile-flow` 以 **1 ms** 周期采样 Python 编排调用帧，`--profile-environment` 以 **50 ms** 周期采样外部子进程与线程。桌面端、`hmz web`（2 秒刷新）与终端监控页（`ctrl+e`，3 秒刷新）同步提供 **Timeline**、**Flame（支持按耗时、输入/输出 Token、次数切换及 `Merge sessions` / `Bottom up`）** 与 **Slices（最多 200 类 span 的分位数与 Token 统计）** 三视图，实测可流畅渲染 **50,000 个 span**，一眼即可识别空转节点与关键路径瓶颈。

### CogAnchor（识刻锚）：Hook 接管与跨环境会话迁移

面对断网内网主机、极简容器或 FPGA 开发板等无法安装重型编程 CLI、也不宜存放账号凭据的受限硬件，**CogAnchor（识刻锚）** 在控制端通过 **CogAnchor Hook** 透明拦截 CLI 的全部读写与执行请求，经网络（支持按需系统调用镜像、NAT 打洞与 **EasyTier** 组网）转发至目标端轻量 **CogAnchor Worker** 执行并原样回传。模型感知不到中间转发层，从而解锁了两类关键工作流：

1. **零凭据接入受限内网与嵌入式设备**：目标机无需安装任何大模型 CLI 或保存密钥；
2. **单会话跨异构算力无缝迁移**：例如在 FPGA 研发中，同一会话先锚定至多核编译服务器完成综合与比特流生成，保留完整上下文无缝切换至连接物理开发板的小主机烧录采波，拿到硬件实测波形后再切回编译机迭代修改。

### Fence 沙箱与单机 194 并发实测

无人值守运行的权限边界必须由操作系统内核强制执行。**Fence** 沙箱将编程 CLI 及其派生的整棵子进程树全部关进内核围栏：

- **Linux**：优先采用 **`Landlock + seccomp`**（内核 5.13+ 限制文件系统、6.7+ 支持断网隔离、6.12+ 隔离跨围栏信号与抽象 Unix Socket），低版本内核自动回退至 **`bubblewrap`（`bwrap`）**，亦可通过 `sandbox.backend` 显式指定；
- **macOS**：采用原生 **`Seatbelt`**。

若宿主环境无法拉起满足策略要求的沙箱，系统在首轮对话前直接拒绝启动（Fail-closed）。即使配置 `sandbox.native = ["codex"]` 复用 Codex 内置沙箱，一旦涉及跨机运行或更严路径收紧，运行时仍会强制包裹完整 Fence，以防 CLI 进程自身及其加载的 MCP Server 与 `.codex/config.toml` `hooks` 越界。声明 `network=False` 的离线角色由内置**统一本地代理**（`HTTPS_PROXY`）接管，仅放行模型供应商、鉴权域名与云网关（Bedrock / Vertex / Foundry），关闭网页搜索并对 `curl` 等其余外联直接返回 `403`（网页搜索运行在服务端无法本地阻断的 `cursor-agent` 与 `mcode` 则直接拒绝分配给离线角色）。

依托轻量会话、DAG 控制器与 Fence 内核隔离，Humanize 单机运行时已实测跑通 **194 个并发 Session**，在单台物理机上稳定支撑近两百个隔离 Agent 并行攻坚。

## 超大规模并发案例：Humanize-Prover 与四维挂谷猜想

首个在超大规模实战中检验整套基础设施的系统，是面向前沿数学形式化证明的 **Humanize-Prover**。将现代前沿数学论文完整翻译为 Lean 4 证明动辄跨越数百条引理与百万行代码，Humanize-Prover 通过四大模块协同运转：

- **（A）引理 AND 递归拆解**：将主定理拆解为带依赖关系的子引理树，无依赖分支全面并发推进；
- **（B）多路 OR 投机与父层提前起草**：同一引理同时派发“继续拆分”与多模型（`GPT-6.1-Sol`、`Fable 5.1` 等）直接证明竞速，首个通过内核验证者胜出并立即取消同级分支；父定理假设子引理成立先行起草，重叠跨层等待耗时；
- **（C）350 万引理实时检索引擎**：索引逾 **350 万条**既有引理及当次运行新证引理，提供 **4.9 ms（`instant`）** 至 **4.3 s（`best`）** 五档检索精度，新证引理数秒内即可供全局并发分支复用；
- **（D）Lean / Nanoda 单次装载并发重放**：配合子树合并、主从队列、模块编译缓存与已验证常量账本，彻底消除百路并发重复冷启动 Mathlib 的沉重开销。

![Humanize-Prover AND/OR 并发架构与四维挂谷猜想 94 倍加速对比](/figures/06-humanize-prover-kakeya.svg)

*图 6-2：Humanize-Prover AND/OR 并发架构与四维挂谷猜想 94 倍加速对比。*

该系统完成了 **四维挂谷猜想（4D Kakeya Conjecture，OpenAI 问题 074）的首次 Lean 形式化**（开源于 `humanfia/kakeya-four-dimensions-lean`），完整实测账本如下：

| 核心指标 | Humanize-Prover 实测数据 | 折算与对比参照 |
| --- | --- | --- |
| 峰值并发 | **141 个 Agent** | 单机底座已实测支撑 194 并发 Session |
| 端到端墙钟时间 | **40.6 小时** | 不到两天完成全量形式化证明 |
| 引理拆解与通过 | 拆解 **296 个引理**，**241 个通过** | AND 拆解 + OR 竞速动态收敛 |
| 最终代码产出 | **138 万行 Lean 证明** | 全部通过 Lean / Nanoda 内核校验 |
| 折合总生成量 | 约 **13.8 亿 Token** | 按每行含探索试错约 1,000 Token 折算 |
| 等效加速比 | 相比单 Agent 提速约 **94 倍** | 数学专家（200 Token/min 不间断）约 **13 年**；单路 `Opus 5.5`（100 Token/s 不间断）约 **160 天** |

Agent Flow Infra 首次在前沿数学难题上用硬数据证明了“以结构化并发调度换取绝对墙钟时间”的工程可行性。

::: info 社区故事现场｜Outworlder、141 并发与 MFCP 交锋
2026 年 11 月 13 日晚的 MFCP 开源实践分享上，张子健刚展示完四维挂谷猜想 141 并发与 40.6 小时的实测曲线，问答区很快涌出一连串很具体的一线追问：单机 194 并发跑通之后，那些缺少单一数值指标的系统工程，究竟该怎么把 Human 接回 Loop？[阅读完整故事：18｜Outworlder、141 并发与 MFCP 交锋 →](/stories/18-outworlder-and-mfcp)
:::

## 百万并发演进路线与社区共建

从单机 194 并发迈向跨集群百万级并发，Humanize NEXT 围绕 **Flow 层面的 Scaling Law** 规划了四项下一阶段攻关目标：

1. **原生 DAG 与投机原语**：将动态 DAG 调度与 OR 投机取消下沉为运行时一等原语；
2. **跨机与跨数据中心全局调度**：联合统筹多账号 Token 配额与多机房算力队列；
3. **云原生热环境池与跨运行缓存**：预热容器、依赖树与验证缓存，将高频 `spawn` 环境准备耗时压至秒级以内；
4. **多机分布式追踪平面**：将跨主机数万个并发会话汇入统一追踪流，交由 Exomyth 实时剖析。

同时，Humanfia 团队也在 [`humanfia/humanize`](https://github.com/humanfia/humanize)、[`humanfia/flowverse`](https://github.com/humanfia/flowverse) 与 MFCP 任务广场向社区开放了三大高优先级共建方向：**轻量移动端监控与 `Outworlder` 审批界面**、**集成 Tailscale / EasyTier 的跨网段守护进程直连**，以及面向 **3D/视频多模态创作与 C/C++ 到 Rust 跨语言大规模迁移的垂直领域标准 Flow**。

当这套运行时与并发底座在 2026 年下半年全面投入日常生产后，一线团队很快迎来了三组全新的工程挑战：各厂商旗舰模型的脾气迅速分化、高速生成倒逼开发范式与上下文治理重构、沙箱算力账单与多 Agent 协作拓扑持续洗牌。接下来进入第三篇，先在[第七章｜多模型分化与分工](/chapters/07-model-differentiation)中拆解异构模型的真实能力边界与角色路由策略。

::: details 史料边界与延伸阅读
- **公开来源**：2026 年 11 月 13 日 MFCP 开源实践分享《Humanize：让 AI Agent 从单次任务走向复杂工程协作》（[分享整理博客](https://missionhub-oss.github.io/mfcp/blogs/humanize-runtime-and-flow-science/)、[B 站完整回放](https://www.bilibili.com/video/BV1eyWB6FEkn/)、[原始幻灯片 PDF](https://missionhub-oss.github.io/mfcp/slides/humanize-agent-flow-infra-2026-11-13.pdf)）。
- **技术文档核验**：Exomyth 采样参数与视图功能核对自 `humanfia/humanize` 仓库 `docs/user/tracing.md`；Fence 内核门槛（Linux Landlock 5.13 / 6.7 / 6.12、bubblewrap、macOS Seatbelt）与本地网络代理细节核对自 `docs/user/sandbox.md`；六类 Runtime 配置核对自 `docs/user/runtimes.md`；Virtual Nous 图与调度策略核对自 `docs/user/nous.md`。
- **四维挂谷猜想估算方式**：代码仓库位于 `github.com/humanfia/kakeya-four-dimensions-lean`（创建于 2026-10-27）；*Humanize-Prover* 论文处于投稿阶段。文中 13.8 亿 Token、数学专家约 13 年（200 Token/min 不间断）及单个 `Opus 5.5` Agent 约 160 天（100 Token/s 不间断）均系 Humanfia 团队按每行 Lean 代码含探索试错折合 1,000 Token 测算的公开数据。
- **关联资料**：AND/OR 并行分析见 `Parason`（`arXiv:2608.24658`）；全书论文与仓库总索引见[附录 A｜论文与仓库索引](/appendix/a-resources)与[附录 B｜史料核查与勘误](/appendix/b-errata-and-archive)。
:::
