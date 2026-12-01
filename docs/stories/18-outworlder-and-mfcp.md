# 18｜把 Human 请回 Flow 里当节点：141 并发四维挂谷与 MFCP 现场交锋

<div class="story-meta">
  <span>时间：2026 年 10 月至 11 月</span>
  <span class="story-tag">#HumanizeProver</span>
  <span class="story-tag">#Outworlder</span>
  <span class="story-tag">#MFCP现场</span>
  <div class="story-meta-links">

关联章节：[第五章](/chapters/05-human-in-the-loop) · [第六章](/chapters/06-humanize-next) · [第九章](/chapters/09-economics-infra-and-topologies)

  </div>
</div>

2026 年 11 月 13 日晚，MFCP 开源实践分享《Humanize：让 AI Agent 从单次任务走向复杂工程协作》接近尾声。作为主持人，我看着主讲人张子健（Zijian Zhang）翻到最后一页幻灯片，屏幕上定格着“5 到 10 年后调度百万 Agent 攻克可控核聚变”的远景与那句 `Ad Astra`。几分钟前，他刚展示完 `Humanize-Prover` 攻下四维挂谷猜想（OpenAI 问题 074）的硬账本：借引理 AND 拆解、多模型 OR 投机竞速与 350 万条实时引理检索，峰值 **141 个 Agent** 在 **40.6 小时**内写出 **138 万行 Lean 证明**，比单个 `Opus 5.5` Agent 提速约 **94 倍**。全场气氛正停在百路并发的热度上，问答环节一开，我和线上嘉宾刘恺把话头直接拉回了最扎手的工程现场。

我先把高校同学问得最多的 Auto-Research 科研工作流抛了出来：中段实验循环、前段文献调研和后段论文写作该怎么串？张子健答得很坦诚：单是 ICLR 这一届就收到约 **6 万篇投稿**，科研工作流里真正成熟可复用的其实是中段实验循环（比如 `HMA`、`Flame-Chase` 以及稍后开源的量化配方工具 `humanfia/qda`），前后两段受限于团队十来人的精力还没来得及补标准 Flow；而且哪怕到了 2026 年底，前沿模型直接写出来的学术正文依然不够自然，初稿多半还得专门润色并由 Human 精修。

紧接着，讨论落在操作系统、编译器和 Kubernetes 这类缺少单一数值指标的复杂系统上。我在推进 `Machina` 和 `cosim-gpu`，刘恺在做牵涉 Controller、数据库与多后端服务的 K8s 系统，两人遇到的是同一个难题：开局只有一份粗蓝图，放任长程 Agent 跑着跑着就会开始“开脑洞”，写出一套功能勉强能通、但架构别扭得不敢合入主干的怪异代码。我顺势摊出自己在 `Machina` 里摸索出的土办法：先让外层 Agent 定制 Flame-Chase 变体、并行跑出几版候选骨架，由 Human 逐路审 `git diff` 挑出架构最干净的一版，再放回深度循环里补实现和测试。

听完这套做法，张子健现场揭晓了一个连当晚幻灯片都还没放进去的底层改动：

> “大概一个月前，我们在 Humanize 底层做了一个改动，把 Human 的地位提升到了和 Agent 一样的层级。过去大家总觉得 Human 该站在外面当观测者；现在我们在 Flow 里加了一个叫 `Outworlder`（世界之外的人）的组件，它直接以标准 Agent 的形式存在于 Flow 内部。”
> （张子健，2026 年 11 月 13 日 MFCP 分享现场）

有了 `Outworlder`，工作流走到架构选型、方案分歧或阶段验收时，就能像调用普通 Agent 一样写一句 `await human.run(...)`，把 `Markdown` 对比、`Diff` 补丁与测试 `Table` 组装成带 Pydantic Schema 的表单推给 Human 拍板；跑在无人值守的 `hmz exec` 或开启 `/afk` 时，则自动切到 `away` 状态按字段默认值安全回退，绝不把流程悬在半空。为了避免 Human 在十几个并行 Session 里疲于翻日志，他又介绍了桌面端正在打磨的操作员 **`Ai-chan`**，默认锁定 `Read only` 权限去巡查底层进展并汇总冲突，按需才切到 `Full access`。

刘恺接着又抛出了两个非常贴近生产的追问。第一个关于存量系统迁移：企业内部原本就有一套确定性的 Code Review 控制器，监听事件、查库、跑规则再唤起模型审查，迁入 Humanize 后是不是还得在外面粘一层服务？张子健答得非常干脆：**完全不用拆成两套系统。Humanize 的 Flow 本身就是标准异步 Python 文件**，MySQL、PostgreSQL、Redis 和内部审批 SDK 直接 `import` 进来写就行，简单变更靠确定性规则零 Token 放行，高风险路径再拉起异构双 Agent 复核。第二个追问关于长程任务跑偏：如果单路模型半路拐去改偏题模块怎么办？张子健拆成两层来答：首先得按模型性格分工，不能指望 Flow 百分百根治易发散模型的习性；其次在 Flow 层可以组合 **`fixed_interrupt`**（例如每 30 分钟强行中止会话、清空浑浊上下文，只把真实代码进展留在工作区重开新会话）、**渐进式目标（Progressive Goal）**以及 AND/OR 分解，不断把探索半径拉回正轨。

整场交锋的最后一记，落在所有开发者都吐槽过的痛点上：为什么现在很多 Agent CLI 的弹窗提问，总在改架构、动表结构这种大事时一声不吭埋头改完几十个文件，转眼却弹窗问你一个临时变量名怎么拼？张子健没有替框架揽功，把责任划得很清醒：什么时候该开口请示、判断改动爆炸半径的直觉，属于**模型训练层**要解决的校准问题；而 **Harness 与 Flow 层**能做的，是通过 `Outworlder` 把结构化表单与离线回退通道铺平，把人工确认精准埋在 `gen-plan` 定稿、多路 `git diff` 选型和最终合入主干这几个低频高杠杆的确定性关口上。

---

**后记**：2026 年 11 月 13 日晚的这场 MFCP 分享，成了秋末社区里一次非常实在的工程对表。从 Auto-Research 的三段成熟度分化、存量确定性控制器直接融进异步 Python Flow，到 `Outworlder`、`Ai-chan` 与 `fixed_interrupt`，这些一线交锋里的机制拆解分别收录在[第五章｜把 Human 接回 Loop：从 Human Harness 到 Outworlder 与 Ai-chan](/chapters/05-human-in-the-loop)、[第六章｜Humanize NEXT：迈向大规模可扩展 Flow 基础设施](/chapters/06-humanize-next)与[第九章｜算力经济学、基础设施演进与多 Agent 拓扑](/chapters/09-economics-infra-and-topologies)。
