# 26｜两小时网课、`Manual Coding` 与 `hmz` 三个月连续发版

<div class="story-meta">
  <span>时间：2026 年 9 月至 12 月 1 日</span>
  <span class="story-tag">#ManualCoding</span>
  <span class="story-tag">#ReferenceCoding</span>
  <span class="story-tag">#hmz演进</span>
</div>

<div class="story-meta-links">

关联正篇：[第三章｜Humanize 2.0](/chapters/03-humanize-2-runtime) · [第八章｜范式、上下文与形式化门禁](/chapters/08-paradigm-context-and-formal-gates) · [第九章｜算力经济学与多 Agent 拓扑](/chapters/09-economics-infra-and-topologies)

</div>

如果说朱力耕（Ligeng Zhu）在 2026 年秋冬季不断把 Humanize 推向更大的科学难题，张子健（Zijian Zhang）则把这几个月过成了一场持续不断的版本发布与观念刷新现场。从 `hmz` 周报、桌面端发版、B 站跨界演示，到深夜群里一句接一句掷地有声的工程断语，社区里好几个广为流传的新词都出自他手。

9 月 11 日，他先交出一份一口气包含 10 项特性的 `hmz` 周迭代日志：`$flow` 一行启动、`/resume` 无参恢复、多面板 `/monitor`、11 个子命令 `--json`、分级故障切换，以及单轮静默超 15 分钟自动判定卡死并重试。隔天聊起当时火热的 MCP 协议，他泼了一瓢清醒的冷水：MCP 是前 Agent 时代的传统重设计，如今强模型更喜欢带 `--help` 的自解释 CLI 和渐进式披露的纯文本页面。9 月 20 日，看着 Claude 自己把 `hmz` 的 Spec 写得头头是道，他更是顺嘴调侃：“我现在甚至觉得 Spec 主要价值在于防止我本人提出一些破坏性更改要求。”

9 月 29 日晚上，张子健做了一次让全群一时沉默的随手实验：他把去年给本科生讲课的 PPT 丢给刚刚发布的 `Opus 5.5`，烧掉约 1,000 美元等值 API Token（按月订阅折算还不到 30 美元），直接生成了一部两小时带动画讲解与配音的完整课程视频。他在群里留下一句让全场沉默的感叹：

> “用去年我给本科生讲课的 PPT 测了下 Opus 5.5 生成 2 小时视频，比我讲得好多了。大概花了 1,000 美元的 Token，换算订阅还不到 30 美元，网课这个行业不存在了。”

进入 10 月，他的精力全扑在重构开发者交互体验上。10 月 4 日到 11 日，他干脆推翻自己几个月前的旧分类，宣布 **Vibe Working 与 Auto Working 必须彻底分家**：Auto 范式用来长时间攻坚克难，Vibe 范式则希望功能瞬间做完，本质是比 Auto 难得多的控制问题。纯终端 TUI 信息密度太低、没法给并发任务发消息推送，于是他确立 **远端 Daemon + 本地 GUI** 架构，以惊人节奏连发三个里程碑：10 月 10 日推出支持 `uv tool install hmz` 的 `v0.1.0`；10 月 13 日上线带 SSH 直连远端守护进程的 `v0.2.0-beta.2`；10 月 17 日正式发布 **`v0.2.0`**，一次性端出签名版 macOS 桌面端、重构后的 `hmz web`、`Exomyth` 火焰图、`/btw` 旁路多对话与 `CogAnchor` 代理网关；10 月 20 日再补上无工作区新建 Epic 与会话隔离的 `v0.2.1`。连我都忍不住在群里感叹，点开新版交互动画文档，“整个人都年轻了”。

代码之外，他在 10 月下旬接连抛出了两个引发深思的观点。10 月 22 日一早，他判断逐层锁死内部实现的 Spec Coding 正在过时，未来 Human 只需写清工作环境、功能特征和对外接口，内部实现交给模型演化，并将其命名为 **`Manual Coding`（用户手册编程）**，下午又补上一句广为流传的概括：“屎山的本质是正则化不足。”一周后的 10 月 29 日，他把概念继续收紧为 **`Reference Coding`**（只写类似 CLI 参数说明与 API 契约的参考页，顺口称作“产品经理式编程”），引发全群关于最小维护粒度与代码责任边界的大辩论。

同一周里，他还在 B 站玩出了一连串多模态实测：10 月 25 日初试 `Opus 5.5` 驱动 Blender 建模觉得吃力，次日改用 `GPT Image 2` 生成多视角参考图配合投影法比对，成功让模型自己修正视角漂移，并在 10 月 28 日放出从单张手稿跑通 MMD 建模、绑骨、物理与运镜全流程的演示视频；接着又连发四期数学形式化科普视频，还晒出用 `Opus 5.5` 做的互动芯片制造电子书 `icfab`。

进入 11 月，他的观察愈发直指基础设施本质：11 月 2 日点出“Prompt 的本质是动态参数”；11 月 11 日提出推理档位会逐渐消失的 **Effort 淘汰论**；11 月 13 日在 MFCP 开源实践分享会上完整拆解 Humanize 运行时、Flow 科学与 `Outworlder`；11 月 16 日把共享 CI 与构建从 `Environment` 剥离成独立 `Service` 层，同时公开立下“`AGENTS.md` 不应超过 50 行”的红线，并提醒大家注意 `Antigravity` 订阅自动化并发的封号风险；11 月 22 日正式发布整合 `Ai-chan` 与系统级沙箱的 **`Humanize Desktop 0.3.0`**；11 月 29 日确认强模型已经能裸跑 SSH 操控远程与 FPGA 后，果断将 `hmz` 下一阶段焦点转向“大量 Session 调度”。

到了 12 月 1 日，他又给全群留下两条非常实用的观察：一条是“中文金丝雀”信号（只要 `Opus 5.5` 突然不跟你说中文了，说明 `CLAUDE.md` 里其他约束也快失效，立刻换会话止损）；另一条是面对各路多 Agent 拓扑仍未统一的感叹，他敲下的那句总结：

> “要是收敛了，`hmz` 就没有存在必要了。”

---

**后记**：这几个月里，张子健一边把 `hmz` 从命令行雏形推上 `v0.3.0` 桌面端与四层架构，一边用一连串一线实测不断划清 Vibe 与 Auto、Spec 与 Reference、Environment 与 Session 之间的工程边界。完整架构与工程演进见[第三章｜Humanize 2.0](/chapters/03-humanize-2-runtime)、[第八章｜编程范式转向、上下文治理与形式化门禁](/chapters/08-paradigm-context-and-formal-gates)与[第九章｜算力经济学、基础设施演进与多 Agent 拓扑](/chapters/09-economics-infra-and-topologies)。
