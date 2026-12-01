# 06｜七天造出编译器与 AgentVM，然后被一句反问浇醒

<div class="story-meta">
  <span>时间：2026 年 4 月 22 至 30 日</span>
  <span class="story-tag">#Flow编译器</span>
  <span class="story-tag">#AgentVM</span>
  <span class="story-tag">#DSL之争</span>
  <div class="story-meta-links">

关联章节：[第二章](/chapters/02-road-to-runtime)

  </div>
</div>

2026 年 4 月 22 日凌晨，群里正热闹夸着 Humanize 攒齐了最精炼的 Harness 经验，刘思皓却当场给自家项目泼了盆冷水：“Humanize 是我五个月前做出来的，已经进入生命末期了，全部推翻重写才是正解。”

这话背后是那三周密集袭来的模型换挡。Claude Opus 4.7 刚上线，Kimi K2.6、GPT-5.5、DeepSeek V4 排队涌进群里，大家天天重配 Builder 和 Reviewer；期间还有人挖出 Claude Code 一条强行限制回复少于 25 词与 100 词的系统提示词，直接把模型推理压垮，群里齐声感叹“高端的降智只需要朴素的手法”。靠 Shell 脚本绑死单一 CLI 的 Humanize 1.0，确实走到了头。

当天早上八点多，刘思皓甩出 Humanize 2 的三层构想：`humz` 描述工作流，`hcc` 把它编译成类似 Stop Hook 的脚本，`hvm` 充当虚拟机执行。机械流程交给脚本，判断力留给大模型。有群友立刻补刀：“让大模型管流程，连原样复制都能出错。”

4 月 23 日晚八点，刘思皓留下一句“睡不着，起来写 Humanize 2”，接着开启了社群最具体系结构气质的一夜。他把开发流程画成 **DFG（Development Flow Graph）**：节点是 Agent，输入输出归为 `Codebase`（变量）、`Context`（隐式值）、`Prompt`（谓词）、`State`（控制标记）四类；每节点最多四进四出、三态组合出 `3^8 = 6561` 条 CISC 指令，再砍成 10 条核心 RISC 原语。照这套映射，Token 消耗对应芯片功耗，模型对应微架构，连难测的 Flow 评测都能拆成指令级微基准（micro-benchmark）。

就在当晚，群里定格了贯穿全书的一句话：

> LLM is the new processor, Agent Flow is the new code. 程序员从“写代码描述程序的功能”，切换成了“写代码描述一个程序被生成出来的过程”。

紧接着，刘思皓写下 `Agent = Model × Tool × Action × Permission`：同一个模型，换一套工具、动作或权限边界，行为就能彻底改头换面。

![Agent 的四个组成部分](/figures/06-agent-formula.svg)

次日清晨，这套“编译器宇宙”继续升温：把原版 Ralph Loop 写进去，编译器直接报 `goal drift` 警告，好比抓出数字电路里的组合逻辑回环；永远走不到的节点则标成“死代码（dead Agent）”。4 月 26 日凌晨，刘思皓甚至宣布首日自举：“做编译器如果第一天不能自己编译自己，就像写 VS Code 的人不用 VS Code 一样尴尬。”

就在术语刷屏、热度冲顶的关头，两记反问兜头浇了下来。

一位写过编排脚本的开发者直戳要害：“直接用现成编程语言加 Agent SDK 就能编排所有角色和协作，为什么还要造一门 DSL？就像 Agent 已经能直接写 CUDA，再让它写一层 DSL 价值在哪？”另一位群友立刻叹气：“我上次做到一半停下来，就是卡在这句反问上，自己说服不了自己。”

4 月 27 日上午，刘思皓晒出节点连线原型，评论区刷起“重回 Simulink 与 Scratch 乐高编程”的调侃，紧接着第二盆冷水落下：“节点式工作流两年前就有一大堆；我连哪种 Flow 比 H1 好都分不清，自己画图岂不更麻烦？”

两记追问彻底浇醒了过热的气氛。刘思皓迅速收回调门：Workflow-as-PL 首先是理清结构的思维模型，动手实现一定选最快最稳的方案，绝不会硬搬 LLVM 或 MLIR 给自己添乱；可视化原型也替不了用户选最优解，眼下最实在的价值是在任务跑飞前做静态检查，先拦住断路与死节点。

4 月 30 日凌晨两点半，距那句“睡不着”整整七天，首版 MVP 端上了桌：一个内置 AgentVM 与编译器的 VS Code 插件，绕开争议不断的 MCP，直接开终端模拟输入驱动 CLI，也真能在写进原版 Ralph Loop 时弹出漂移警告。刘思皓把丑话说在最前头：“现在失败和出 Bug 概率大于 90%，请带着它会失败的预期来帮我修代码。”当晚，他把 Humanize 1 的 `1.16` 合并进主线，给旧时代画下清醒的顿号。

---

**后记**：这七天密集开发与两记冷水，留下了 `Agent = Model × Tool × Action × Permission` 与“机械控制交给运行时、判断留给模型”的核心骨架，也提前埋下大减法的伏笔。三个月后那句 DSL 反问一语成谶：自研语法、模拟终端与 HTML 原型统统被砍，`humanfia/humanize` 最终回归原生异步 Python。完整演进见[第二章｜通往 2.0 的弯路、模型换挡与大减法](/chapters/02-road-to-runtime)。
