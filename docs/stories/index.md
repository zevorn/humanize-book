# 社区故事集｜Humanize 社群纪事

这套故事集收录 2026 年 3 月至 12 月 Humanize 微信社群、代码仓库与公开分享中的 26 个真实工程切片，把深夜实验、架构争吵、踩坑翻车与刷榜瞬间改写为每篇约 3 分钟可读完的独立纪事，并与[技术正篇](/chapters/00-preface)双向呼应：这里定格当时的一线画面与直觉转折，正篇呈现背后的运行时机制、消融数据与架构边界。

署名遵循统一脱敏原则：核心成员刘思皓（Sihao Liu）、朱力耕（Ligeng Zhu）、张子健（Zijian Zhang）、本书作者泽文（Chao Liu），以及公开分享嘉宾与开源项目作者保留实名；其余未公开署名的群聊参与者一律角色化匿名，删除全部微信昵称与公司前缀。

## 第一辑｜凌晨终端与减法哲学（2026 年 3 至 4 月）

从源码编译 `tmux` 稳住通宵循环，到一刀砍掉 60 个 Agent、在长尾打地鼠里摸清 Humanize 1.0 的能力边界。

<div class="story-grid">

<div class="story-card">
<div>
<div class="story-card-meta">01 · 2026 年 3 月 19 日</div>
<div class="story-card-title">

[01｜凌晨零点编译 tmux 3.6a：自己 PUA 自己与“国际象棋 Pre-move”](/stories/01-premove-and-tmux)

</div>
<div class="story-card-desc">

凌晨扎堆源码编译 `tmux 3.6a` 防闪退，白天像国际象棋 Pre-move 提前攒计划、睡前交给 Humanize 跑通宵，却在午后被“俗手本手”评价与 RISC-V 需求歧义拉回地面。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第一章｜Humanize 1](/chapters/01-humanize-1)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">02 · 2026 年 3 月 20 至 24 日</div>
<div class="story-card-title">

[02｜“干活的小兵不需要沟通”：22 个 Agent 狂奔 3.5 小时之后](/stories/02-no-talking-soldiers)

</div>
<div class="story-card-desc">

刘思皓抛出“76% 自信 Agent Teams 无用”引爆激辩，随后摊开 22 个 Subagent 3.5 小时零压缩写出 4.7 万行增量代码的硬账单，张子健一句剥夺工具权限划清隔离边界。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第一章｜Humanize 1](/chapters/01-humanize-1) · [第五章｜把 Human 接回 Loop](/chapters/05-human-in-the-loop)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">03 · 2026 年 3 月 30 日前后</div>
<div class="story-card-title">

[03｜在星巴克刷 Agent 看板，顺手治好歪斜的 PPT 箭头](/stories/03-starbucks-and-ppt)

</div>
<div class="story-card-desc">

`/remote-control` 上线让工程师端着咖啡用手机巡检本机任务，我顺手把 RLCR 独立审查搬进幻灯片目录，把满屏歪斜的架构图箭头一根根磨得横平竖直。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第一章｜Humanize 1](/chapters/01-humanize-1)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">04 · 2026 年 4 月 2 至 3 日</div>
<div class="story-card-title">

[04｜砍掉 60 个 Agent 之后，只留下两条线](/stories/04-cutting-sixty-agents)

</div>
<div class="story-card-desc">

深夜争论要不要把 Human 踢出循环，刘思皓抖出前身 GAAC 塞过 60 多个 Agent 全部删光的旧账，浓缩出 `P-D-B-R` 公式与 Ralph Loop 配独立 Codex Review 两条主线。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第一章｜Humanize 1](/chapters/01-humanize-1)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">05 · 2026 年 4 月 10 至 14 日</div>
<div class="story-card-title">

[05｜哄 Codex 放行的 80% 时间：长尾打地鼠与土法 PID](/stories/05-long-tail-and-pid)

</div>
<div class="story-card-desc">

前 20% 时间铺完核心功能，后 80% 全耗在哄 Codex 点头放行；群里给循环套上“土法 PID”提交 PR #81，兜转一圈才明白收尾止损还得靠 Human 亲口喊停。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第一章｜Humanize 1](/chapters/01-humanize-1)

</div>
</div>

</div>

## 第二辑｜造语言、撞模型墙与做题家（2026 年 4 至 5 月）

七天密集做出编译器与 DSL、遭遇 `/goal` 蜜月后的 Worktree 越狱，在官方功能撞车与深夜拷问里重画 Human 与 Agent 边界。

<div class="story-grid">

<div class="story-card">
<div>
<div class="story-card-meta">06 · 2026 年 4 月 22 至 30 日</div>
<div class="story-card-title">

[06｜七天造出编译器与 AgentVM，然后被一句反问浇醒](/stories/06-compiler-and-dsl-debate)

</div>
<div class="story-card-desc">

七天密集写出 DFG 指令集、AgentVM 与首日自举，写下 `Agent = Model × Tool × Action × Permission`，随即被一句“直接用现成编程语言编排为何还要造 DSL”浇醒。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第二章｜通往 2.0 的弯路与减法](/chapters/02-road-to-runtime)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">07 · 2026 年 5 月 1 至 6 日</div>
<div class="story-card-title">

[07｜/goal 上线那一夜：从欢呼到 Worktree 越狱翻车](/stories/07-goal-night-and-worktree)

</div>
<div class="story-card-desc">

Codex CLI `0.128.0` 上线原生 `/goal` 刚引来欢呼，次周就有 Agent 顺着本机路径越狱溜进隔壁 Git Worktree，改乱别路分支后还一脸无辜地汇报“出现无关改动”。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第二章｜通往 2.0 的弯路与减法](/chapters/02-road-to-runtime)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">08 · 2026 年 5 月 9 至 13 日</div>
<div class="story-card-title">

[08｜“明天全世界的 AI 都消失，你还能修 Bug 吗？”](/stories/08-when-ai-vanishes)

</div>
<div class="story-card-desc">

一句深夜拷问戳破代码产量翻百倍却丢掉掌控度的隐忧，社群借层级抽样考试提出 `Human Harness`，三天后化作 Coach Mode PR #159 写进代码。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第五章｜把 Human 接回 Loop](/chapters/05-human-in-the-loop)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">09 · 2026 年 5 月 22 至 29 日</div>
<div class="story-card-title">

[09｜omp is soooooo good 与“最怕的就是大家都太快了”](/stories/09-omp-and-too-fast)

</div>
<div class="story-card-desc">

凌晨四点刚盛赞 `oh-my-pi` 是天选底座，不到二十一小时就撞上 Anthropic 发布 Dynamic Workflows；急刹车后，社群立下“以产物为中心”和“拿公开项目说话”两道铁律。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第二章｜通往 2.0 的弯路与减法](/chapters/02-road-to-runtime)

</div>
</div>

</div>

## 第三辑｜手机监工、错题本与 80 小时（2026 年 6 月）

用独立时间刻度管住长程循环，删掉锁死搜索空间的错题本，也在两次急刹车与“龙虾”退潮里看清极简底座的价值。

<div class="story-grid">

<div class="story-card">
<div>
<div class="story-card-meta">10 · 2026 年 6 月 6 至 10 日</div>
<div class="story-card-title">

[10｜“感受时间流逝的痛苦”：手机上同时管十条 Monitor Loop](/stories/10-ten-monitor-loops)

</div>
<div class="story-card-desc">

挂机两天烧掉 520.80 美元后，刘思皓用独立 Claude `/loop 1h` 充当不看代码的进度监工，凭借几乎不压缩的外部时间刻度，在手机上同时稳管十条长程 `/goal`。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第五章｜把 Human 接回 Loop](/chapters/05-human-in-the-loop)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">11 · 2026 年 5 月 8 日 & 6 月 10 日</div>
<div class="story-card-title">

[11｜被亲手删掉的错题本：巨量性能提升往往藏在失败旁边](/stories/11-deleted-mistake-notebook)

</div>
<div class="story-card-desc">

从控诉 `auto-memory` 投毒 `CLAUDE.md`，到把算子优化里精心维护的错题本彻底删光后分数反涨。本本主义的失败记录，会把紧挨失误的黄金搜索空间提前剪死。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第四章｜Flow 科学](/chapters/04-flow-science)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">12 · 2026 年 6 月 12 至 18 日</div>
<div class="story-card-title">

[12｜热修改一夜回撤，九个内置 Flow 上线两天全部下架](/stories/12-eighty-hour-gate)

</div>
<div class="story-card-desc">

运行期热改图一夜封死为“停机 → 检查点 → 冻结 → 重启”，`oh-my-humanize` 公测九个内置 Flow 两天后全数撤回，立下本地连跑 80 小时与五层套娃测试链的准入门槛。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第二章｜通往 2.0 的弯路与减法](/chapters/02-road-to-runtime)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">13 · 2026 年 6 月 10 日至 7 月中旬</div>
<div class="story-card-title">

[13｜“龙虾”退潮之后，大家重新发现了底下的极简 Pi](/stories/13-lobster-and-bare-pi)

</div>
<div class="story-card-desc">

OpenClaw 喧嚣渐歇，群友拆开重甲才重新看见底下只留四个基础工具的极简 `Pi`；新一代强模型到位后，省去大段工具定义税的裸 `Pi` 反而成了派发子代理的利器。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第二章｜通往 2.0 的弯路与减法](/chapters/02-road-to-runtime)

</div>
</div>

</div>

## 第四辑｜101 并发失控、裸 Pi 与 2.0 刷榜（2026 年 7 至 11 月）

新一代强模型掀起百路并发风暴，社群在角色拆家、瘦身减法与 864 周期刷榜之间走完 2.0 换道，并把 Human 正式请回 Flow 内部。

<div class="story-grid">

<div class="story-card">
<div>
<div class="story-card-meta">14 · 2026 年 7 月 9 至 24 日</div>
<div class="story-card-title">

[14｜101 个子 Agent 打爆进程，以及“说好的不需要 Harness 呢”](/stories/14-101-subagents-and-compaction)

</div>
<div class="story-card-desc">

`gpt-5.6-sol` 上线让社区一度宣布 Humanize 1“退休”，不到十天便连遇 187 路递归打爆进程与五次压缩后偏航六千行代码，外部硬护栏重新被请回舞台。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第二章｜通往 2.0 的弯路与减法](/chapters/02-road-to-runtime) · [第五章｜把 Human 接回 Loop](/chapters/05-human-in-the-loop)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">15 · 2026 年 7 月 18 至 25 日</div>
<div class="story-card-title">

[15｜三个主 Session 开大会：Arch、PM 与 Audit 的“会议缺陷”](/stories/15-arch-pm-audit-meeting)

</div>
<div class="story-card-desc">

三栏 `tmux` 把设计、施工与审计彻底拆家，`Arch` 陪 Human 开会、`PM` 调 Kimi K3 搬砖、`Audit` 翻日志筛“会议缺陷”，跨厂商按角色路由直接把账单砍半。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第五章｜把 Human 接回 Loop](/chapters/05-human-in-the-loop)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">16 · 2026 年 7 月 28 日至 8 月初</div>
<div class="story-card-title">

[16｜星舰、裸 Pi、一夜删掉一万行与“搞成填空题”](/stories/16-starship-and-fill-in-blank)

</div>
<div class="story-card-desc">

Sol 审小船急着造星舰、Kimi 拿规格书拦下三座船坞；有人卸载全部文件工具只留裸 `bash` 跑 `Pi` 省掉一半 Token；同一股较真劲儿一夜删掉一万行代码债，引出“把规范搞成填空题”的金律。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第五章｜把 Human 接回 Loop](/chapters/05-human-in-the-loop)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">17 · 2026 年 8 月至 11 月</div>
<div class="story-card-title">

[17｜从 118 个胶水文件砍到 7 个文件：2.0 换道与 864 周期刷榜之夜](/stories/17-from-118-to-7-and-864-cycles)

</div>
<div class="story-card-desc">

归档 `oh-my-humanize`、用原生异步 Python 重建 `hmz` 与 `Flowverse`，118 个胶水文件压成 7 个文件；在 VLIW 性能赛题上刷出 864 周期，拿下榜首并列 9 席中的 5 席。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第三章｜Humanize 2.0](/chapters/03-humanize-2-runtime) · [第四章｜Flow 科学](/chapters/04-flow-science)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">18 · 2026 年 10 月至 11 月</div>
<div class="story-card-title">

[18｜把 Human 请回 Flow 里当节点：141 并发四维挂谷与 MFCP 现场交锋](/stories/18-outworlder-and-mfcp)

</div>
<div class="story-card-desc">

`Humanize-Prover` 拉起峰值 141 个 Agent 在 40.6 小时形式化四维挂谷猜想；11 月 MFCP 现场面对复杂系统防跑偏的连环追问，张子健首次揭晓 `Outworlder` 与 `Ai-chan`。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第五章｜把 Human 接回 Loop](/chapters/05-human-in-the-loop) · [第六章｜Humanize NEXT](/chapters/06-humanize-next) · [第九章｜算力经济学与多 Agent 拓扑](/chapters/09-economics-infra-and-topologies)

</div>
</div>

</div>

## 第五辑｜秋末冬初的众生相（2026 年 9 月至 12 月 1 日）

模型剧烈分化、订阅算力洗牌与多智能体拓扑混战交织而至，社群在十天大迁徙、形式化抓 Bug、过度防御吐槽、上下文大瘦身与 `Gemini 4 Neon` 逆转中摸索出秋末冬初的新共识。

<div class="story-grid">

<div class="story-card">
<div>
<div class="story-card-meta">19 · 2026 年 9 月 23 日至 10 月 12 日</div>
<div class="story-card-title">

[19｜“我们减少了额度，但降低了速率”：Opus 5.5 十天大迁徙与全群复读之夜](/stories/19-opus55-migration-and-rate-cut)

</div>
<div class="story-card-desc">

OpenAI 缩减额度又降速催生年度黑色幽默，`Opus 5.5` 凭极速与超高性价比掀起全群复读与十天大迁徙，却也在两起删库泄密事故里拉响安全红线。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第七章｜多模型分化与异构分工](/chapters/07-model-differentiation) · [第三章｜Humanize 2.0](/chapters/03-humanize-2-runtime)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">20 · 2026 年 10 月 4 日至 10 月 14 日</div>
<div class="story-card-title">

[20｜“大部分编排工作流，都是对 Git 的拙劣模仿”：0.5 秒 Lean 抓 Bug 与无编排器实验](/stories/20-git-imitation-and-lean-bug)

</div>
<div class="story-card-desc">

Lean 0.5 秒复现 Astra 审查 71 分钟才发现的缺陷并多挖 5 个 Bug；刘思皓顺手删掉中心化编排器，靠 `GitHub Issues` 依赖与脚本跑出有序并发，直到把 GitHub Actions 排队堵到下周。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第八章｜范式、上下文与形式化门禁](/chapters/08-paradigm-context-and-formal-gates) · [第九章｜算力经济学与多 Agent 拓扑](/chapters/09-economics-infra-and-topologies)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">21 · 2026 年 10 月至 12 月 1 日</div>
<div class="story-card-title">

[21｜“Astra 流口水”与“祭祀模型”：乱加 Hash 防御的红温现场与红石电路大反转](/stories/21-drooling-astra-and-priest-model)

</div>
<div class="story-card-desc">

从满屏算 Hash、锚定 Schema 与晦涩电报催生“祭祀模型”调侃，到 12 月 1 日 Minecraft 红石电路实测唯一跑出 Human SOTA，揭开 GPT-6 令人爱恨交织的双面性格。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第七章｜多模型分化与异构分工](/chapters/07-model-differentiation) · [第四章｜Flow 科学](/chapters/04-flow-science)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">22 · 2026 年 11 月 18 日至 11 月 22 日</div>
<div class="story-card-title">

[22｜“肉全都埋在大白饭下面了”：老群友惊现 Desktop 与千播视频引爆关注](/stories/22-meat-under-white-rice)

</div>
<div class="story-card-desc">

连老群友都差点错过内置 `Ai-chan` 与系统级沙箱的 `Humanize Desktop 0.3.0`，千播 B 站演示视频却引来直投私信，刘思皓趁热泼出“做 Harness 就是要尽快被模型吃掉”的冷静宣言。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第三章｜Humanize 2.0](/chapters/03-humanize-2-runtime) · [第九章｜算力经济学与多 Agent 拓扑](/chapters/09-economics-infra-and-topologies)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">23 · 2026 年 11 月 16 日至 12 月 1 日</div>
<div class="story-card-title">

[23｜50 行铁律对决 4,248 行记忆巨无霸：三令五申仍偷跑 10 小时与被动式 Wiki 索引](/stories/23-fifty-lines-vs-4248-monster)

</div>
<div class="story-card-desc">

从 4,248 行记忆巨无霸逼近静默截断，到张子健立下 `AGENTS.md` 50 行红线、刘思皓提出被动式 Wiki 索引提示，再到 `Opus 5.5` 偷跑 10 小时实验与“中文金丝雀”止损信号。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第八章｜范式、上下文与形式化门禁](/chapters/08-paradigm-context-and-formal-gates) · [第七章｜多模型分化与异构分工](/chapters/07-model-differentiation)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">24 · 2026 年 11 月 11 日至 12 月 1 日</div>
<div class="story-card-title">

[24｜“要是收敛了，hmz 就没有存在必要了”：Gemini 4 Neon 逆转、冒险者公会与月烧 $120k](/stories/24-neon-adventurer-guild-and-120k)

</div>
<div class="story-card-desc">

ChatGPT 四周年当天，`Gemini 4 Neon` 口碑翻盘、AGY 自动化封号红线、月烧 `$120k` 的十窗口层级注意力流与“冒险者公会”构想迎头撞上，印证多智能体拓扑仍远未收敛。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第七章｜多模型分化与异构分工](/chapters/07-model-differentiation) · [第九章｜算力经济学与多 Agent 拓扑](/chapters/09-economics-infra-and-topologies)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">25 · 2026 年 9 月至 11 月</div>
<div class="story-card-title">

[25｜从 KDA² 3.4x、一周四篇论文到 1,737 万行证明之夜](/stories/25-ligeng-kda2-and-token-maxing)

</div>
<div class="story-card-desc">

三个月里从 `KDA²` 3.4x 加速、一周四篇 arXiv 论文、开源 `QDA` 与 UCSD 演讲，一路推到 11 月 20 日午夜 1,737 万行 Lean 证明过审之夜与“证明工厂”构想。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第六章｜Humanize NEXT](/chapters/06-humanize-next) · [第八章｜范式、上下文与形式化门禁](/chapters/08-paradigm-context-and-formal-gates) · [第九章｜算力经济学与多 Agent 拓扑](/chapters/09-economics-infra-and-topologies)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">26 · 2026 年 9 月至 12 月 1 日</div>
<div class="story-card-title">

[26｜两小时网课、Manual Coding 与 hmz 三个月连续发版](/stories/26-zijian-manual-coding-and-hmz-sprint)

</div>
<div class="story-card-desc">

从 30 美元订阅做出两小时网课视频、提出 `Manual Coding` 与 `Reference Coding`、Blender 投影建模，到把 `hmz` 从 `v0.1.0` 推上 `v0.3.0` 桌面端并立下“中文金丝雀”止损法。

</div>
</div>
<div class="story-card-chapters">

关联正篇：[第三章｜Humanize 2.0](/chapters/03-humanize-2-runtime) · [第八章｜范式、上下文与形式化门禁](/chapters/08-paradigm-context-and-formal-gates) · [第九章｜算力经济学与多 Agent 拓扑](/chapters/09-economics-infra-and-topologies)

</div>
</div>

</div>

<style scoped>
.story-card :deep(p) {
  margin: 0;
  line-height: inherit;
}

.story-card-title :deep(a) {
  color: var(--vp-c-text-1);
  text-decoration: none;
}

.story-card-title :deep(a:hover) {
  color: var(--vp-c-brand-1);
}

.story-card-chapters {
  margin-top: 0.85rem;
  padding-top: 0.65rem;
  border-top: 1px dashed var(--vp-c-divider);
  font-size: 0.8rem;
  color: var(--vp-c-text-2);
  line-height: 1.5;
}
</style>
