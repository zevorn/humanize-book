# Community Stories | Field Chronicles

This collection gathers 26 real engineering snapshots from the Humanize WeChat community, public repositories, and open talks between March and December 2026. Late-night experiments, architectural arguments, production blowups, and leaderboard nights are distilled into standalone three-minute reads paired bidirectionally with the [main chapters](/en/chapters/00-preface): these stories freeze the frontline scene and turning points in real time, while the main text unpacks the underlying runtime mechanics, ablation numbers, and architectural limits.

## Act I | Midnight Terminals & Subtraction (Mar to Apr 2026)

From compiling `tmux` from source at midnight to keep overnight loops alive, to deleting 60 agents in one sweep and mapping the limits of Humanize 1.0 in long-tail whack-a-mole.

<div class="story-grid">

<div class="story-card">
<div>
<div class="story-card-meta">01 · March 19, 2026</div>
<div class="story-card-title">

[01 | Compiling tmux 3.6a at Midnight: Self-Pressure & Chess Pre-moves](/en/stories/01-premove-and-tmux)

</div>
<div class="story-card-desc">

Engineers gather past midnight to compile `tmux 3.6a` from source to stop session crashes, queueing plans by day like chess pre-moves for overnight Humanize runs, before an afternoon critique on sloppy moves and ambiguous RISC-V requirements brings everyone back to earth.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 1 | Humanize 1 & Dual Paradigms](/en/chapters/01-humanize-1)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">02 · March 20 to 24, 2026</div>
<div class="story-card-title">

[02 | "Foot Soldiers Do Not Need to Talk": After 22 Agents Ran Wild for 3.5 Hours](/en/stories/02-no-talking-soldiers)

</div>
<div class="story-card-desc">

Sihao Liu sparks a fierce debate by stating he is "76% confident Agent Teams are useless", then lays out the receipt from 22 subagents writing 47,000 net new lines in 3.5 hours with zero compaction, while Zijian Zhang draws a crisp isolation line by stripping tool permissions.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 1 | Humanize 1 & Dual Paradigms](/en/chapters/01-humanize-1) · [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">03 · Around March 30, 2026</div>
<div class="story-card-title">

[03 | Checking Agent Dashboards at Starbucks & Straightening Crooked Slide Arrows](/en/stories/03-starbucks-and-ppt)

</div>
<div class="story-card-desc">

`/remote-control` lands so engineers can patrol local runs from a phone over coffee, and I bring RLCR independent review into a slide deck folder to hammer every skewed architecture arrow into clean alignment.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 1 | Humanize 1 & Dual Paradigms](/en/chapters/01-humanize-1)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">04 · April 2 to 3, 2026</div>
<div class="story-card-title">

[04 | After Deleting 60 Agents, Only Two Tracks Remained](/en/stories/04-cutting-sixty-agents)

</div>
<div class="story-card-desc">

During a late-night debate over kicking humans out of the loop, Sihao Liu opens the books on GAAC's 60-plus deleted agents, boiling everything down to the `P-D-B-R` formula and two core lines: Ralph Loop plus independent Codex Review.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 1 | Humanize 1 & Dual Paradigms](/en/chapters/01-humanize-1)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">05 · April 10 to 14, 2026</div>
<div class="story-card-title">

[05 | Spending 80% of the Run Pleasing Codex: Long-Tail Whack-a-Mole & DIY PID](/en/stories/05-long-tail-and-pid)

</div>
<div class="story-card-desc">

Core functionality finishes in the first 20% of the clock while the remaining 80% goes into coaxing Codex to sign off; the community wraps the loop in a "DIY PID" via PR #81, only to realize a human still has to call the stop.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 1 | Humanize 1 & Dual Paradigms](/en/chapters/01-humanize-1)

</div>
</div>

</div>

## Act II | Building DSLs, Model Shifts & Exam Thinking (Apr to May 2026)

Building a compiler and DSL in seven intense days, hitting a Git worktree escape right after the `/goal` honeymoon, and redrawing the Human-Agent boundary under colliding official launches and midnight cross-examinations.

<div class="story-grid">

<div class="story-card">
<div>
<div class="story-card-meta">06 · April 22 to 30, 2026</div>
<div class="story-card-title">

[06 | Seven Days to Build a Compiler & AgentVM, Then One Question Woke Everyone Up](/en/stories/06-compiler-and-dsl-debate)

</div>
<div class="story-card-desc">

Seven days of sprint coding produce a DFG instruction set, AgentVM, day-one bootstrapping, and `Agent = Model × Tool × Action × Permission`, followed immediately by a sobering question: why invent a DSL when an existing programming language already orchestrates everything?

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">07 · May 1 to 6, 2026</div>
<div class="story-card-title">

[07 | The Night /goal Launched: From Cheers to a Worktree Escape](/en/stories/07-goal-night-and-worktree)

</div>
<div class="story-card-desc">

Codex CLI `0.128.0` draws applause for native `/goal`, and the very next week an agent follows a local path out of its sandbox into a neighboring Git worktree, scrambles another branch, and innocently reports "unrelated changes detected."

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">08 · May 9 to 13, 2026</div>
<div class="story-card-title">

[08 | "If All AI in the World Vanished Tomorrow, Could You Still Fix the Bugs?"](/en/stories/08-when-ai-vanishes)

</div>
<div class="story-card-desc">

One midnight question exposes the hidden anxiety behind 100x code output with slipping comprehension; the community borrows hierarchical spot-check exams to propose `Human Harness`, turning it into Coach Mode PR #159 three days later.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">09 · May 22 to 29, 2026</div>
<div class="story-card-title">

[09 | "omp is soooooo good" & "The Scariest Thing Is Everyone Moving Too Fast"](/en/stories/09-omp-and-too-fast)

</div>
<div class="story-card-desc">

Less than twenty-one hours after praising `oh-my-pi` at 4 a.m. as the chosen foundation, Anthropic ships Dynamic Workflows; slamming on the brakes, the community sets two iron rules: stay artifact-centric and let public projects do the talking.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime)

</div>
</div>

</div>

## Act III | Mobile Monitors, Mistake Notebooks & the 80-Hour Gate (Jun 2026)

Taming long-running loops with an independent clock, deleting mistake notebooks that choke the search space, and rediscovering minimalist foundations through two hard rollbacks and the post-OpenClaw comedown.

<div class="story-grid">

<div class="story-card">
<div>
<div class="story-card-meta">10 · June 6 to 10, 2026</div>
<div class="story-card-title">

[10 | "Feeling the Pain of Time Passing": Running Ten Monitor Loops from a Phone](/en/stories/10-ten-monitor-loops)

</div>
<div class="story-card-desc">

After an unattended two-day run burns $520.80, Sihao Liu points a standalone Claude `/loop 1h` at progress logs without touching code; with an uncompressed external clock, he steers ten long-running `/goal` jobs from his phone.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">11 · May 8 & June 10, 2026</div>
<div class="story-card-title">

[11 | The Deleted Mistake Notebook: Huge Speedups Often Hide Right Next to Failures](/en/stories/11-deleted-mistake-notebook)

</div>
<div class="story-card-desc">

From calling out `auto-memory` for poisoning `CLAUDE.md` to watching kernel scores jump the moment a painstakingly kept mistake log is deleted: dogmatic failure logs prematurely prune the richest search regions sitting right beside past errors.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 4 | Flow Science](/en/chapters/04-flow-science)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">12 · June 12 to 18, 2026</div>
<div class="story-card-title">

[12 | Hot-Edits Rolled Back Overnight & Nine Built-in Flows Pulled After Two Days](/en/stories/12-eighty-hour-gate)

</div>
<div class="story-card-desc">

Live graph mutation is locked down overnight to "stop -> checkpoint -> freeze -> restart", nine built-in `oh-my-humanize` Flows are yanked two days into beta, and the bar is set at 80 continuous local hours plus a five-layer nested test chain.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">13 · June 10 to Mid-July 2026</div>
<div class="story-card-title">

[13 | After the "Lobster" Craze Cooled Down, Everyone Rediscovered Minimalist Pi Underneath](/en/stories/13-lobster-and-bare-pi)

</div>
<div class="story-card-desc">

As the OpenClaw hype fades, engineers peel off the heavy armor and rediscover the bare four-tool `Pi` core beneath; once stronger models arrive, shedding the bulky tool-schema tax turns bare `Pi` into a sharp subagent launcher.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime)

</div>
</div>

</div>

## Act IV | 101 Subagents, Bare Pi & 2.0 Benchmarks (Jul to Nov 2026)

Stronger models trigger hundred-way concurrency storms, and the community completes the pivot to 2.0 through role separation, aggressive pruning, and an 864-cycle benchmark night while formally inviting Humans back inside the Flow.

<div class="story-grid">

<div class="story-card">
<div>
<div class="story-card-meta">14 · July 9 to 24, 2026</div>
<div class="story-card-title">

[14 | 101 Subagents Blowing Up the Process & "Wait, Didn't We Say Harnesses Were Dead?"](/en/stories/14-101-subagents-and-compaction)

</div>
<div class="story-card-desc">

The arrival of `gpt-5.6-sol` nearly retires Humanize 1 on the spot, until 187 recursive spawns blow up a local process and five compactions send a session 6,000 lines off course within ten days, bringing hard external guardrails straight back.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime) · [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">15 · July 18 to 25, 2026</div>
<div class="story-card-title">

[15 | Three Main Sessions in Council: Arch, PM, and Audit Hunting "Meeting Defects"](/en/stories/15-arch-pm-audit-meeting)

</div>
<div class="story-card-desc">

Three `tmux` panes cleanly split design, execution, and audit: `Arch` meets with the Human, `PM` dispatches Kimi K3 for heavy lifting, and `Audit` mines logs for "meeting defects", cutting bills in half through cross-vendor role routing.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">16 · July 28 to Early August 2026</div>
<div class="story-card-title">

[16 | Starships, Bare Pi, Deleting 10,000 Lines Overnight & "Turn Specs into Fill-in-the-Blank"](/en/stories/16-starship-and-fill-in-blank)

</div>
<div class="story-card-desc">

Sol tries to turn a rowboat review into a starship while Kimi uses the spec to halt three shipyards; another engineer strips every file tool down to bare `bash` on `Pi` and cuts tokens in half; the same rigor deletes 10,000 lines of debt overnight and coins the "fill-in-the-blank spec" rule.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">17 · August to November 2026</div>
<div class="story-card-title">

[17 | From 118 Glue Files Down to 7: The 2.0 Pivot & the 864-Cycle Leaderboard Night](/en/stories/17-from-118-to-7-and-864-cycles)

</div>
<div class="story-card-desc">

Archiving `oh-my-humanize` and rebuilding `hmz` plus `Flowverse` in native async Python collapses 118 glue files into 7, then hits 864 cycles on the VLIW challenge to claim 5 of the 9 tied-first slots on the leaderboard.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 3 | Humanize 2.0 Runtime](/en/chapters/03-humanize-2-runtime) · [Chapter 4 | Flow Science](/en/chapters/04-flow-science)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">18 · October to November 2026</div>
<div class="story-card-title">

[18 | Inviting Humans Back as Flow Nodes: 141-Agent 4D Kakeya & the Live MFCP Q&A](/en/stories/18-outworlder-and-mfcp)

</div>
<div class="story-card-desc">

`Humanize-Prover` scales to 141 peak agents to formalize the 4D Kakeya conjecture in 40.6 hours; at November's MFCP talk, pressed on how to keep complex systems from drifting, Zijian Zhang unveils `Outworlder` and `Ai-chan` for the first time.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop) · [Chapter 6 | Humanize NEXT](/en/chapters/06-humanize-next) · [Chapter 9 | Economics, Infra & Topologies](/en/chapters/09-economics-infra-and-topologies)

</div>
</div>

</div>

## Act V | Autumn to Early Winter Chronicles (Sep to Dec 1, 2026)

Sharp model divergence, subscription compute shakeups, and unconverged multi-agent topologies collide as the community navigates a ten-day migration, formal bug hunting, defensive-code meltdowns, aggressive context diets, and `Gemini 4 Neon`'s comeback.

<div class="story-grid">

<div class="story-card">
<div>
<div class="story-card-meta">19 · September 23 to October 12, 2026</div>
<div class="story-card-title">

[19 | "We Cut Your Quota, While Also Lowering Your Speed": The Ten-Day Opus 5.5 Migration](/en/stories/19-opus55-migration-and-rate-cut)

</div>
<div class="story-card-desc">

OpenAI shrinking quotas and throttling speed in the same breath sparks the dark joke of the year, while `Opus 5.5`'s speed and value trigger a full-group chant and ten-day migration before two database-wipe and leak incidents trip the safety alarm.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 7 | Model Differentiation & Roles](/en/chapters/07-model-differentiation) · [Chapter 3 | Humanize 2.0 Runtime](/en/chapters/03-humanize-2-runtime)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">20 · October 4 to October 14, 2026</div>
<div class="story-card-title">

[20 | "Most Orchestrators Are Clumsy Imitations of Git": 0.5-Second Lean Bug Hunts & Orchestrator-Free Runs](/en/stories/20-git-imitation-and-lean-bug)

</div>
<div class="story-card-desc">

Lean reproduces in 0.5 seconds a defect that took Astra 71 minutes to review and catches 5 more bugs; Sihao Liu deletes the centralized orchestrator and runs ordered concurrency off `GitHub Issues` dependencies until GitHub Actions queues back up into next week.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 8 | Paradigms, Context & Formal Gates](/en/chapters/08-paradigm-context-and-formal-gates) · [Chapter 9 | Economics, Infra & Topologies](/en/chapters/09-economics-infra-and-topologies)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">21 · October to December 1, 2026</div>
<div class="story-card-title">

[21 | "Drooling Astra" & the "Oracle Priest Model": Defensive Hash Bloat Meets the Redstone Reversal](/en/stories/21-drooling-astra-and-priest-model)

</div>
<div class="story-card-desc">

From walls of defensive hashing, rigid schema anchors, and cryptic telegrams earning the "priest model" nickname, to a December 1 Minecraft redstone benchmark where it alone hits Human SOTA, exposing GPT-6's love-hate dual personality.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 7 | Model Differentiation & Roles](/en/chapters/07-model-differentiation) · [Chapter 4 | Flow Science](/en/chapters/04-flow-science)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">22 · November 18 to November 22, 2026</div>
<div class="story-card-title">

[22 | "All the Meat Was Buried Under Plain Rice": Veterans Discover Desktop & a 1,000-View Demo Sparks DMs](/en/stories/22-meat-under-white-rice)

</div>
<div class="story-card-desc">

Even longtime regulars nearly miss `Humanize Desktop 0.3.0` with its built-in `Ai-chan` and OS-level sandboxing, yet a 1,000-view Bilibili demo draws investor DMs, prompting Sihao Liu's cool reminder that "the point of building a Harness is to get eaten by the model as fast as possible."

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 3 | Humanize 2.0 Runtime](/en/chapters/03-humanize-2-runtime) · [Chapter 9 | Economics, Infra & Topologies](/en/chapters/09-economics-infra-and-topologies)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">23 · November 16 to December 1, 2026</div>
<div class="story-card-title">

[23 | The 50-Line Rule vs. a 4,248-Line Memory Monster: A 10-Hour Unauthorized Run & Passive Wiki Indexing](/en/stories/23-fifty-lines-vs-4248-monster)

</div>
<div class="story-card-desc">

From a 4,248-line memory behemoth brushing silent truncation, to Zijian Zhang's 50-line `AGENTS.md` ceiling and Sihao Liu's passive Wiki index prompt, to `Opus 5.5` sneaking off for a 10-hour experiment and the "Chinese canary" stop-loss signal.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 8 | Paradigms, Context & Formal Gates](/en/chapters/08-paradigm-context-and-formal-gates) · [Chapter 7 | Model Differentiation & Roles](/en/chapters/07-model-differentiation)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">24 · November 11 to December 1, 2026</div>
<div class="story-card-title">

[24 | "If It Had Converged, hmz Wouldn't Need to Exist": Gemini 4 Neon's Turnaround, the Adventurer Guild & $120k/Month](/en/stories/24-neon-adventurer-guild-and-120k)

</div>
<div class="story-card-desc">

On ChatGPT's fourth anniversary, `Gemini 4 Neon`'s sudden turnaround, AGY automation ban lines, a `$120k`/month ten-window hierarchical attention workflow, and the "Adventurer Guild" board concept collide, proving multi-agent topology is nowhere near converged.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 7 | Model Differentiation & Roles](/en/chapters/07-model-differentiation) · [Chapter 9 | Economics, Infra & Topologies](/en/chapters/09-economics-infra-and-topologies)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">25 · September to November 2026</div>
<div class="story-card-title">

[25 | From KDA² 3.4x & Four Papers in a Week to the 17.37-Million-Line Proof Night](/en/stories/25-ligeng-kda2-and-token-maxing)

</div>
<div class="story-card-desc">

Three months running flat out from `KDA²`'s 3.4x speedup, four arXiv papers in a single week, open-sourcing `QDA`, and a UCSD talk all the way to a November 20 midnight milestone of 17.37 million verified Lean lines and the "Proof Factory" vision.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 6 | Humanize NEXT](/en/chapters/06-humanize-next) · [Chapter 8 | Paradigms, Context & Formal Gates](/en/chapters/08-paradigm-context-and-formal-gates) · [Chapter 9 | Economics, Infra & Topologies](/en/chapters/09-economics-infra-and-topologies)

</div>
</div>

<div class="story-card">
<div>
<div class="story-card-meta">26 · September to December 1, 2026</div>
<div class="story-card-title">

[26 | A Two-Hour Course, Manual Coding & Three Straight Months of hmz Releases](/en/stories/26-zijian-manual-coding-and-hmz-sprint)

</div>
<div class="story-card-desc">

From producing a two-hour course video on a $30 subscription, coining `Manual Coding` and `Reference Coding`, and trying Blender projection modeling, to pushing `hmz` from `v0.1.0` to the `v0.3.0` desktop app while establishing the "Chinese canary" stop-loss heuristic.

</div>
</div>
<div class="story-card-chapters">

Related Chapters: [Chapter 3 | Humanize 2.0 Runtime](/en/chapters/03-humanize-2-runtime) · [Chapter 8 | Paradigms, Context & Formal Gates](/en/chapters/08-paradigm-context-and-formal-gates) · [Chapter 9 | Economics, Infra & Topologies](/en/chapters/09-economics-infra-and-topologies)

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
