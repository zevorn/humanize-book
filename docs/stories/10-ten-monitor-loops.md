# 10｜“感受时间流逝的痛苦”：手机上同时管十条 Monitor Loop

<div class="story-meta">
  <span>时间：2026 年 6 月 6 至 10 日</span>
  <span class="story-tag">#Monitor-Loop</span>
  <span class="story-tag">#长程监控</span>
  <span class="story-tag">#Human-Agent协同</span>
  <div class="story-meta-links">

关联章节：[第五章](/chapters/05-human-in-the-loop)

  </div>
</div>

2026 年 6 月 6 日北京时间凌晨四点多，群里跨时区的开发者们吐槽起一个荒诞的现实：代码产出明明快了几倍，Human 却更累了。以前大脑卡壳还能合上电脑喘口气，如今精力全被推到了架构设计和结果验收上，从早到晚连轴转。天刚亮，一位高校研究者直接甩出一张扎心账单：自己开了一条 Codex `/goal` 跑了两天忘关，醒来一看，账户被生生刷掉 520.80 美元。

谁都想让 Agent 干一宿重活，可真放手不管，它要么钻进死胡同烧干余额，要么偏离主线改出一堆没人要的偏门方案。就在同一天早上七点四十，刘思皓（Sihao Liu）在群里丢出一个“奇技淫巧”：在后台 `tmux` 里跑着 Codex `/goal`，再另起一个 Claude Code 会话，用 `/loop 1h` 设成每小时醒来一次，把 Codex 的 session ID 和对应的 `tmux` 窗格位置交给它。Claude 每小时醒来翻一遍完整 transcript、仓库产物和 Git commit；一旦察觉对方跑偏或原地打转，就通过 Remote Control 推送到手机，等 Human 点头后，直接往 `tmux` 窗格里模拟敲键盘，塞进去一条 steer prompt，把干活的工人抽回正轨。

有人立刻追问：以前 Humanize 不也是用第二个 Agent 盯着第一个 Agent 吗，这回差别在哪？刘思皓点破关键：以前的 RLCR 属于代码审查，紧盯每一处实现缺陷；这回是**进度监工**，它甚至被禁止直接去看具体代码或动手修改，只盯方向和节奏。更神奇的现象随之出现：

> “如果你不找一个第三方的进度监工，自己监督自己很难感受到‘时间流逝的痛苦’。它能够容许 Codex 往一个方向深挖三个小时，到了第五个小时它就会告诉我：不对劲了。”

原因出奇直白。干活的 Worker 上下文一直在不断压缩（compact），跑久了就会把“连着数小时死磕某个细枝末节”自然合理化；外层的监控会话几乎不压缩，刘思皓实测跑了五个小时，Claude Opus 的上下文只涨了 2%。加上 `/loop` 每小时准点敲钟，两次唤醒之间天然带着真实的时间刻度：连续三次巡检都看到主线原地踏步，监工立刻嗅出不对劲，远比模型自己拍脑袋估算耗时靠谱。

![Monitor Loop 长程任务监控示意图](/figures/10-monitor-loop.svg)

分工很快固定下来：Human 和 Claude 把 OpenAI 的 `/goal` cookbook 揉进需求，写出又短又硬的指令；Codex 带子 Agent 在 `tmux` 里埋头干活；独立的 Claude `/loop` 蹲在外面按小时巡检。6 月 7 日凌晨，刘思皓复盘了多天实战体感：Codex `/goal` 的指令遵循很稳，大约每十到十二小时才偏航一次，典型症状是钻牛角尖、深挖细节、不推主线。好几次 Claude 都沉得住气，连续等满三个小时看它能不能自己拐回来，直到第四次巡检才出手；往往抽上三四鞭子，Codex 就稳稳走回正轨。

体感落差立竿见影。两周前同时盯三条 `/goal` 已经让人焦头烂额，加上这层进度监工后，他在手机上就能同时看着十条长程循环，甚至打趣想配一款值班告警软件：万一自己睡着了，监控团队拟好纠偏指令后直接响铃叫醒自己审批。群友立刻接梗：“直接上 PagerDuty 吧，半夜给你报个 Sev0。”

这套玩法很快长出社区原型：几天内便有人打包出 `humanize-cgcr`（Codex goal with Claude review），把纠偏分成四级约束；6 月 10 日中午，“Monitor Loop”的称呼正式在群里定型。大家也顺手摸清了它的克制原则：绝大多数时候 Monitor Loop 保持“零注入”，只汇报进展；Human 即便没空审批，底层任务也会安全退回普通的 `/goal` 继续跑。工人埋头走迷宫，监工站在墙头掐表，Human 只需要在寥寥几个决定方向的岔路口回来拍一次板。

---

**后记**：手机上同时管十条 Monitor Loop，第一次把“高频机械巡检”和“Human 方向裁决”拆成独立两层。这套协议先是在社区整理成公开的 `monitor-codex-goal` Skill，随后一路演进为 Humanize 2.0 里的 `Outworlder`（把 Human 作为一等节点接入 Flow）与替 Human 汇总沟通的总代理 `Ai-chan`。对应机制与完整演进见[第五章｜把 Human 接回 Loop：从 Human Harness 到 Outworlder 与 Ai-chan](/chapters/05-human-in-the-loop)。
