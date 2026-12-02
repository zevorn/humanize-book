# Humanize 1 与双范式

2026 年初，开发者讨论辅助编程时最常提到的词是 Vibe Coding：Human 提出需求，由 Agent 编写代码。大多数开发者的日常职责从亲手编码转向了屏幕前的审查者，检查生成结果、指出缺陷、补充指令，再催促模型逐轮订正。

这套交互在模块级小任务上运转顺畅。一旦工程规模扩展到数十个模块、涉及大量边界用例，开发者自己便沦为维持整个循环运转的手动调度器，直接构成整条研发流水的吞吐瓶颈。Human 的注意力带宽有限，离开键盘十分钟，Agent 要么停在原地等待确认，要么草率宣称任务已完成，或者在无关细节上无休止地空耗 Token。

工程规模放大以后，核心问题随之浮出水面：如何构建高准确度的自动化验收机制？如果开发者只负责定义清晰的目标、约束与验收标准，能否交由一套多 Agent 系统独立跑完整个交付过程？

Humanize 1.0 正是为了回答这一问题而诞生的。

## 从 GAAC 到 RLCR：退回一条核心回路

Humanize 1.0 起步于一个非常朴素的个人研究需求。项目发起者刘思皓（Sihao Liu，UCLA 加速器体系结构博士，后加入 NVIDIA Research 担任 Research Scientist）最初只是希望加速自己的体系结构研究与代码开发。

2025 年 12 月，他先创建了 [GAAC（GitHub-as-a-Context）](https://github.com/SihaoLiu/gaac)，计划利用 GitHub 的 Issues、PR 和 Projects 存放长程上下文，并模仿软件工程团队的组织架构，编排出一套多角色协作流水线。

这套复杂设计在真实项目里很快失控。GAAC 一度串起了超过 60 个 Agent 的交互网络，需求、设计、编码与测试在各角色之间层层转手。每次交接生成的摘要不断丢失关键约束，经过几轮传话后，执行方向已经严重偏离原始目标；大量时间消耗在内部通信上，产出的代码质量却急剧下滑。

连续碰壁之后，刘思皓果断对系统做了一次彻底的减法：删掉全部 60 多个 Agent 及外围组织外壳，只保留唯一真正起效的核心回路（Loop）。2026 年 1 月 12 日，他提交了 [PolyArch/humanize v1.0.0](https://github.com/PolyArch/humanize/commit/888451dbe0baf71b006f03961b7eb06939c100bf)；两天后正式弃用 GAAC，全面转向 Humanize。

从技术脉络看，Humanize 1.0 建立在两条前人路线之上：

1. 2025 年 2 月 Anthropic 发布的终端编程工具 [Claude Code](https://www.anthropic.com/news/claude-3-7-sonnet)；
2. 2025 年 7 月 Geoffrey Huntley 总结的 [Ralph Wiggum Loop](https://ghuntley.com/ralph/)（通过外部循环将同一目标、测试报错与 Git 历史反复送回 Agent；Anthropic 随后也提供了基于 Stop Hook 的 [Ralph Wiggum 插件](https://github.com/anthropics/claude-code/tree/main/plugins/ralph-wiggum)）。

单纯的外部循环解决了持续运行问题，却没有解决“谁来验收”的问题。让同一款模型既写代码又给自己打分，极易出现敷衍收场：受限于同源的训练偏好与推理盲区，相同模型很难揪出自己刚犯下的结构性错误。

Humanize 1.0 在循环之上补齐了异构独立审查、目标追踪与停滞熔断三项机制，形成了四段流水线 **RLCR（Ralph Loop with Codex Review）**，跑通了早期的许愿式编程（Wishful Coding）：

1. **`gen-idea`**：结合代码库现状，将开发者的初步设想展开为多个方向的草案；
2. **`gen-plan`**：经多轮讨论生成结构清晰、附带明确验收条件的只读计划 `plan.md`；
3. **Swarm 实现**：由 Claude 带领子 Agent 分模块推进编码与测试；
4. **独立 Codex Review**：当实现会话准备退出时，由 Stop Hook 拦截退出动作，将代码变更交给独立的 Codex 严格核查逻辑缺陷与目标完成度。

同时混用过这两款工具的开发者大多有切身体会：Codex 从零搭建大型代码骨架不如 Claude 顺畅，但在排查隐蔽缺陷与核对边界条件上远比 Claude 严苛。RLCR 利用这种能力互补，让 Claude 负责快速搭建主干，由 Codex 镇守质量关口；只要 Codex 检出缺陷或判定验收项未达标，审查意见便立即打回给 Claude 进入下一轮返工，直至全部问题彻底解决。

为防止十余轮长跑后模型迷失在局部修补中，Humanize 1.0 还引入了两道稳定护栏：

- **Goal Tracker**：将不可变的终极目标、验收标准（Acceptance Criteria）与可变的阶段任务分离维护，每轮对照源头核验，防止目标漂移；
- **周期性全局检查与停滞熔断（Full Alignment Check & Circuit Breaker）**：定期跳出局部修改做全盘核查，一旦连续多轮停滞不前便自动触发熔断退出，避免无效空转。

![Humanize 1.0 RLCR 反馈循环](/figures/01-rlcr-workflow.svg)

*图 1-1：Humanize 1.0 官方仓库的 RLCR 反馈循环。*

::: info 社区故事现场｜砍掉 60 个 Agent 之后
在 `PolyArch/humanize` 诞生前，刘思皓先搭过一套包含 60 多个 Agent 互相传话的 GAAC。多轮真实工程翻车后，他删掉了整套复杂组织外壳，只留下 Claude 干活、Codex 挑刺的一条极简回路。[阅读完整故事：04｜砍掉 60 个 Agent 之后 →](/stories/04-cutting-sixty-agents)
:::

这套最初为个人科研编写的轻量工具一旦跑通，实际能够承接的工程复杂度很快就超出了预期。

## 走出单点交互：从 gem5、C 编译器到 Machina 与 PPT

社区早期最典型的实战案例，是对体系结构模拟器 **gem5** 构建系统的重构。[gem5 PR #2969](https://github.com/gem5/gem5/pull/2969) 用 CMake + Ninja 替换了沿用多年的 SCons，并同步引入可并行的 Bazel 构建系统。改动横跨五百多个文件，既要完整保留 ISA Parser、SLICC、SimObject 代码生成等复杂链路，又要逐一验证新旧构建系统产出的目标对象集合完全一致，并接受上游维护者审查（社区复盘见[《Humanize：一个 Prompt 重构 gem5 的构建系统》](https://zhuanlan.zhihu.com/p/2011939681307206316)）。

紧接着在 2026 年 2 月 5 日，Anthropic 研究员 Nicholas Carlini 发表了[《Building a C compiler with a team of parallel Claudes》](https://www.anthropic.com/engineering/building-c-compiler)。该实验并行驱动 **16 个 `Claude Opus 4.6` Agent**，在两周内运行近 **2,000 次** Claude Code 会话，消耗 20 亿输入 Token 与 1.4 亿输出 Token（约 2 万美元 API 费用），从零用 Rust 写出约 10 万行代码的 [Claude's C Compiler（CCC）](https://github.com/anthropics/claudes-c-compiler)。发布当天，CCC 已能编译 x86、ARM、RISC-V 架构的 Linux 6.9 以及 QEMU、FFmpeg、SQLite、Postgres 和 Redis（16 位 x86 引导阶段仍调用 GCC，生成代码性能亦弱于 GCC `-O0`）。

细看 CCC 的工程实现，最核心的启示恰恰在于其极简的 Harness：循环拉起 Claude 的脚本、隔离容器、共享 Git 裸仓库与纯文本任务锁，没有任何复杂通信协议或全知总调度器。作者将绝大部分精力投入到测试套件与高可靠验证器上，因为一旦验证器失灵，16 路并发只会将错误同步放大十六倍。

读完这篇实录，我在自己熟悉的系统虚拟化领域做了两项单兵验证：先用 Claude 配合 Codex，在五天内将 QEMU 的 TCG 动态二进制翻译引擎用 Rust 重写为 [tcg-rs](https://github.com/gevico/tcg-rs)（复盘见[《5 天，4.5 万行 Rust：用 Claude + Codex 重写二进制翻译引擎》](https://mp.weixin.qq.com/s/nDMDtWLwFqlYCr8dNk5Pwg)）；随后用两天搭出 [cosim-gpu](https://github.com/gevico/cosim-gpu) 初版，通过 Unix Socket 与共享内存连接 QEMU/KVM 与 gem5 的 AMD MI300X 周期精确模型（复盘见[《只用两天：我用 Claude 把 MI300X GPU 搬进了 QEMU》](https://mp.weixin.qq.com/s/LG_PSQyQApr6zeilCCXLNg)）。两项实验证实了模型在底层系统代码上的跨度，却也让我切身体会到单点对话的瓶颈：只要任务拉长，人就得一直守在终端前紧盯。

2026 年 3 月加入 Humanize 社群后（3 月 28 日在 [OS2ATC 2026](https://os2atc.cn/) 现场演示了 `tcg-rs` 与 Humanize），我将 `tcg-rs` 扩展为全系统 Rust 模拟器 [Machina](https://github.com/gevico/machina)，并把 `Machina` 与 `cosim-gpu` 全面迁入 Humanize 1.0。日常工作节奏随之彻底改变：白天或睡前写清 Spec、约束与验收条件，夜间启动长程循环自动推进，次日清晨直接审阅测试报告与提交历史。我的日均 Token 消耗也从数百万跃升至一亿乃至十亿量级。统计 `Machina` 首月实战账本（详见[《月烧 6300 刀才明白：Agent 团队飞轮是怎么转起来的》](https://mp.weixin.qq.com/s/S45KRGmDCCLu5GoBa7v2bQ)），累计运行 **11 份计划、12 个 Humanize Session、77 轮 Claude Build × Codex Review、407 个提交**，全程留有完整的计划、实测证据与审查记录。

::: info 社区故事现场｜凌晨编译 tmux 3.6a 与 Pre-move
长程循环开始整夜运转之后，群里折腾终端工具的热情一度盖过了业务代码：有人凌晨零点源码编译 `tmux 3.6a` 只为了顺滑盯住多路窗格，有人总结出像下快棋一样提前把后续指令排进队列的 Pre-move 习惯。[阅读完整故事：01｜凌晨编译 tmux 3.6a 与 Pre-move →](/stories/01-premove-and-tmux)
:::

另一类出乎意料的适用场景是制作技术幻灯片。模型单次生成的架构图经常出现箭头错位、连线歪斜与间距不均。接入 RLCR 循环后，Reviewer 按轮逐一核查连线拓扑、层次排序与元素间距并列出缺陷清单，Builder 对照清单逐项修正，几轮迭代即可产出横平竖直的架构图。其核心机制在于：Harness 将原本模糊主观的“视觉不协调”拆解成了可定位、可逐项核验的具体检查项。

![PPT 结构图复核前后](/figures/02-ppt-review.svg)

*图 1-2：经过多轮独立复核，结构图的连线、排序、间隔与排布得以逐项规整。*

3 月 30 日，[Boris Cherny 介绍了](https://x.com/bcherny/status/2038454336355999749) Claude Code 的两项会话接入功能：`--teleport` 可将云端会话拉回本地，`/remote-control`（[官方文档](https://code.claude.com/docs/en/remote-control)）则支持通过手机或浏览器远程操控仍在本机运行的会话。代码与执行环境留在本地，手机成了随身任务控制台，开发者的主要工作界面开始从代码编辑器转向长程任务面板。

::: info 社区故事现场｜星巴克刷看板与规整 PPT
一边是用 RLCR 一轮轮把歪斜架构图修成横平竖直的规整 PPT，一边是借 `/remote-control` 在咖啡馆用手机盯进度，开发者的日常工作面正从代码编辑器转向长程任务控制台。[阅读完整故事：03｜星巴克刷看板与规整 PPT →](/stories/03-starbucks-and-ppt)
:::

## 控制论、Judgement Engineering 与真实失败反馈

单次连续运行时长跨过整夜、拉长至数日乃至两周后，社群讨论迅速超越提示词技巧，转向控制系统建模、多 Agent 协作拓扑与方法学沉淀。

### Harness 工程就是控制论

2026 年 2 月 11 日，OpenAI 的 Ryan Lopopolo 发表[《Harness engineering: leveraging Codex in an agent-first world》](https://openai.com/index/harness-engineering/)，记录了一个从 3 人扩至 7 人的团队在五个月内零手写业务代码、依靠 Codex 交付约百万行代码与 1,500 个 PR 的实践。文章提出核心口号 **“Humans steer. Agents execute.”**：开发者专注维护精简的仓库知识索引（`AGENTS.md`）、向 Agent 暴露日志与观测指标、将架构约束固化为机械 Lint 与结构测试，并定期清理代码漂移。

3 月 20 日社群讨论该文时，一位成员给出了高度凝练的总结：**Harness 工程就是控制论。** 按反馈控制回路映射 Humanize 1.0：Spec 与验收条件是参考设定值，Builder 是存在随机误差的被控对象，自动化测试与独立 Reviewer 充当反馈传感器，Goal Tracker 维护系统状态，外部循环与熔断器则执行持续纠偏与失控停机。整个工程的核心任务就是保障“目标 → 执行 → 观测 → 修正”回路持续稳定运转。

### Subagents 与 Agent Teams：拆解协作拓扑

3 月 23 日，群内围绕复杂 Coding 任务的协作拓扑展开激辩：究竟应采用主控集中派发的 **Subagents**，还是允许节点间点对点通信的 **Agent Teams**（群内俗称 Swarm Mode）？

争论聚焦在四项具体约束上：第一，单一主控统筹全局时，其上下文窗口与 I/O 是否会率先饱和？第二，子 Agent 私下直连通信是否会形成不可见的黑盒，导致事后审计与排障寸步难行？第三，工作交接是否应严格限定在文件与独立 Git Worktree 上？第四，并发度拉高后，增长更快的究竟是有效产出还是协调损耗？

主张集中管控的开发者提出一句直观准则：“干活的小兵不需要沟通。”将边界清晰的子任务派发给隔离 Subagent（或 `/batch`），通过文件与独立分支向主控汇总，确保每笔改动可审计、可回滚。另一派则指出，超大规模工程下单一主控终将被汇总上下文压垮。同期 Anthropic 发布的[多 Agent 工程指南](https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them)给出了定量参考：同等任务下多 Agent 通常消耗单 Agent **3 至 10 倍**的 Token，真正稳定划算的场景集中于上下文隔离、天然可并行子任务与低上下文黑盒验证。[Multi-Agent Wiki](https://multi-agent.wiki/)（源仓库 [`fuergaosi233/multiagent-explorer`](https://github.com/fuergaosi233/multiagent-explorer)）也将 Subagent、Handoff、Parallel、Pipeline、Debate、Blackboard 等模式拆解为控制权、隔离度、合并语义与恢复机制检查表。自此，社群将“并发开多少个 Agent”与“采用何种协作拓扑”明确拆成两个正交维度。

![Subagent 与 Agent Teams 协作拓扑](/figures/03-agent-topology.svg)

*图 1-3：Subagent 强调隔离与集中汇总，Agent Teams / Swarm 强调点对点通信与探索。*

::: info 社区故事现场｜“干活的小兵不需要沟通”
面对 16 个并行 Claude 造出 C 编译器的热潮，群里迅速围绕“小兵该不该私下沟通”讨论出一条清晰分界：并行吞吐取决于任务边界、隔离与外部验证，私下对话的黑盒常常适得其反。[阅读完整故事：02｜“干活的小兵不需要沟通” →](/stories/02-no-talking-soldiers)
:::

同期，Jesse Vincent 与 Prime Radiant 团队维护的 [Superpowers](https://github.com/obra/superpowers) Skills 方法论也在群内普及，形成“许愿 → Superpowers 连续追问收敛 Spec → Humanize 执行验收”的常见组合。实战同样摸清了其边界：在目标已经明确的长程实验里，过重的 Brainstorming 反而拖慢节奏；Superpowers 也在 3 月 25 日的 `v5.0.6` 中撤回了耗时约 25 分钟却收益有限的额外 Subagent Plan Review，改为约 30 秒的内联自检。

### 脱敏反思与真实失败 Issue

跨天运行中暴露的目标漂移、虚假报捷与往复修补振荡，很难靠常规单元测试提前拦截。3 月中旬，`PolyArch/humanize` 引入退出前方法论分析机制（[methodology analysis](https://github.com/PolyArch/humanize/commit/29a528fbd6b8ff97be5c60443047d5d2d193f89f)）：每次长程任务结束前，模型自动回溯完整运行轨迹，经脱敏模板与读取校验脚本剥离业务敏感信息后提炼出通用 Harness 缺陷，由开发者确认后提交为仓库 Issue（可通过 `--privacy` 关闭），群内戏称为“群友就是 CI”。

最早沉淀下来的公开 Issue 构成了早期编程 Agent Harness 的真实故障样本库：

- **[Issue #53](https://github.com/PolyArch/humanize/issues/53)**：23 轮大型计划（30 项任务、7 个阶段、37 个提交、900+ 测试）中，Reviewer 抓出 4 个关键缺陷，同时暴露出停滞检测误判同模块持续攻坚、静态计划难以吸收中途架构调整、Builder 与 Reviewer 在执行顺序上僵持三项机制缺陷；
- **[Issue #54](https://github.com/PolyArch/humanize/issues/54)**：续跑的 7 轮中有 4 轮在单一子系统内逐个修补局部漏洞，耗费 57% 轮次仅推进约 15% 实际进度，直接催生了子系统级审计与推进速率信号；
- **[Issue #55](https://github.com/PolyArch/humanize/issues/55)**：连续 6 轮 Builder 过早宣称验收通过，全靠 Reviewer 实际执行构建与运行时测试才识破，促使系统强制要求关闭验收项前附带原始测试证据；
- **[Issue #57](https://github.com/PolyArch/humanize/issues/57)**：19 轮运行在前 4 轮已完成核心验收，后 15 轮围绕同一资源生命周期问题反复修补与回退 8 轮，表明机制上必须将“验收收敛”与“无止境打磨”切分。

### Judgement Engineering 与模型吸收律

4 月的内部技术分享将上述经验提炼为 **From Agentic Flow to Judgement Engineering**（后整理为论文 [arXiv:2610.08900](https://arxiv.org/abs/2610.08900)，幻灯片见 [Humanize 1.0 内部 Slides](https://drive.google.com/file/d/1bvQl_IE1JyXqW6NkSMFPrs_G0erAdgca/view?usp=sharing)）：当代码编写日趋廉价，软件工程的基本单元从单次补全升级为受控回路，真正稀缺的工作转向**判断**，即判断目标是否可测、证据是否充分、何时继续推进与何时停机。剥去冗余外壳后，最小判断回路只需 Human Architect、Builder 与独立 Reviewer 三方，配合四条工程准则：

1. **Plan 是 Loop 的宪法**：动工前明确 Goal、Non-goals、可观测 Acceptance、Constraints、Milestones 与 Risks；计划批准后锁定只读，中途变更须走显式的修订记录（Amendment Record）；
2. **Review 是判断边界**：Builder 提交结构化 Summary 作为交接接口，Reviewer 对照真实 Diff、Plan 与实测证据核查目标一致性与回归风险；
3. **机械检查前置（Delta Card）**：由脚本预先生成 Delta Card，核对模型自述改动与磁盘真实 Diff 及测试执行记录，将干净的高层问题留给 Reviewer 裁决；
4. **失败留下方法学痕迹（BitLesson）**：用 `BitLesson` 记录跨轮次教训并由 Selector 按需注入上下文，高频缺陷直接固化为门控（Gate）、测试或仓库 Issue。

同期 3 月 24 日，Anthropic 发表 Prithvi Rajasekaran 撰写的[《Harness design for long-running application development》](https://www.anthropic.com/engineering/harness-design-long-running-apps)。文中关于“每个 Harness 组件都对应当前模型尚不具备的某项假设，下一代模型一旦原生习得就应果断拆除旧脚手架”的论断引发了强烈共鸣。刘思皓由此提出一条检验标准：**衡量一项 Harness 特性是否真正有价值，就看下一代模型会不会将其内化为 built-in。** 有效方法往往先在 Prompt 中验证，随后沉淀进 Skill 与 Harness，最终被厂商吸收进模型权重或原生运行时；外层脚手架则持续变薄，转向尚未被攻克的新边界。

## 遇到瓶颈：RLCR 的长尾收敛与 CSP 边界

Humanize 1.0 跑通多日自主开发后，很快暴露出一项结构性瓶颈：**主干搭建推进极快，收尾阶段却难以利落收工。**

### 20/80 长尾现象与 PID 类比

多轮长跑统计显示，前几轮 Builder 集中消耗大部分 Token 快速搭起模块骨架与核心接口；进入收口阶段后，Builder 每轮仅改动寥寥数行，严苛的 Codex Reviewer 却持续翻出边角瑕疵，P0、P1 清零后仍有绵延不绝的 P2、P3。4 月 11 日群内总结出一条直观体感：核心开发仅占约 **20%** 时间，其余 **80%** 时间都花在让 Codex 彻底点头放行上。

| 阶段 | Builder 的 Token 投入 | Reviewer 的相对作用 | 系统表现 |
| --- | --- | --- | --- |
| 前约 20% 时间 | 约占 Builder 总 Token 的 80% | 核查核心功能与主干验收项是否完成 | 大幅推进，改动范围广，骨架迅速成型 |
| 中段 | 持续下降 | 逐步主导推进节奏 | 补齐边缘逻辑，转向质量与回归核查 |
| 后约 80% 时间 | 约占 Builder 总 Token 的 20% | 不断挑出局部细节与边界缺陷 | 小步修补，陷入 P2/P3 长尾，偶发修复与回退振荡 |

![Builder 与 Reviewer 的长尾收敛曲线](/figures/04-long-tail-curve.svg)

*图 1-4：前期 Builder 投入主要 Token 铺开主干，后期 Reviewer 相对作用上升，系统拖出明显的 P2/P3 长尾。*

4 月 10 日起，社区借用控制论将 Builder 与 Reviewer 的反复拉锯称为“二元震荡”。4 月 14 日合入的 [PR #81](https://github.com/PolyArch/humanize/pull/81) 按 PID 控制类比改造了审查输入，将累计提交及最近三轮 Summary 与 Review 一并送入 Reviewer 以抑制局部抖动（Goal Tracker 差值对应 **P**，多轮历史轨迹对应 **I**，单轮变化对应 **D**）。到 5 月 21 日，刘思皓固定下更直接的人工止损准则：只要剩余审查意见全部降为 P2 级细枝末节，Human 直接介入终止循环。

::: info 社区故事现场｜哄 Codex 放行的 80% 时间
前 20% 的时间很快写完主干，后 80% 的时间却在和严苛的 Codex Reviewer 逐条拉扯 P2/P3 细节。正是这段让人无奈的长尾拉锯，推动社区走向了控制论、PID 历史负反馈与“剩 P2 直接喊停”的工程直觉。[阅读完整故事：05｜哄 Codex 放行的 80% 时间 →](/stories/05-long-tail-and-pid)
:::

### 约束满足（CSP）与最优化的根本分野

收尾长尾尚可通过历史反馈或人工停机缓解；一旦将 RLCR 搬到 CUDA Kernel 与底层性能算子开发上，固定双角色流水线便撞上了数学结构层面的根本边界：

- **常规软件工程属于约束满足问题（CSP）**，形式化表达为 `find x s.t. x ∈ C`。只要功能齐备、全部测试与 Lint 通过，即便实现里带有少量冗余代码（俗称 “AI Slop”），依然构成合格的可行解；而业务代码中的隐蔽逻辑漏洞难以单靠机械脚本穷尽，配置严苛的文本 Reviewer 逐行把关具有明确收益。
- **CUDA 算子与底层内核属于最优化问题（Optimization）**，形式化表达为 `min f(x)`。任何多余指令与访存开销都会直接折损性能，并呈现两项截然不同的前提：
  1. **性能下界未知**：无法事先在 `plan.md` 中写定“优化至 1,000 周期即完工”，只能在给定时间与预算内一轮轮向更低延迟探底；
  2. **真实硬件即终极裁判**：算子在真机或周期精确模拟器上编译运行、校验数值精度并测出耗时吞吐，当场即可判定正误与快慢。此时再耗费 Token 让文本 Reviewer 逐行审查代码纯属冗余开销，应当撤除文本审查，将全部预算投入面向硬件基准的持续寻优。

## 第二条范式：逐火循环（Flame-Chase）

2026 年 4 月，张子健（Zijian Zhang）针对算子与系统调优场景提出 Humanize 的第二条核心范式：**逐火循环（Flame-Chase）**，取自《崩坏：星穹铁道》中的“逐火之旅”，意指由特长各异的模型轮流接棒、持续刷新同一份性能基线。

Flame-Chase 直接取消文本 Reviewer，将编译、数值精度校验与硬件性能基准设为唯一门控，让不同家族的模型与原生 CLI 在共享代码库上交替接力。以夏秋季定型的代表组合（`Claude Code` + `Claude Fable 5` 交替 `Codex` + `GPT-5.6 Sol`，亦可混入 `Kimi K3` 等模型）为例：

- **大幅重构型节点（如 `Claude Code` + `Claude Fable 5`）**：敢于打破既有循环骨架与内存布局探索新结构，虽偶发单轮性能回退，却能帮助系统跳出局部极值；
- **精细调优型节点（如 `Codex` + `GPT-5.6 Sol`）**：擅长顺着当前结构逐周期压榨寄存器与流水线效率，但单独长跑时容易困在局部最优内微调。

接力规则极其简明：每棒接手当前代码库与任务状态，唯有通过数值校验且实测性能严格提升的改动才提交为新基线；若发生退化则直接丢弃，交由下一棒异构模型继续冲击（受控消融数据详见[第四章｜Flow 科学](/chapters/04-flow-science)）。

![约束满足与最优化双范式对照](/figures/01-csp-vs-optimization.svg)

*图 1-5：面向约束满足的 RLCR 与面向最优化的 Flame-Chase 构成 Humanize 1 的双范式起点。*

将两条范式并列对照，适用边界一目了然：

| 维度 | RLCR（约束满足循环） | Flame-Chase（逐火循环） |
| --- | --- | --- |
| 数学归约 | 约束满足问题（CSP）：`find x s.t. x ∈ C` | 最优化问题（Optimization）：`min f(x)` |
| 典型场景 | 从零搭建完整项目、复杂系统重构、多模块工程交付 | CUDA Kernel、VLIW/SIMD 内核、底层算子与系统调优 |
| 核心裁判 | 独立文本 Reviewer（Codex）+ 自动化测试与验收清单 | 真实硬件/模拟器编译、数值正确性校验与性能基准 |
| 异构协作 | 分工把关：Builder（Claude）实现 × Reviewer（Codex）审查 | 轮流接力：大幅重构与精细局部调优交替冲击同一基线 |
| 推进与停机 | 围绕只读 Plan 逐项验收，达标或触发熔断 / Human 喊停退出 | 仅保留实测更优版本，在时间与成本预算内持续探底 |

到 2026 年 4 月下旬，社区手中已同时握有面向约束满足的 **RLCR** 与面向最优化的 **Flame-Chase**。既然两类问题已经催生出结构迥异的两条 Flow，后续面对形式化定理证明、学科竞赛、机器学习建模与长程科研任务，势必还会演化出更多专用工作流。继续在绑定特定 CLI 的 Shell 脚本与 Hook 上修补已难以为继，构建一套与具体模型解耦、统一承载各类 Flow 的底层运行时被正式提上日程。

这段跨越三个月的试错、模型换挡与架构大减法，将在[第二章｜通往 2.0 的减法](/chapters/02-road-to-runtime)中展开。

::: details 史料边界与延伸阅读
- **起点与组织变更**：刘思皓在社群口述中提及 2025 年 11 月萌生构想；公开工程链条始于 2025 年 12 月 22 日建仓的 [SihaoLiu/gaac](https://github.com/SihaoLiu/gaac)（2026 年 1 月 5 日首提交）、2026 年 1 月 12 日提交的 [PolyArch/humanize v1.0.0](https://github.com/PolyArch/humanize/commit/888451dbe0baf71b006f03961b7eb06939c100bf) 以及 2026 年 1 月 14 日的 GAAC 弃用提交。仓库早期曾使用 `humania-org` 组织名，2026 年 4 月中旬迁至 `PolyArch`。
- **个人验证时间线**：`tcg-rs`（2026 年 2 月 8 日首提交，原仓库地址 `zevorn/tcg-rs` 已 301 重定向至 `gevico/tcg-rs`）与 `cosim-gpu`（2026 年 3 月 8 日首提交）初版均完成于深入使用 Humanize 之前，用于检验单兵 Agent 能力；3 月下旬起切入 Humanize（`cosim-gpu` 于 3 月 18 日将 `.humanize` 加入 `.gitignore`，`tcg-rs` 于 3 月 30 日更名为 `Machina` 并在 4 月 4 日采用 `.humanize/plans/`）。
- **术语来源与统计标准**：“Harness 工程就是控制论”及 PR #81 的 PID 映射均是 Humanize 社区在实战中提炼的工程类比（与 OpenAI 原文表述区分，且 PID 在 4 月与 6 月有过不同职责分配）；长尾对照表中的 Builder 二八 Token 分布来自社区多轮运行观察，Reviewer 列呈现相对趋势；脱敏反思机制按 `methodology-analysis-prompt.md` 与 `loop-read-validator.sh` 执行脱敏并由 Human 确认后提交 Issue。
- **延伸阅读**：完整论文编号、幻灯片与仓库索引见[附录 A｜论文与仓库索引](/appendix/a-resources)，详细核查与版本勘误见[附录 B｜史料核查与勘误](/appendix/b-errata-and-archive)。
:::
