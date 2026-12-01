# 17｜从 118 个胶水文件砍到 7 个文件：2.0 换道与 864 周期刷榜之夜

<div class="story-meta">
  <span>时间：2026 年 8 月至 11 月</span>
  <span class="story-tag">#Humanize2</span>
  <span class="story-tag">#大减法</span>
  <span class="story-tag">#VLIW刷榜</span>
  <div class="story-meta-links">

关联章节：[第三章](/chapters/03-humanize-2-runtime) · [第四章](/chapters/04-flow-science)

  </div>
</div>

打开 2,221 行的 `loop-codex-stop-hook.sh`，少一处引号转义或漏接一个子进程信号，整条夜班循环就会在 `bash`、`jq`、正则和状态文件拼起来的胶水网里无声崩溃。为了把一套 `RLCR` 塞进插件外壳，上半年 `PolyArch/humanize` 一路膨胀到 **118 个文件**；等到六七月改做自研终端 `oh-my-humanize`，大家以为把工作流装进定制二进制就能省心，却撞上一堵更硬的墙。10 月 5 日，团队亲手点下归档按钮，把 `oh-my-humanize` 与 `humanize-plugin` 一并送进历史。

朱力耕、刘思皓与张子健把这次断腕写得极干脆：

> “把工作流塞进一个二进制程序里，是存放它最糟糕的地方：你读不到它，不能 fork 它，更没法拿它去和别人的工作流同台较量。”

重造终端把精力吸进兼容泥潭，却把真正值钱的工作流锁死在黑箱里。五天后，Apache-2.0 协议的 `humanfia/humanize`（命令行 `hmz`）发布 `v0.1.0`，立下两刀决绝取舍：放弃重造底层工具循环，把本机已登录的 13 款原生 Agent CLI 当作黑箱直接驱动，既吃满厂商原生打磨，也避开违规代理封号风险；运行时本体零内置 Flow，所有流程写成标准异步 Python，通过 `Flowverse` 按精确 Git commit 安装、复现与对比。

第一刀减法立刻在自家身上见了真章：按 2.0 格式重写完整的 Humanize 1 三阶段流程，`humanfia/humanize1-flow` 从 **118 个文件骤减到 7 个文件**（1 个 Python Flow 配 6 个 Prompt）。当年两千多行 shell hook 里的拦截逻辑，换成 Python API 只剩一行 `builder.on_permission_request(guard)`，十几行代码就能搭出一场新实验。

写 Flow 的成本打穿地板后，检验成色的硬仗立刻摆上桌面。Anthropic 年初公布的 `original_performance_takehome` 面试题，要求在冷门的 VLIW + SIMD 模拟机器上优化批量树遍历内核，及格线是 **1,487 周期**（Claude Opus 4.5 在官方 Harness 连跑 11.5 小时）。纯 API 的 `DeepSeek-V4-Pro` 卡死在 2,401 周期，单工具 `GPT-5.3-Codex` 停在 1,711 周期，直接敲 `/goal` 勉强压到 1,311 周期便已烧掉海量 Token。

有了 `hmz` 这台趁手的实验台，张子健、刘思皓、朱力耕和社区成员开始在同一组模型与预算上逐轮逼近极限。先用每轮重置上下文的 Ralph Loop / ARAR 替掉长会话 `/goal`，同周期下输出 Token 直省近 75%；接着切进异构接力的 **Flame-Chase（逐火循环）**，让敢大刀阔斧重构的 Claude Fable 5 与擅长抠周期的 GPT-5.6 Sol 在共享仓库上交替接棒，同预算再压约 70 周期；再叠上从 1,500 阶梯下探 1,300、1,200、1,100 的渐进式目标，挡住 Agent 因一步够不到终点而随手否决正确改进的毛病。

榜单数字随之节节下坠：从 Humanize 1.0 的 **1,250 周期**、1.5 的 **1,001 周期**，到 2.0 撞破千周期大关来到 **994 周期**、2.5 再探到 **979 周期**。冲刺最后几十个周期时，团队又把 `Parallel FC · Git/PR Lite` 推上场：三路独立克隆各自探索，只有真机实测提速的改动才准提 PR 合入主干。十月中旬那个刷榜之夜，终端刷新出的数字最终砸穿到 **864 周期**，比 Anthropic 及格线快了 **1.72 倍**。截至 2026 年 11 月 7 日，`vliw-challenge.fly.dev`（Without Indices）并列第一的 9 个席位里，Humanize 社区一口气占下 **5 席**。

---

**后记**：2.0 换道让工作流第一次成为可读、可版本化、可严格消融的实验对象，也直接推动团队在 10 月系统总结出 Flow 科学的五大实证规律。完整架构与上手路径见[第三章｜Humanize 2.0：统一 Agent Flow 运行时与实战](/chapters/03-humanize-2-runtime)，消融数据与规律拆解见[第四章｜Flow 科学：Agent 的管理学与五大实证规律](/chapters/04-flow-science)。
