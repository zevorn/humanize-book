# 08｜Humanize 2.0 统一运行时与 Flow 科学：一手资料核查

本核查稿承接 [04｜Harness 方法论与责任制](04_第四章_Harness方法论与责任制_一手资料核查.md)，记录 2026 年 7 月下旬至 12 月 1 日 `humanfia/humanize`（`hmz`）、`humanfia/flowverse`、四大领域项目与 Flow 科学实证的一手公开来源。

## 一、核心仓库与版本时间线（GitHub 一手记录）

| 仓库 / 里程碑 | 日期（UTC） | 核验事实 | 来源 |
| --- | --- | --- | --- |
| `humanfia/humanize` 建仓 | 2026-07-24 | Apache-2.0 协议，定位为运行 Python Flow 的统一 Agent 基础设施（`hmz`），本体不捆绑任何 Flow | [humanfia/humanize](https://github.com/humanfia/humanize) |
| `humanfia/flowverse` 建仓 | 2026-08-12 | 官方 Flow 索引仓库，按精确 Git commit 锁定每个 SemVer 版本的 `flow.yaml` manifest | [humanfia/flowverse](https://github.com/humanfia/flowverse) |
| `oh-my-humanize` 与 `humanize-plugin` 归档 | 2026-10-05 | 仓库描述明确标注 `[Archived] Superseded by humanfia/humanize` | [humanfia/oh-my-humanize](https://github.com/humanfia/oh-my-humanize) |
| `humanfia/humanize` `v0.1.0` | 2026-10-10 | 首个正式版本发布 | [Releases](https://github.com/humanfia/humanize/releases) |
| `humanfia/humanize` `v0.2.0` | 2026-10-17 | 随后迭代 `v0.2.1`（10-20）、`v0.2.2`（10-24） | [Releases](https://github.com/humanfia/humanize/releases) |
| `humanfia/qda` 开源 | 2026-11-18 | 用编程 Agent 设计大模型量化配方（Quantization Design Agents） | [humanfia/qda](https://github.com/humanfia/qda) |
| `humanfia/humanize` `v0.3.0` | 2026-11-22 | 包含 `Outworlder`、`Ai-chan`、Humanize Desktop、`hmz web` 等能力 | [Releases](https://github.com/humanfia/humanize/releases) |

## 二、核心概念词表（核对自 `humanfia/humanize/docs/user/concepts.md`）

- **Flow**：决定向谁提问、按什么顺序执行、何时停止的原生异步 Python 程序；运行时本体不捆绑 Flow。
- **Flowverse**：以 Git 仓库维护的 Flow 版本索引，按精确 commit 安装；官方索引收录 `ralph_loop`、`stateful_ralph`、`continue_loop`、`goal`、`flame_chase`、`rlar`、`humanize1`、`flame-chasoid-flows`、`aot`、`recursive_lean_prover` 等。
- **Epic**：一次带预算约束的 Flow 完整运行记录；结束后不可重新打开，可恢复 Flow 通过新建 Epic 从检查点续跑。
- **Nous**：Agent 思考所依托的四元组 `HARNESS[@ACCOUNT]/MODEL[:EFFORT]`；Virtual Nous 支持为同一角色配置多模型重试与回退链。
- **Outworlder**：将人类声明为 Flow 内部的标准一等 Agent 角色，支持通过 `Markdown`、`Diff`、`Table` 上下文与 Pydantic `output_schema` 返回结构化决策。
- **Ai-chan**：面向 Humanize 守护进程的操作员 Agent（Operator / by-the-way Agent），按 `Read only / Full access` 权限预设与 `Daemon / Workspace / Epic` 三级作用域受控访问与操作各个运行实例。
- **13 款原生 Agent CLI**：`claude`、`codex`、`cursor-agent`、`agy`、`grok`、`kimi`、`qwen`、`opencode`、`dsh`、`mimo`、`mcode`、`pi`、`omp`；直接复用本机登录态，不托管 API Key 或代理劫持凭据。

## 三、架构减法与四大领域公开成绩

- **118 个文件 → 7 个文件**：`PolyArch/humanize` 共 118 个文件（14 个 hook、22 个脚本、4 个 agents 配置、5 个命令、6 个 skills、2 个配置文件、64 个 prompt 模板；其中 `setup-rlcr-loop.sh` 1,541 行、`loop-codex-stop-hook.sh` 2,221 行）；按 Humanize 2.0 格式重写的 `humanfia/humanize1-flow` 缩减为 7 个文件（1 个 Python Flow + 6 个 prompt）。
- **Anthropic `original_performance_takehome` 演进**：纯 API `DeepSeek-V4-Pro` 2,401 周期、单工具 `GPT-5.3-Codex` 1,711 周期、Anthropic 面试及格线 1,487 周期（Claude Opus 4.5 在官方 harness 跑 11.5 小时）、简单 `/goal` 1,311 周期、Humanize 1.0（1,250）→ 1.5（1,001）→ 2.0（994）→ 2.5（979）→ 社区 864 周期（提速 1.72×）；截至 2026 年 11 月 7 日，`vliw-challenge.fly.dev`（Without Indices）并列第一的 9 个席位中 Humanize 社区占据 5 席。
- **数学与形式化证明**：Lean-Eval 266/304 第一、PutnamBench 100%（672 题）、IMO 2026 6/6、Hamilton–Perelman 几何化猜想证明形式化（`arXiv:2610.13897`）、首次形式化四维挂谷猜想等 8 道 OpenAI 难题。
- **科学奥赛与学科推理**：IOI 2026 6/6、IPhO 2026 23/23、IChO 2026 全形式化 68/68、IBO 2024 满分、量子算法与量子信息论双 100%、Physics Cup 80%、HLE 63%、SuperChem 62.4%（`arXiv:2610.13632`）。
- **算子与系统性能**：MLSys 2026 FlashInfer 全赛道超越人类 SOTA（Full-Agent MoE 第 1、DSA 第 2、GDN 第 3）、SOLExecBench L1 登顶并产出 71 个榜首算子、MSA Prefill 最高加速 14×、VAE 解码 2.7×、优化 40 多个 SGLang 算子并修复 cuDNN 隐蔽 Bug。
- **机器学习工程**：`HMA` 在 MLE-bench 获 78.2% 夺牌率（五种对比方案第一）与 53.8% 金牌率，90.7% 任务超过人类中位数，6 种模型组合相比单 Agent 平均高出 6.4 个百分点（`arXiv:2610.13494`）；前身在 39 场 Kaggle 实赛中 3 次进入最终榜前 5。

## 四、Flow 科学五大实证数据（核对自 `humanfia.ai/blog/2026-10-14-flow-science` 与 MFCP 2026-11-13 分享）

1. **不同问题匹配不同 Flow**：任务归约为 CSP、Optimization、Decision、Prediction、Game-theoretic、Counting 六类；在 MLE-bench、HLE、ProgramBench（Flame-Chase 90.2 vs Opus 5 `/goal` 87.8 vs RLAR 86.4 vs GPT-5.6 Sol `/goal` 79.8）与 Anthropic 性能优化四基准上固定模型横向对比，最优 Flow 随问题类型变化。
2. **多样性带来更高得分**：单模型 Ralph（GPT-5.6 Sol / Claude Fable 5）停在约 1,040–1,060 周期（3.4–4.1M 输出 Token、28–29 小时）；异构交替 Flame-Chase 降至约 1,000 周期（约 2.7M 输出 Token、约 24 小时）。
3. **实测门控协作优于朴素并行**：12 小时窗口下，单路 Flame-Chase 平均最佳约 1,012 周期；报告式并行消耗 3 倍以上输出 Token（约 4.9M vs 1.5M）仅走到约 1,005 周期；`Parallel FC · Git/PR Lite` 下探至约 985 周期。
4. **渐进式目标与 `fixed_interrupt`**：固定大目标停在约 1,060 周期（3.45M Token、$400、28.7 小时）；渐进目标降至约 1,000 周期（2.3M Token、$325、24 小时）；`fixed_interrupt` 定时打断并重置上下文，依靠代码工作区保存进展。
5. **长程会话思考预算缩水**：在 `GPT-5.6-sol`、`Claude Opus 5`、`DeepSeek V4 Flash`、`Kimi K3`、`GLM-5.3`、`DeepSeek V4.1 Flash` 六款模型上，3–5 小时相较 0–2 小时单次回复平均输出 Token 缩水 29.8%–45.0%；单会话 `/goal` 仅保留 60.7%，上下文重置策略 HMA 保留 86.4%。

## 五、关键人物核验（Humanfia 团队与公开署名）

- **刘思皓（Sihao Liu）**：`PolyArch/humanize` 作者，NVIDIA Research 架构研究组 Research Scientist，`arXiv:2610.08900` 第一作者。
- **朱力耕（Ligeng Zhu）**：GitHub `Lyken17`，浙江台州人，本科毕业于浙江大学与西门菲沙大学（SFU），MIT EECS 博士（师从韩松 Song Han），NVIDIA Research 研究员；Humanfia 团队组建者（`humanfia.ai/about`），参与全部核心项目并在全部五篇 Humanize 系列 arXiv 论文中署名（其中 `HOA`、`Parason`、`HMA` 三篇为末位作者）。
- **张子健（Zijian Zhang）**：GitHub `futrime`，清华大学人工智能学院博士研究生、NVIDIA Research Singapore Research Intern，Humanize 2.0（`hmz`）主要代码实现者，2026 年 11 月 13 日 MFCP 分享主讲人。
- **泽文（Chao Liu）**：本书作者，Humanize 1.0 开源贡献者（Coach Mode PR #159）、`tcg-rs`/`Machina` 与 `cosim-gpu` 作者、MFCP 2026-11-13 分享主持人。
