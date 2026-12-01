# 25｜从 `KDA²` 3.4x、一周四篇论文到 1,737 万行证明之夜

<div class="story-meta">
  <span>时间：2026 年 9 月至 11 月</span>
  <span class="story-tag">#KDA</span>
  <span class="story-tag">#TokenMaxing</span>
  <span class="story-tag">#证明工厂</span>
</div>

<div class="story-meta-links">

关联正篇：[第六章｜Humanize NEXT](/chapters/06-humanize-next) · [第八章｜范式、上下文与形式化门禁](/chapters/08-paradigm-context-and-formal-gates) · [第九章｜算力经济学与多 Agent 拓扑](/chapters/09-economics-infra-and-topologies)

</div>

2026 年 9 月到 11 月，如果你每天翻一遍 Humanfia.ai 群聊，总能隔三差五撞见朱力耕（Ligeng Zhu）往群里丢出一条很有分量的链接：上午是算子加速曲线，下午是 arXiv 论文 PDF，半夜又能甩出一篇让全群睡不着觉的形式化证明预印本。

9 月 11 日，外界还在把 NVIDIA 内部的几条 GPU 算子 Agent 路线传成“内部赛马”，朱力耕直接把 `KDA²`（`Kernel Design Agents` 结合 `CAKE`）优化 Kimi Delta Attention 算子的加速曲线贴进群里：性能从 `1.0x` 一路拉到 **`3.4x`**。到 9 月 29 日，他干脆用两行极简判词给这场争论划清正交边界：固定 DSL 时 `KDA` 压过 `/goal`，固定 Harness 时 `CAKE/TIRx` 压过 `CuTe`，合到一起才跑出 `3.4x`，成果还顺手进了 CMU MLSys 开源课程仓库，同时对外开放 `KDA wishlist` 接受社区许愿算子。

那阵子他一边帮刘思皓（Sihao Liu）向 NVIDIA 管理层促成开源贡献批准，一边在群里高频输出对多 Agent 工程的冷峻判断。9 月 28 日，大伙吐槽长程监控 Subagent 动不动“消极吃空饷”，他一句话切中要害：

> “`subagent` 是弱控制、弱启动、弱退出。`watch` 很耗 Token，比较合适的是定期起一个 Session，有进展就继续，没进展就退出。”

到了 10 月 4 日，复盘完三个月 Humanize 实践后，他又把项目名字翻出来点题：“回到项目名字本身，`humanize the agents`，Human 几十年几百年打磨出来的工作流肯定是有一些道理的。”这套把机械调度和定期清理交给确定性脚本的习惯，直接帮他在 `KDA for KDA` 里刷出最佳成绩。

进入 10 月，朱力耕的发布频率明显加快。10 月 5 日凌晨，分布式 DAG 把 Humanize 重新推上 `Lean-Eval` 榜首；同一天，他与刘思皓做客播客《涌现 Lab》的对谈上线，标题直白写着“跑掉四五千万人民币等值 Token 之后”；10 月 8 日到 12 日，短短一周之内，他先放出 Humanize V1 论文 `arXiv:2610.08900`，紧接着一次性放出三篇覆盖科学奥赛、机器学习工程与几何化猜想形式化的 arXiv 新论文（`2610.13632`、`2610.13494`、`2610.13897`）。聊到有人担心自己学不动 Lean，他顺口回了一句：“主要是以后的 Lean 也不用 Human 来写。”

10 月 28 日，他正式公布 `Humanize-Prover` 完成四维挂谷猜想形式化，并给分层算力划好账本：底层证明执行可以下放给开源模型，高层拆解与调度仍要靠最强模型。11 月 7 日他在 UCSD MLSys 讲完 *From Tokens to Productivity*，两天后群里围绕“大模型商业终局是不是只能卷消费级流量”吵得不可开交，朱力耕直接搬出制药巨头礼来 2026 年前三季度 672 亿美元利润超过七家头部 AI 企业营收总和的硬账本，点出科学发现与工业工程的真实空间，并断言“数据终会过期，思维方式和时间才是护城河”。11 月 10 日他进一步把 `Humanize-Prover` 背后 **350 万条引理毫秒级检索** 的能力公开展示了出来，提出 `Proving as a Service`（让形式化证明像 CI 一样每天跑）；11 月 18 日又把大模型量化配方工具 `humanfia/qda` 推上开源仓库。

最出人意料的一幕落在 11 月 20 日临近午夜。刘思皓往群里丢出一份 `alpo.ge/remark.pdf`，朱力耕几分钟内查清背景，在群里发出一声感叹：

> “一个数学家 token maxing 6 周，25 万页证明。`token maxing = intelligence maxing`。”

不到 48 小时，Lean 与 Mathlib 社区联合确认这份 **1,737 万行** 的黎曼猜想 Lean 证明仅依赖三条标准公理且内核验证通过，全群一边感叹这项突破，一边忍不住用黑色幽默互相打趣。有社区成员调侃：“问：黎曼猜想是什么？Claude：我猜你想问的是黎曼定理。”刘思皓听完更是忍不住感慨：“想想你的博士生导师说：下个月记得把黎曼猜想做出来。”

从 9 月底张子健用不到 30 美元订阅做出两小时网课时朱力耕那句“Human 的作用变成了发认证和许可的机构”，到 11 月中旬群友 B 站演示视频引来直投私信时他秒回的一句“苟富贵，分 token！”，这位串联起整个 Humanfia 跨机构团队的发起者，在三个月里把“怎么把算力真正换成硬结果”这件事一路推到了台前。

---

**后记**：朱力耕在这几个月里连贯推进的 `KDA²`、`QDA`、四篇 arXiv 论文、`Proving as a Service` 与“机械控制省 Token”原则，共同把 Humanize 从一个编程循环扩展成了面向算子、数学与机器学习工程的实证平台。完整数据与形式化验证演进见[第六章｜Humanize NEXT](/chapters/06-humanize-next)、[第八章｜编程范式转向、上下文治理与形式化门禁](/chapters/08-paradigm-context-and-formal-gates)与[第九章｜算力经济学、基础设施演进与多 Agent 拓扑](/chapters/09-economics-infra-and-topologies)。
