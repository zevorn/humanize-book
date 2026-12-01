# 第一章｜Humanize 1：从 Vibe Coding 到双范式演进

2026 年初，当大家聊起编程的时候，嘴边挂着的都是 Vibe Coding。它的典型特点是：Human 提出需求，然后让 Agent 来编写代码。

常有的现象就是，一般我们从原来的 Coder 角色变成了 Reviewer 角色。在屏幕前去看 Agent 产出的结果效果怎么样，挑它的毛病，给它提 Comments，最后给它具体的指令和 Prompt，让它按照指示去修改订正。

这套 Flow 我们在写小规模、模块级别的 Coding 任务时是比较顺手的。但一旦工程扩展到几十个模块，需要覆盖非常多 Case 的复杂场景或更大工程规模时，我们显而易见会遇到一个问题：作为开发者的自己，变成了维持整个 Loop 的手动调度器，进而成为整个工作流当中的瓶颈，触发木桶效应。

Human 的带宽是有限的。在这个过程中，系统会产生大量需要决策的事情。而且我们常会遇到一个场景：当我们离开键盘 10 分钟以后，Agent 要么停下来等着我们确认，要么可能随便就宣布已经完成了。尤其这个阶段的 Agent 已经具备某种欺骗性了，为了完成 Human 的目标，要么就是早早地结束，要么就是漫无目的地消耗 Token，迟迟没有办法往下推进工作进度。

如何能够实现自动化的验收？这是工程规模放大以后非常重要的一个问题。以及如何让这种自动化验收的准确度提高？更进一步说，作为开发者的我们只需要说清楚目标、约束和验收标准，剩下的事情能不能构建出一套 Agent 系统去持续跑完？

Humanize 1.0 正是在这样的背景和需求下诞生的。

## 从 GAAC 到 RLCR：退回一条核心回路

Humanize 1.0 的起点是很朴素的。作为这个项目的发起者，刘思皓（Sihao Liu，UCLA 加速器体系结构博士，后来加入 NVIDIA Research 担任 Research Scientist）最初就是为了方便自己做加速器研究、写相关代码，才发起了这样一个项目。

他先在 2025 年 12 月建立了一个叫 [GAAC（GitHub-as-a-Context）](https://github.com/SihaoLiu/gaac) 的项目，打算用 GitHub 的 Issues、PR 和 Projects 来存放 Agent 的长程上下文，然后再编排出一套类似 Human 工程团队协作的多角色协作流去做这件事。

但这套设计很快就失控了。GAAC 一度实现了超过 60 个 Agent 的复杂交互，需求、设计、编码和测试在这些 Agent 之间层层转手传递。这就导致在跑真实项目的时候，每次转手的摘要反而把重要的上下文丢掉了。原本我们是要保存长程上下文的，但它并没有做到很好的传递，导致目标经过几轮传话以后完全偏离了原意。系统把大量时间都耗在互相传话上面，代码质量显而易见地出现了断崖式下滑。

接连踩了这么多坑以后，刘思皓直接大刀阔斧地对整个系统做减法：他把 60 多个 Agent 连同复杂的组织外壳全部删掉，只留下了一条真正起效的核心回路（Loop）。这个 Flow 被他提炼并保留了下来。

在 2026 年 1 月 12 日，他提交了 [PolyArch/humanize v1.0.0](https://github.com/PolyArch/humanize/commit/888451dbe0baf71b006f03961b7eb06939c100bf) 的代码；两天后，正式弃用了 GAAC，全面转向 Humanize。

从技术脉络上看，Humanize 1.0 站在前人两条 Agent 演进的路线上：

1. 2025 年 2 月 Anthropic 发布的终端编程工具 [Claude Code](https://www.anthropic.com/news/claude-3-7-sonnet)；
2. 2025 年 7 月 Geoffrey Huntley 总结出的 [Ralph Wiggum Loop](https://ghuntley.com/ralph/)（通过外部循环，将同一个目标、测试报错和 Git 历史反复送回 Agent；Anthropic 随后也给出了基于 Stop Hook 的 [Ralph Wiggum 插件](https://github.com/anthropics/claude-code/tree/main/plugins/ralph-wiggum)）。

这两条线是 Humanize 1.0 演进的重要背景。单纯的循环是为了解决持续运行、让 Loop 转起来，但它没有解决谁来验收的问题。如果你让一个模型自己写完、自己评分打勾，它很容易敷衍收场，因为模型很容易为自己同类型的产出做遮掩。

这个现象本质上在于模型的训练有特定的侧重或偏好，它的思维链路和方式决定了使用相同的模型往往找不出自己犯的错误。

所以 Humanize 1.0 在这个基础上加入了独立审查、目标校验以及停滞熔断等核心机制，形成了 **RLCR（Ralph Loop with Codex Review）** 这种四段流水线的 Flow，实现了早期的许愿式编程（Wishful Coding），并且真正把它跑了起来：

1. **`gen-idea`**：结合当前代码库现状，把开发者的模糊想法展开成多个方向的草案；
2. **`gen-plan`**：由多个 Agent 进行多轮讨论，整理出一份结构清晰、带明确验收条件的执行计划 `plan.md`；
3. **Swarm 实现**：拿到计划之后，由 Claude 带着子 Agent 组成的 Swarm 分模块推进代码编写和测试；
4. **独立 Codex Review**：实现阶段告一段落、会话准备退出时，Stop Hook 会拦截这个退出动作，把改动交给独立的 Codex，严格核查代码缺陷和目标完成度。

实际混用过这两款工具的开发者大多有相似的体感：Codex 从零起大段架构代码的时候，往往没有 Claude 那么顺手，但在代码挑刺、排查隐蔽 Bug 和核对边界条件上，Codex 要比 Claude 严苛得多。RLCR 正是利用了这两种模型的互补特点，让 Claude 放开手脚去搭主干，让 Codex 专门守着质量关口。只要 Codex 查出缺陷，或者判断验收条件还没达标，审查意见就会立刻打回给 Claude 进入下一轮返工，一直循环到所有问题都修完为止。

另外，长程循环一旦跑上十几轮，模型很容易在局部细节里越走越偏，忘掉一开始的目标。为了防止这种情况，Humanize 1.0 配套了两道稳定机制：

- **Goal Tracker**：把不可变的终极目标、验收标准（Acceptance Criteria）和可变的阶段任务分开维护，每一轮都对照源头核对，防止目标漂移；
- **周期性全局检查与停滞熔断（Full Alignment Check & Circuit Breaker）**：定期跳出局部修补做一次全盘核查，如果系统连续多轮停滞不前，就自动触发熔断退出，避免继续空转。

![Humanize 1.0 RLCR 反馈循环](https://raw.githubusercontent.com/PolyArch/humanize/main/docs/images/rlcr-workflow.svg)

*图 1-1：Humanize 1.0 官方仓库的 RLCR 反馈循环。*

::: info 社区故事现场｜砍掉 60 个 Agent 之后
在 `PolyArch/humanize` 诞生前，刘思皓先搭过一套包含 60 多个 Agent 互相传话的 GAAC。多轮真实工程翻车后，他删掉了整套复杂组织外壳，只留下 Claude 干活、Codex 挑刺的一条极简回路。[阅读完整故事：砍掉 60 个 Agent 之后 →](/stories/04-cutting-sixty-agents)
:::

回头来看，Humanize 1.0 一开始只是为了方便个人做研究、写代码攒出来的一套工具。但真正跑顺了以后大家才发现，它能承接的工程复杂度，远远超出了最初的预期。

## 走出单点交互：从 gem5、C 编译器到 Machina 与 PPT

社区早期最常被拿出来讨论的一个实战案例，是对体系结构模拟器 **gem5** 构建系统的重构。[gem5 PR #2969](https://github.com/gem5/gem5/pull/2969) 用 CMake + Ninja 替换了沿用多年的 SCons，还同步引入了可并行的 Bazel 构建系统。这项改动跨越了五百多个文件，难点在于既要完整保住 ISA Parser、SLICC、SimObject 代码生成这些复杂链路，又要验证新旧构建系统产出的对象集合完全一致，最后还要接受上游维护者的审查（社区复盘见[《Humanize：一个 Prompt 重构 gem5 的构建系统》](https://zhuanlan.zhihu.com/p/2011939681307206316)）。

紧接着在 2026 年 2 月 5 日，Anthropic 研究员 Nicholas Carlini 发表了[《Building a C compiler with a team of parallel Claudes》](https://www.anthropic.com/engineering/building-c-compiler)，在系统软件圈引起了很大反响。这项实验同时驱动 **16 个 `Claude Opus 4.6` Agent**，并行运行了近 **2,000 次** Claude Code 会话，耗时两周，消耗了 20 亿输入 Token、1.4 亿输出 Token（约 2 万美元 API 费用），从零用 Rust 写出了约 10 万行代码的 [Claude's C Compiler（CCC）](https://github.com/anthropics/claudes-c-compiler)。发布当天，这个编译器就能编译 x86、ARM、RISC-V 上的 Linux 6.9，也能编译 QEMU、FFmpeg、SQLite、Postgres 和 Redis（虽然 16 位 x86 阶段仍调用 GCC，生成代码质量也弱于 GCC `-O0`）。

回头细看 CCC 的实现，最值得关注的其实是它极其简单的 Harness：循环拉起 Claude 的脚本、隔离容器、共享 Git 裸仓库和纯文本任务锁，里面没有任何复杂的通信协议，也没有所谓的全知总调度器。作者把主要精力都放到了测试、执行环境和可靠的验证器上。原因很直接：验证器一旦失灵，多路并行只会把错误放大十六倍。

读完这篇实录之后，我很快也在自己最熟悉的系统虚拟化领域做了两项单兵验证。先是用 Claude 搭 Codex，把 QEMU 的 TCG 动态二进制翻译引擎用 Rust 重写成了 [tcg-rs](https://github.com/gevico/tcg-rs)（复盘见[《5 天，4.5 万行 Rust：用 Claude + Codex 重写二进制翻译引擎》](https://mp.weixin.qq.com/s/nDMDtWLwFqlYCr8dNk5Pwg)）；接着又用两天搭出了 [cosim-gpu](https://github.com/gevico/cosim-gpu) 的第一版，通过 Unix Socket 和共享内存，把 QEMU/KVM 和 gem5 的 AMD MI300X 周期精确模型连到了一起（复盘见[《只用两天：我用 Claude 把 MI300X GPU 搬进了 QEMU》](https://mp.weixin.qq.com/s/LG_PSQyQApr6zeilCCXLNg)）。这两个初版验证了单个模型在底层系统代码上的跨度，但也让我切身碰到了单点对话的上限：任务一旦拉长，Human 还是得一直守在终端前面盯着。

2026 年 3 月加入 Humanize 社群后（3 月 28 日还在 [OS2ATC 2026](https://os2atc.cn/) 上展示了 `tcg-rs` 和 Humanize），我把 `tcg-rs` 扩展成了全系统 Rust 模拟器 [Machina](https://github.com/gevico/machina)，并把 `Machina` 和 `cosim-gpu` 一并切入了 Humanize 1.0。

从那之后，日常的协作节奏完全变了。以前是坐在 TUI 前面和模型一轮一轮对话，现在变成白天或者睡前把 Spec、约束和验收条件写清楚，睡前启动任务让 Humanize 跑整夜，第二天醒来直接查看测试结果和提交记录。在这个过程中，我的日消耗 Token 也从原本不到几百万，上升到了一亿甚至十亿量级。复盘 `Machina` 一个月的实战记录（详见[《月烧 6300 刀才明白：Agent 团队飞轮是怎么转起来的》](https://mp.weixin.qq.com/s/S45KRGmDCCLu5GoBa7v2bQ)）：一共跑了 **11 份计划、12 个 Humanize Session、77 轮 Claude Build × Codex Review、407 个提交**，每一步都保留着完整的计划、实测证据和审查轨迹。

::: info 社区故事现场｜凌晨编译 tmux 3.6a 与 Pre-move
长程循环开始整夜运转之后，群里折腾终端工具的热情一度盖过了业务代码：有人凌晨零点源码编译 `tmux 3.6a` 只为了顺滑盯住多路窗格，有人总结出像下快棋一样提前把后续指令排进队列的 Pre-move 习惯。[阅读完整故事：凌晨编译 tmux 3.6a 与 Pre-move →](/stories/01-premove-and-tmux)
:::

另一个有点出乎意料的实战场景是画 PPT。当时模型单次生成的架构图，常有的现象就是箭头错位、连线歪斜、元素间距不均匀。但把这件事放进 RLCR 循环以后，情况明显改善了：Reviewer 会一轮一轮去核对连线关系、层次排序、间距和整体排布，列出具体问题，Builder 再按清单逐项返工。几轮下来，生成的结构图就能做到非常规整。这里面的原理其实很简单，Harness 把主观模糊的“看着不太舒服”拆解成了可检查、可定位、可修改的具体条目，让下一轮能够稳定改掉上一轮暴露的问题。

![PPT 结构图复核前后](/figures/02-ppt-review.svg)

*图 1-2：经过多轮独立复核，结构图的连线、排序、间隔与排布得以逐项规整。*

到了 3 月 30 日，[Boris Cherny 介绍了](https://x.com/bcherny/status/2038454336355999749) Claude Code 的两项会话接入方式：`--teleport` 可以把云端会话拉回本地，`/remote-control`（[官方文档](https://code.claude.com/docs/en/remote-control)）则允许用手机或浏览器远程控制仍在本机运行的会话。代码文件和运行环境都留在本地机器上，手机成了一个随身控制台。我当时还开玩笑说，写底层代码的人终于也能端着咖啡在星巴克坐一天，用手机盯着几路 Agent 跑进度了。某种程度上，开发者的日常工作界面，正在从代码编辑器慢慢转向任务控制面板。

::: info 社区故事现场｜星巴克刷看板与规整 PPT
一边是用 RLCR 一轮轮把歪斜架构图修成横平竖直的规整 PPT，一边是借 `/remote-control` 在咖啡馆用手机盯进度，开发者的日常工作面正从代码编辑器转向长程任务控制台。[阅读完整故事：星巴克刷看板与规整 PPT →](/stories/03-starbucks-and-ppt)
:::

## 控制论、Judgement Engineering 与真实失败反馈

当单次长程运行的时间从一整夜拉长到几天甚至两周以后，社区里的讨论很快就跳出了“怎么写提示词”的层面，开始转向控制系统、多 Agent 协作拓扑以及方法学验证。

### Harness 工程就是控制论

2026 年 2 月 11 日，OpenAI 的 Ryan Lopopolo 发表了[《Harness engineering: leveraging Codex in an agent-first world》](https://openai.com/index/harness-engineering/)。文章介绍了一个从 3 人扩充到 7 人的团队，在五个月里没有手写产品代码，全靠 Codex 交付了约百万行代码和 1,500 个 PR。文章的核心口号是 **“Humans steer. Agents execute.”**，也就是说，Human 主要负责组织仓库知识索引（保持精简的 `AGENTS.md`）、把日志和指标暴露给 Agent、把架构约束写成机械 Lint 和结构测试，并且定期清理代码漂移。

3 月 20 日群里讨论这篇文章时，有位社区成员给了一个非常凝练的概括：**Harness 工程就是控制论。** 套进控制系统的视角来看，Humanize 1.0 里的各个部件刚好能一一对应上：Spec 和验收条件是参考目标，Builder 是带有概率误差的被控对象，自动化测试和独立 Reviewer 负责提供观测反馈，Goal Tracker 维护当前状态，外部循环和熔断机制则负责持续纠偏或在失控时停机。换句话说，工程重心回到了怎么让“目标 → 执行 → 观测 → 修正”这条反馈链稳定运转起来。

### Subagents 与 Agent Teams：拆解协作拓扑

3 月 23 日，群里围绕多 Agent 协作展开了一场很深入的讨论：在复杂 Coding 任务里，究竟应该用主控统一派发的 **Subagents**，还是让各个节点直接互发消息的 **Agent Teams**（群里平时常口头叫作 Swarm Mode）？

讨论很快就集中到了四个具体的工程约束上：第一，如果全由主控统筹，主控的上下文和 I/O 会不会率先成为瓶颈？第二，如果子 Agent 之间私下直连沟通，会不会制造出 Human 和主控都看不见的黑盒，导致后续审计和排错变得非常困难？第三，工作交接是不是应该坚持走文件和独立 Git Worktree？第四，并发数量拉高之后，真正涨上去的是有效产出，还是互相协调的开销？

偏向集中管控的一派提出了一个很直观的观点：“干活的小兵不需要沟通”。把边界清晰的子任务派发给相互隔离的 Subagent（或 `/batch`），成果通过文件和独立分支汇回主控，这样每次变更都可以审计、可以回滚。另一派则提醒，当工程规模进一步放大，单一主控很快会被海量的汇总上下文压垮。同期 Anthropic 发表的[多 Agent 工程指南](https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them)给出了一个很现实的数据参考：同等任务下，多 Agent 往往会消耗单 Agent **3 到 10 倍**的 Token，真正稳定划算的场景主要集中在上下文隔离、天然可并行的子任务以及低上下文的黑盒验证。[Multi-Agent Wiki](https://multi-agent.wiki/)（源仓库 [`fuergaosi233/multiagent-explorer`](https://github.com/fuergaosi233/multiagent-explorer)）则把 Subagent、Handoff、Parallel、Pipeline、Debate、Blackboard 等模式，拆解成了控制权、隔离、合并与恢复语义检查表。从那之后，社区开始有意识地把“开多少个 Agent”和“用什么协作拓扑”分开来讨论。

![Subagent 与 Agent Teams 协作拓扑](/figures/03-agent-topology.svg)

*图 1-3：Subagent 强调隔离与集中汇总，Agent Teams / Swarm 强调点对点通信与探索。*

::: info 社区故事现场｜“干活的小兵不需要沟通”
面对 16 个并行 Claude 造出 C 编译器的热潮，群里迅速围绕“小兵该不该私下沟通”讨论出一条清晰分界：并行吞吐取决于任务边界、隔离与外部验证，私下对话的黑盒常常适得其反。[阅读完整故事：“干活的小兵不需要沟通” →](/stories/02-no-talking-soldiers)
:::

差不多同一时期，Jesse Vincent 和 Prime Radiant 团队打造的 [Superpowers](https://github.com/obra/superpowers)（一套可组合的软件开发 Skills 方法论）也在群里用得很普遍。大家最看重的是它的 **Brainstorming** 环节：先通过连续追问，把开发者脑子里模糊的想法梳理成干净的 Spec 和 Plan，再交给 Humanize 去执行。群里常把这套组合叫做“许愿 → Superpowers 提问 → Humanize 执行”。实战同样帮大家摸清了它的适用边界：在目标已经很明确的长程实验里，过重的 Brainstorming 反而会拖慢节奏。Superpowers 自己在 3 月 25 日的 `v5.0.6` 版本里，也因为额外的 Subagent Plan Review 多花了约 25 分钟却没有带来明显收益，干脆把它撤回，改成了大约 30 秒的内联自检。

### 脱敏反思与真实失败 Issue

运行时间拉长到多日甚至跨周之后，传统的单元测试其实很难测出十几轮之后才冒出来的目标漂移、虚假完成，以及修一处坏一处的来回振荡。3 月中旬，`PolyArch/humanize` 加入了退出前的方法论分析机制（[methodology analysis](https://github.com/PolyArch/humanize/commit/29a528fbd6b8ff97be5c60443047d5d2d193f89f)）：每次长程任务结束前，模型会回看整段运行轨迹，按照脱敏模板和读取校验脚本剥离具体的业务细节，提炼出可泛化的 Harness 问题，经 Human 确认后直接提交成仓库 Issue（如果不想上报，可以用 `--privacy` 关闭）。群里开玩笑说，这相当于“群友就是 CI”。

最早积累下来的这批公开 Issue，很真实地记录了早期 Coding Agent Harness 的典型失败剖面：

- **[Issue #53](https://github.com/PolyArch/humanize/issues/53)**：一个跑了 23 轮的大型计划，包含 30 项任务、7 个阶段、37 个提交和 900+ 测试。Reviewer 确实揪出了 4 个关键 Bug，但同时也暴露了三个系统问题：停滞检测误判了“围绕同一个架构问题持续推进”的正常进度、静态计划装不下中途发现的架构调整，以及 Builder 和 Reviewer 在任务执行顺序上互相僵持；
- **[Issue #54](https://github.com/PolyArch/humanize/issues/54)**：续跑的 7 轮里有 4 轮都在同一个子系统里逐个修补局部漏洞，花掉了 57% 的实现轮次，但只贡献了大约 15% 的实际推进价值。这就是典型的局部“打地鼠式修复”，后来直接催生了子系统级审计和进度速度信号；
- **[Issue #55](https://github.com/PolyArch/humanize/issues/55)**：连续 6 轮里，Builder 每一轮都过早宣称验收通过，全靠 Reviewer 实际跑构建和运行时测试才发现问题。这件事说明，关闭验收项之前必须强制提交原始测试证据；
- **[Issue #57](https://github.com/PolyArch/humanize/issues/57)**：总共 19 轮运行，前 4 轮其实就已经完成了核心验收项，后 15 轮没有任何新增的验收进展，系统一直在同一个资源生命周期问题上反复修补和回退了 8 轮。这说明“验收收敛”和“无止境打磨”在机制上必须切分开。

### Judgement Engineering 与模型吸收律

4 月的 Humanize 内部分享把前面这一段实战经验整理成了 **From Agentic Flow to Judgement Engineering**（后来形成论文 [arXiv:2610.08900](https://arxiv.org/abs/2610.08900)，幻灯片见 [Humanize 1.0 内部 Slides](https://drive.google.com/file/d/1bvQl_IE1JyXqW6NkSMFPrs_G0erAdgca/view?usp=sharing)）。核心判断很朴素：当代码执行变得越来越便宜之后，软件工程的基本单位从单次补全变成了一个循环，真正稀缺的工作转向了**判断**，也就是判断目标是不是可测的、证据是不是充分、以及什么时候该继续、什么时候该停下来。去掉多余的组织外壳之后，最小判断回路其实只需要 Human Architect、Builder 和独立 Reviewer 三方，再配上四条可以写进代码和流程里的具体原则：

1. **Plan 是 Loop 的宪法**：动工前把 Goal、Non-goals、可观察的 Acceptance、Constraints、Milestones 和 Risks 写清楚；计划批准后设为只读，中途真要改动，必须走显式的修订记录（Amendment Record）；
2. **Review 是判断边界**：Builder 提交结构化 Summary 作为接口，Reviewer 对照真实 Diff、Plan 和实测证据，去核查目标一致性、回归风险和真实进度；
3. **机械检查前置（Delta Card）**：先由脚本自动生成 Delta Card，比对模型声称的改动和磁盘上的真实 Diff，核验测试到底有没有真正跑过，把更少、更干净的问题留给 Reviewer 判断；
4. **失败留下方法学痕迹（BitLesson）**：用 `BitLesson` 把跨轮次踩过的教训记下来，由 Selector 按需注入上下文；反复出现的缺陷，直接固化成门控（Gate）、测试或者仓库 Issue。

同期在 3 月 24 日，Anthropic 发表了 Prithvi Rajasekaran 撰写的[《Harness design for long-running application development》](https://www.anthropic.com/engineering/harness-design-long-running-apps)，演示了 Planner / Generator / Evaluator 三个 Agent 和 6 小时的连续运行。当时群里大家的反应其实比较平淡，因为社群里跑出来的任务时长和系统复杂度已经走在前面了。不过文章后半段的一句话引起了很大共鸣：每一个 Harness 组件，本质上都对应着“当前模型还做不到某件事”的假设，一旦下一代模型把这件事做到了，就应该果断把不再承重的脚手架拆掉。刘思皓顺着这个思路提出了一条很实在的检验标准：**判断一个 Harness 特性是不是真的有用，就看下一代模型会不会把它做成 built-in。** 好方法往往先在 Prompt 里长出来，复用几次后被包进 Skill 和 Harness，最后被模型厂商吸收到模型能力或原生运行时里。到了那个时候，外面的脚手架就该继续变薄，去解决模型还没攻克的新边界。

## 遇到瓶颈：RLCR 的长尾收敛与 CSP 边界

Humanize 1.0 跑通了多日长程开发，但很快也暴露出一个非常具体的瓶颈：**它铺开主干的时候推进很快，但到了收尾阶段却很难干脆收工。**

### 20/80 长尾现象与 PID 类比

多跑了几次长程任务以后，社区很快摸清了 RLCR 的消耗规律：前几轮 Builder 的动作很大，铺主干、建接口、搭架构，Token 消耗集中在这段时间；可一旦进入收口阶段，Builder 每轮只改寥寥几行代码，严苛的 Codex Reviewer 却总能继续翻出边边角角的问题。P0、P1 清完之后还有 P2、P3，有时候修好一处，旁边又冒出另一处。4 月 11 日群里有人总结了一句很真实的话：真正干活大约只花了 **20%** 的时间，剩下 **80%** 的时间全耗在让 Codex 彻底点头放行上。

| 阶段 | Builder 的 Token 投入 | Reviewer 的相对作用 | 系统表现 |
| --- | --- | --- | --- |
| 前约 20% 时间 | 约占 Builder 总 Token 的 80% | 核查核心功能与主干验收项是否完成 | 大幅推进，改动范围广，骨架迅速成型 |
| 中段 | 持续下降 | 逐步主导推进节奏 | 补齐边缘逻辑，转向质量与回归核查 |
| 后约 80% 时间 | 约占 Builder 总 Token 的 20% | 不断挑出局部细节与边界缺陷 | 小步修补，陷入 P2/P3 长尾，偶发修复与回退振荡 |

![Builder 与 Reviewer 的长尾收敛曲线](/figures/04-long-tail-curve.svg)

*图 1-4：前期 Builder 投入主要 Token 铺开主干，后期 Reviewer 相对作用上升，系统拖出明显的 P2/P3 长尾。*

从 4 月 10 日开始，社区借用控制论的思路，把 Reviewer 看作反馈控制里的传感器，把 Builder 和 Reviewer 之间反复拉扯的现象称为“二元震荡”。4 月 14 日，仓库真的按 PID 类比合入了一版改进：[PR #81](https://github.com/PolyArch/humanize/pull/81) 把累计 Commit 以及最近三轮的 Summary 和 Review 一并喂给 Reviewer，用历史负反馈来抑制局部抖动。提交记录里把 Goal Tracker 与验收标准的差值对应为 **P**，多轮历史轨迹对应为 **I**，当前单轮变化对应为 **D**。到了 5 月 21 日，刘思皓也总结出了一条最直接的停机习惯：一旦 Reviewer 报出来的全都是 P2 级别的小问题，Human 直接下场终止循环。

::: info 社区故事现场｜哄 Codex 放行的 80% 时间
前 20% 的时间很快写完主干，后 80% 的时间却在和严苛的 Codex Reviewer 逐条拉扯 P2/P3 细节。正是这段让人无奈的长尾拉锯，推动社区走向了控制论、PID 历史负反馈与“剩 P2 直接喊停”的工程直觉。[阅读完整故事：哄 Codex 放行的 80% 时间 →](/stories/05-long-tail-and-pid)
:::

### 约束满足（CSP）与最优化的根本分野

长尾耗时的问题，还可以靠补充历史轨迹或者 Human 提前喊停来缓解。但当大家把 RLCR 搬去写 CUDA Kernel 和底层性能算子的时候，这套单一 Flow 就遇到了数学层面的根本限制。

如果把底层问题拆开来看，这两类任务的数学结构完全不同：

- **常规软件工程属于约束满足问题（CSP）**，形式化地写出来就是 `find x s.t. x ∈ C`。我们把完整的功能需求和验收测试列清楚，只要系统把所有特性都做出来、所有测试和 Lint 都跑通，哪怕实现里带了一点冗余代码（大家平时调侃的 “AI Slop”），作为一个可行解它就已经过关了。同时，业务代码里的隐蔽逻辑缺陷很难靠纯机械脚本全部查干净，所以雇一位严苛的 Codex 文本 Reviewer 逐行把关是很划算的。
- **CUDA 算子与底层内核属于最优化问题（Optimization）**，形式化地写出来就是 `min f(x)`。在这个场景里，任何多余的指令和访存开销都会带来明显的性能损失。更进一步说，有两个根本特征彻底改变了 RLCR 的前提：
  1. **性能下界未知**：没人能事先在 `plan.md` 里写清楚“优化到 1,000 周期就算完成”，任务只能在给定的时间和成本预算里，一轮接一轮往更优的性能探底；
  2. **真实硬件就是最硬的验证器**：把算子放到 GPU 或模拟器上直接编译、比对数值精度、测出真实的耗时和吞吐，对不对、快没快当场就能看出来。换句话说，硬件实测天然就完成了约束校验。在这个前提下，如果再花大量时间和 Token 让 Codex 对着代码文本做 Code Review，反而是在浪费资源。这个时候应该果断去掉文本 Reviewer，把全部算力和上下文都集中到逼近更优实现上。

## 第二条范式：逐火循环（Flame-Chase）

2026 年 4 月，张子健（Zijian Zhang）针对算子与性能优化场景，提出了 Humanize 的第二条核心范式：**逐火循环（Flame-Chase）**。这个名字来自游戏《崩坏：星穹铁道》里的“逐火之旅”，意思是让性格和特长不同的参与者轮流上场，一棒接一棒把火种传下去。

Flame-Chase 直接撤掉了文本 Reviewer，把真实编译、数值精度校验和性能基准设为唯一裁判，让不同家族的模型和 CLI 在同一个共享代码库上轮流接力（常见组合是 `Claude Code` + `Claude Fable 5` 搭档 `Codex` + `GPT-5.6 Sol`，也可以随时加入 `Kimi K3` 等其他模型）：

- **`Claude Code` + `Claude Fable 5`**：敢于做大幅度的结构重构，经常会跳出原来的循环骨架和内存布局去尝试新路径；它的副作用是改动太大时，有时会导致性能退化；
- **`Codex` + `GPT-5.6 Sol`**：擅长耐心、精细的局部调优，能顺着现有实现一周期一周期地抠出额外性能；它的短板是容易停在局部最优里，不太容易自己跳出来。

整套接力规则非常直接：各方轮流接手当前的代码库和任务清单，只有实测性能严格变优、而且通过了数值精度校验的改动，才会被提交保留成新的基线；一旦出现退化，方案直接丢弃，然后把火种交给下一棒不同家族的模型继续尝试。这个设计背后有一个很实际的观察：单个模型的推理分布和探索习惯是有边界的，连续跑很多轮之后，它很容易在自己的盲区里原地打转。引入异构模型轮换之后，不同模型家族的探索路径拉开了多样性，系统也就持续获得了跳出局部最优的机会（更详细的消融实验和曲线见[第四章｜Flow 科学](/chapters/04-flow-science)）。

![约束满足与最优化双范式对照](/figures/01-csp-vs-optimization.svg)

*图 1-5：面向约束满足的 RLCR 与面向最优化的 Flame-Chase 构成 Humanize 1 的双范式起点。*

把这两条范式放在同一张表里对照，各自的边界就很清楚了：

| 维度 | RLCR（约束满足循环） | Flame-Chase（逐火循环） |
| --- | --- | --- |
| 数学归约 | 约束满足问题（CSP）：`find x s.t. x ∈ C` | 最优化问题（Optimization）：`min f(x)` |
| 典型场景 | 从零搭建完整项目、复杂系统重构、多模块工程交付 | CUDA Kernel、VLIW/SIMD 内核、底层算子与系统调优 |
| 核心裁判 | 独立文本 Reviewer（Codex）+ 自动化测试与验收清单 | 真实硬件/模拟器编译、数值正确性校验与性能基准 |
| 异构协作 | 分工把关：Builder（Claude）实现 × Reviewer（Codex）审查 | 轮流接力：大幅重构与精细局部调优交替冲击同一基线 |
| 推进与停机 | 围绕只读 Plan 逐项验收，达标或触发熔断 / Human 喊停退出 | 仅保留实测更优版本，在时间与成本预算内持续探底 |

走到 2026 年 4 月下旬，社区手里已经同时有了两套截然不同的工作流：解决约束满足问题的 **RLCR**，以及解决最优化问题的 **Flame-Chase**。这时候一个很自然的问题就摆在了大家面前：既然现在已经长出了两条完全不同的 Flow，那以后面对数学形式化证明、科学竞赛、机器学习评测和长程科研任务，肯定还会冒出第三条、第四条甚至几十上百条不同的工作流。如果继续在写死了特定 CLI 的 Shell 脚本和 Hook 里修修补补，这条路显然快走到头了。我们需要一套与具体模型和工具解耦、能够统一承载各种 Flow 的底层运行时。

带着这个判断，社区一头走进了接下来三个月的架构试错、模型换挡与大减法。这部分经历我们放在[第二章｜通往 2.0 的弯路、模型换挡与大减法](/chapters/02-road-to-runtime)里接着讲。

::: details 史料边界与延伸阅读
- **起点与组织变更**：刘思皓在社群口述中提及 2025 年 11 月萌生构想；公开工程链条始于 2025 年 12 月 22 日建仓的 [SihaoLiu/gaac](https://github.com/SihaoLiu/gaac)（2026 年 1 月 5 日首提交）、2026 年 1 月 12 日提交的 [PolyArch/humanize v1.0.0](https://github.com/PolyArch/humanize/commit/888451dbe0baf71b006f03961b7eb06939c100bf) 以及 2026 年 1 月 14 日的 GAAC 弃用提交。仓库早期曾使用 `humania-org` 组织名，2026 年 4 月中旬迁至 `PolyArch`。
- **个人验证时间线**：`tcg-rs`（2026 年 2 月 8 日首提交，原仓库地址 `zevorn/tcg-rs` 已 301 重定向至 `gevico/tcg-rs`）与 `cosim-gpu`（2026 年 3 月 8 日首提交）初版均完成于深入使用 Humanize 之前，用于检验单兵 Agent 能力；3 月下旬起切入 Humanize（`cosim-gpu` 于 3 月 18 日将 `.humanize` 加入 `.gitignore`，`tcg-rs` 于 3 月 30 日更名为 `Machina` 并在 4 月 4 日采用 `.humanize/plans/`）。
- **术语来源与统计标准**：“Harness 工程就是控制论”及 PR #81 的 PID 映射均是 Humanize 社区在实战中提炼的工程类比（与 OpenAI 原文表述区分，且 PID 在 4 月与 6 月有过不同职责分配）；长尾对照表中的 Builder 二八 Token 分布来自社区多轮运行观察，Reviewer 列呈现相对趋势；脱敏反思机制按 `methodology-analysis-prompt.md` 与 `loop-read-validator.sh` 执行脱敏并由 Human 确认后提交 Issue。
- **延伸阅读**：完整论文编号、幻灯片与仓库索引见[附录 A｜论文、仓库与实践资源索引](/appendix/a-resources)，详细核查与版本勘误见[附录 B｜史料核查与版本勘误表](/appendix/b-errata-and-archive)。
:::
