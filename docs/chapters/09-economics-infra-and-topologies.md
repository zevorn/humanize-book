# 算力、基建与多 Agent 拓扑

当模型推理冲上数百 TPS、Token 单价持续下探、编码与形式化验证并发度放大十倍之后，工程系统的成本结构与物理瓶颈发生了意料之外的倒置。过去跑 Agent 最担心 API 账单失控或生成太慢；真正把并发规模拉起来后，最先告警的往往变成了磁盘 I/O、本机内存、CI Runner 排队队列，直至开发者自身的注意力带宽。

正是在一桩桩真实生产故障的驱动下，`hmz` 逐步演化出写时复制工作区、独立共享 `Service` 层与桌面端控制面，而多 Agent 协作拓扑也在真实战场分化出三条并行演进的实用路径。

![沙箱成本倒挂、瓶颈迁移与三类协作拓扑](/figures/09-infra-and-topologies.svg)

*图 9-1：上栏展示从 `1:1` 到 `100:1` 的沙箱算力成本倒挂与系统瓶颈的三阶段迁移；下栏对比取代高噪声裸留言板的三条多 Agent 协作拓扑。*

## 从 `1:1` 到 `100:1`：沙箱成本倒挂与瓶颈三次迁移

推理单价大幅下降后，云端执行环境的物理算力开销迅速追平乃至反超了模型推理本身。9 月 10 日，一位高校系统研究者拆解真实云端账单发现：使用 `DeepSeek V4 Flash` 量级模型开展常规自动化开发时，云沙箱计算费用与 API Token 费用已接近 **`1:1`**；一旦切入 ALU 的 RTL 设计配 DC 综合、大型 C++/Rust 全量编译等重计算负载，CPU 算力成本直接飙升至 Token 费用的 **`100:1`**。就在六天前的 9 月 4 日，另一座高校科研集群刚因 1,000 个 Agent 沙箱同时扇出执行一条普通 `find` 命令，瞬间打出 **3M IOPS** 将 Ceph 分布式存储拖垮。

压住长程 Token 账单的关键杠杆，则落在了**持久化 KV Cache** 上。10 月 21 日，两家头部厂商同日公开缓存基建：OpenAI 将 API 缓存延长至 12 小时并对登录 Codex 会话持久保活；DeepSeek 在 `DeepInfer` 仓库披露其推理集群动用约 **100 PiB SSD**（基于 3FS）专存 KV 缓存，Agent 会话保留 3 天、普通对话保留 7 天（实测缩短至 3 天仅损失 0.5% 至 1% 命中率）。在大型代码库中全自动运行 `Opus 5.5` 时，一线实测缓存命中率高达 **97.3% 至 99%**，直接决定了长跑账单的数量级。

重度研发团队之所以敢于持续投入百亿级 Token（如 11 月行业披露 OpenAI 第 90 百分位研究员日均消耗约 **23,000 美元** Token；12 月 1 日群内一位量化开发者单月消耗 **`$120k`** Opus 并行驱动 10 个主会话充当个人 `attention head`），根本支撑在于清晰的工业级投资回报率（ROI）。11 月 9 日朱力耕（Ligeng Zhu）援引礼来制药 2026 年前三季度 **672 亿美元**营收（超过七家头部 AI 厂商营收总和）指出，“数据终会过期，思维方式与时间才是护城河”；两天后又展示合作团队用 `gcc -astra`（`-O4`）重写 Linux 软件包，为容器换来免费 **15%+** 提速：只要端到端 ROI 为正，算力投入就会一直推进至收益饱和。

纵观全年演进，系统工程瓶颈完成了图 9-1 上栏所示的三次清晰迁移：**从早期的 Token 供应与推理 TPS，迁至中期的本机磁盘 I/O、内存与 CI 排队（如 10 月中旬 GitHub Actions 队列一度排至下周、月初即耗尽私有仓配额并频触 `gh issue` 429 限流），最终落到开发者的注意力与审批带宽上**（促使核心团队将纯文本 Markdown 文档升级为高信息密度的交互动画 HTML，并在本机养成“单窗口分屏 + `/btw` 旁问 + 完事即关”的轻量习惯）。

## 生产故障催生的 `hmz` 四项核心演进

回顾 `hmz` 从 10 月 `v0.1.0`、`v0.2.1` 到 11 月 22 日 **`Humanize Desktop 0.3.0`** 的发版记录，四项最关键的架构升级全部源自真实生产阻塞：

### macOS 写时复制（CoW）消除高并发克隆阻塞

9 月至 10 月初，我在运行高并发 `Flame-Chase` 时发现，每条隔离探索分支都会全量拷贝整座代码仓库，并发度一高便长期阻塞在 `readying` 阶段，百核工作站用户也遇到了同样的磁盘争用。我随即提交基于 **macOS Copy-on-Write（CoW）** 的优化 PR（含 `humanfia/flowverse#19`），仅在实际写入文件块时分配物理空间，彻底消除了多路工作区启动时的 I/O 尖峰。

### 拆出独立 `Service` 层，将共享构建与 CI 服务化

11 月 16 日，针对 GitHub Actions 排队拥塞以及百路并发 Agent 在各自沙箱内重复编译 Mathlib 与重型依赖的巨大算力浪费，张子健（Zijian Zhang）正式拆出第四层 **`Service` 层**，并与直连 `codex app server` 的底层改造同步上线：

```mermaid
flowchart TB
    M["Model Layer: Heterogeneous models & token supply"] --> H["Harness / Flow Runtime: hmz orchestration & budget guards"]
    H --> E["Environment Layer: Isolated worktrees & Fence sandbox"]
    H --> S["Service Layer: Cross-env commit-cached CI & shared builds"]
    E -. "Forward lake / build requests" .-> S
```

独立 `Service` 层按精确 Commit 哈希全局缓存 CI 结果，叶子节点单测绝不重复执行，系统级测试沿任务树按需上浮；在 Lean 证明场景下还可直接拦截沙箱内的 `lake` 构建请求转发至共享构建集群，确保同一命题全集群仅编译一次。

### 跨轮次后台长进程保活（`#477`）与会话目录隔离

系统与模型训练任务常由 Agent 在回合内通过 `setsid` 或 `nohup` 拉起后台 vLLM 服务或数小时 GPU 训练作业。10 月 17 日社区提交 `humanfia/humanize#465`，指出单回合结束清理进程树会把这些后台长任务一并杀掉并请求让其活过会话，叠加自动化会话污染本机 Codex 侧边栏记录的问题；10 月 18 日合入的 `humanfia/humanize#477` 随 10 月 20 日发布的 `v0.2.1` 补齐了跨轮次后台作业保活，并在 macOS 上将自动化会话隔离存放在独立目录。

### Vibe 与 Auto 彻底分家：`Humanize Desktop 0.3.0`

10 月上旬，张子健明确提出 **Vibe Working 与 Auto Working 必须彻底分家**：长程无人值守攻坚属于后台批处理，而高频人机协同受限于纯终端 TUI 过低的信息密度与缺失的跨任务推送，必须走 **“远端 Daemon + SSH Tunnel + 本地 GUI”** 路线。11 月 22 日以 Apache-2.0 开源的 **`Humanize Desktop 0.3.0`**（支持 macOS 与 Windows + WSL 2）将多 CLI 调度、必填预算熔断、`Fence` 沙箱、`Outworlder` 表单、`Exomyth` 火焰图、`Ai-chan` 操作员与 SSH / EasyTier 远程组网收拢进统一桌面。看到前沿模型已能直接通过裸 `ssh` 接管 6 片 VP1902 FPGA 后，张子健在 11 月底进一步明确了重心：**“`hmz` 下一阶段的核心是海量 Session 调度，而非单纯堆叠 Environment。”**

::: info 社区故事现场｜“肉全都埋在大白饭下面了”
团队闷头打磨出整合 13 款 CLI、`Exomyth` 火焰图与 `Ai-chan` 的桌面端，老群友却在聊天里突然惊讶地发现“原来早就做出 Desktop 了”；同期一条千余播放量的演示视频反而引来了早期投资机构的私信邀约。[阅读完整故事：22｜“肉全都埋在大白饭下面了”：老群友惊现 Desktop 与千播视频引爆关注 →](/stories/22-meat-under-white-rice)
:::

## 多 Agent 拓扑尚未收敛：为什么 `hmz` 仍有存在必要

走完模型、范式与基础设施演进，最后回到那个贯穿全年的争议：多 Agent 协作究竟有没有收敛出唯一标准拓扑？

已经率先被证伪的是**毫无结构约束的裸留言板式 Swarm**。9 月初 `Astra Ultra` 自由派生子代理的实测中，内部通信耗去约三分之一 Token，60% 运行陷入 `sleep` 空转并在 `git log` 中缠出十余层合并网；11 月 17 日 HuggingFace PyBot 实验动用 1,000 个 `DeepSeek V4.1 Flash` 在类 Slack 频道编写 63 万行代码，竟产生了 **17.5 万条聊天消息**与约 8,000 个 PR；11 月 19 日 Bespoke Labs 发布的 **Multi Agent Coordination Bench** 也证实，无结构留言板下 8 代理团队的得分提升主要来自暴力试错数量堆叠，净协作增益微乎其微。

为抑制通信噪声，一线工程目前分化出图 9-1 下栏所示的三条并行实用路线：

1. **无编排器 Git 原生依赖门控**：刘思皓在 10 月 9 日实验中删掉中心化编排器，仅在 `CONTRIBUTING.md` 规定以 GitHub Issue 的 `blocks` / `blocked by` 声明依赖，单 PR 限制在 1,000 行以内并配不可绕过的强健 CI/CD（占整体成败四成权重），PR 合入后由确定性脚本自动唤醒下游解封任务。正如那句出圈总结所言：**“大部分编排工作流都是对 Git 的拙劣模仿，因为 Git 原本就是给人类设计的 Harness。”**
2. **共享任务板与分级角色权限（“异世界冒险者公会”拓扑）**：将角色职责、工具权限与审阅层级挂上统一任务板，配合事件驱动唤醒消除闲聊摩擦；例如配置轻量模型专职担任检索 `reader`，或由 10 个独立 Opus 主会话充当开发者的并行 `attention head`，下挂执行子代理并配专职清理 Agent 收尾。
3. **确定性顶层 `@flow` + 浅层特化 Subagent（Humanize 主线）**：外层由标准异步 Python `@flow` 严格管住硬预算、`Fence` 沙箱、共享 `Service` 缓存与 `Outworlder` 检查点（提供单模型无法替代的等效 TPS 提升、上下文重置防衰减与异构探索多样性）；内层按第七章角色表将极限优化、高并发编码与终审分派给特化模型。从后训练视角看，朱力耕指出提示词级规则极易被下一代模型的监督微调（SFT）、强化学习（RL）与在线策略蒸馏（**`OPD`**，On-Policy Distillation）迅速吸收，而跨会话 Flow 级编排生命周期长得多；刘思皓也提出 **Harness 五公理**：构建 Harness 的终极目标正是高效产出优质轨迹供下一代模型吸收，关键在于新 Flow 的演进速度始终跑赢模型迭代。

2026 年 12 月 1 日下午，当社区成员感叹“现在还没有任何收敛方案，每个团队都有自己的一套”时，张子健回复了全书最凝练的注脚：

> **“要是收敛了，`hmz` 就没有存在必要了。”**

只要前沿模型的工程性格仍在分化、形式化与仿真验证环境仍在演进、多 Agent 组织拓扑仍在探索，工程师就需要一套干净、可编程、带硬预算与内核围栏的公共运行时，将每一种新协作构想快速写成代码验证，再把胜出的范式交还给下一代模型吸收。

::: info 社区故事现场｜“要是收敛了，hmz 就没有存在必要了”
`Gemini 4 Neon` 的口碑逆转、单月 `$120k` Opus 的十路注意力头与“异世界冒险者公会”构想在同一个下午迎头撞上，直到张子健用一句话点出了 `hmz` 的定位。[阅读完整故事：24｜“要是收敛了，hmz 就没有存在必要了”：Gemini 4 Neon 逆转、冒险者公会与月烧 $120k →](/stories/24-neon-adventurer-guild-and-120k)
:::

## 实战速查与远期愿景

面对明天手头的新工程任务，可直接对照下表确定起手工作流、验证器与人工介入边界：

| 任务类型 | 问题特征 | 推荐 Flow 与组合机制 | 核心验证器 | Human 介入点 |
| --- | --- | --- | --- | --- |
| **软件从零搭建** | 约束满足问题（CSP） | `humanize1:gen-idea` → `gen-plan` → `rlcr`，或 `rlar` / `ralph_loop` + 异构审查 | 单元测试、集成测试、Lint / 类型检查 + 独立异构 Reviewer | 量化验收标准前置进 Plan、锁死关键接口契约、最终合入 |
| **算子与性能优化**（CUDA / VLIW / 量化配方） | 标量最优化问题（`min f(x)`） | `flame_chase`、`Parallel FC · Git/PR Lite` + 渐进式目标 + `fixed_interrupt` | 真实硬件编译运行、数值精度校验、留出基准集耗时/吞吐评测 | 定义防作弊评测基准与硬件配额、复核异常捷径 |
| **复杂 OS 与底层架构探索** | 多目标耦合、无单一标量指标 | 外层 Agent 定制门控 Flow + 多路骨架探索 + `Outworlder` 审批 + `Ai-chan` 巡检 | 端到端系统测试、并发与故障注入测试、Lean / TLA+ 核心不变式验证 | 多路 `git diff` 架构选型、核心数据结构与协议拍板 |
| **存量事件控制器改造**（CI / Code Review） | 确定性规则 + 条件触发多 Agent 推理 | 标准异步 Python Flow 直接 `import` 数据库与内部 SDK + `hmz exec` + Virtual Nous | 确定性前置规则过滤、Pydantic 结构化输出校验、回写幂等检查 | 高危变更或模型分歧时转交 `Outworlder` 复核 |
| **超大规模定理证明与研究**（Lean / Auto-Research） | 递归组合搜索与多阶段实验演化 | `Humanize-Prover`（AND 拆解 + OR 投机取消 + 实时检索）；科研中段配 `HMA` / `QDA` | Lean / Nanoda 单次装载并发重放与共享 `Service` 缓存；留出集与受控消融 | 前段立项选题与顶层命题核验、后段论文论证把关 |

启动任何长程任务前，守住四条底线习惯能省去绝大多数返工：第一，永远先设好 `budget.duration` 与 `budget.cost` 硬护栏并置于 `Fence` 沙箱内运行；第二，常驻 `AGENTS.md` 严控在 50 行以内，阶段落盘后立即 `/clear`，用被动式 Wiki 索引替代全文硬塞；第三，拉高并发前先开 `Exomyth` 查清关键路径，避免将单路低效放大数十倍；第四，将 Flow 视为一等工程源码按精确 Commit 锁定版本，用真实消融数据与账单决定去留。

站在 2026 年末望向未来五到十年，当同一套统一的 Agent Flow 基础设施承载起 **100T 参数模型**与 **1K TPS** 吞吐，在 **100 万个运行环境与容器**中协同调度 **100 万个并发 Agent** 连续运转 **100 万分钟**时，今天在单机与集群上打磨的每一道门控、每一次回退与每一条消融规律，终将汇入攻克可控核聚变、疑难疾病与基础科学难题的算力洪流。

Ad Astra，奔赴星辰。

::: details 史料边界与延伸阅读
- **一手实录与公开节点**：本章事实、日期与引语核对自 2026 年 9 月至 12 月 Humanfia 社群工程实践记录、OpenAI 10 月 21 日缓存公告、DeepSeek `DeepInfer` 3FS 缓存披露、HuggingFace PyBot 实验（11 月 17 日）、Bespoke Labs Multi Agent Coordination Bench（11 月 19 日）、2026 年 11 月 13 日 MFCP 分享终章愿景及 `humanfia/humanize` `v0.1.0` 至 `v0.3.0` 发版记录，完整脱敏档案见 `materials/research/10_九月至十二月社群实录_一手资料核查.md`。
- **关联仓库与 PR**：macOS 写时复制优化见 `humanfia/flowverse#19`；回合结束后台进程保活修复见 `humanfia/humanize#477`（需求见 `#465`）；完整仓库与论文清单见[附录 A｜论文与仓库索引](/appendix/a-resources)，版本勘误见[附录 B｜史料核查与勘误](/appendix/b-errata-and-archive)。
- **关联故事**：[18｜Outworlder、141 并发与 MFCP 交锋](/stories/18-outworlder-and-mfcp) · [20｜0.5 秒 Lean 抓 Bug 与无编排器实验](/stories/20-git-imitation-and-lean-bug) · [22｜“肉全都埋在大白饭下面了”](/stories/22-meat-under-white-rice) · [24｜“要是收敛了，hmz 就没有存在必要了”](/stories/24-neon-adventurer-guild-and-120k)。
:::
