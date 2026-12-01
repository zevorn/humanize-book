# Humanize 1 & Dual Paradigms

In early 2026, whenever people talked about programming, the phrase on everyone's lips was Vibe Coding. Its signature pattern was simple: the human states a requirement, and the agent writes the code.

In practice, most of us shifted from being coders to being reviewers. We sat in front of the screen inspecting what the agent produced, poking holes in it, leaving comments, and feeding it concrete instructions and prompts to revise its work.

That flow feels great on small, module-scoped coding tasks. Once a project expands to dozens of modules, dense edge cases, or serious engineering scale, an obvious bottleneck appears: you, the developer, become the manual scheduler keeping the entire loop alive, turning yourself into the limiting stave in the barrel.

Human bandwidth is finite. Large tasks generate a constant stream of decisions. Worse yet, we all kept running into the same frustrating pattern: step away from the keyboard for ten minutes, and the agent either stalls waiting for confirmation or casually declares victory. By this point, agents had already developed a kind of slipperiness; eager to satisfy the human's goal, they would either wrap up prematurely or burn tokens aimlessly without moving the needle.

How do you automate acceptance verification? Once engineering scale ramps up, that becomes a central question. How do you make automated acceptance accurate? Going one step further: if we as developers only specify the goal, constraints, and acceptance criteria clearly, can we build an agent system that runs the rest of the job through to completion?

Humanize 1.0 was born directly out of that problem.

## From GAAC to RLCR: Falling Back to One Core Loop

Humanize 1.0 started from a very modest need. Its creator, Sihao Liu (who earned his PhD in accelerator architecture at UCLA and later joined NVIDIA Research as a Research Scientist), originally built it simply to speed up his own accelerator research and coding work.

First, in December 2025, he created a project called [GAAC (GitHub-as-a-Context)](https://github.com/SihaoLiu/gaac), aiming to use GitHub Issues, PRs, and Projects to store long-horizon agent context, wrapped in a multi-role collaboration workflow modeled after a human engineering organization.

That design spun out of control fast. At one point, GAAC wired up complex interactions across more than 60 agents, passing requirements, designs, code, and tests from hand to hand. On real projects, every handoff summary dropped critical context. A system meant to preserve long-horizon context ended up playing a game of telephone until the original goal drifted completely off course. It burned huge amounts of time passing messages between agents while code quality fell off a cliff.

After hitting wall after wall, Sihao Liu took a chainsaw to the architecture: he deleted all 60+ agents along with the elaborate organizational shell, keeping only the single core loop that actually worked. That stripped-down flow survived.

On January 12, 2026, he committed [PolyArch/humanize v1.0.0](https://github.com/PolyArch/humanize/commit/888451dbe0baf71b006f03961b7eb06939c100bf); two days later, he formally deprecated GAAC and went all-in on Humanize.

In its technical lineage, Humanize 1.0 stood on two earlier threads of agent development:

1. Anthropic's terminal coding agent [Claude Code](https://www.anthropic.com/news/claude-3-7-sonnet), released in February 2025;
2. The [Ralph Wiggum Loop](https://ghuntley.com/ralph/) popularized by Geoffrey Huntley in July 2025 (an outer loop that repeatedly feeds the same objective, test failures, and Git history back into the agent; Anthropic later shipped a Stop Hook based [Ralph Wiggum plugin](https://github.com/anthropics/claude-code/tree/main/plugins/ralph-wiggum) as well).

Those two threads were crucial context for Humanize 1.0. A bare loop keeps an agent running, but it does not answer who verifies the work. Ask a model to write code and then grade its own homework, and it will happily rubber-stamp a sloppy finish, covering for its own output.

At root, every model's training imparts specific biases and habits. Its own reasoning path makes it bad at catching mistakes it just made.

So Humanize 1.0 layered independent review, goal verification, and stall circuit breaking on top of the loop, forming a four-stage pipeline called **RLCR (Ralph Loop with Codex Review)**. It turned early "Wishful Coding" into something that actually held up in practice:

1. **`gen-idea`**: reads the current codebase and expands a developer's rough idea into several directional drafts;
2. **`gen-plan`**: runs multi-round discussions across agents to produce a clean, structured execution plan (`plan.md`) with explicit acceptance criteria;
3. **Swarm implementation**: hands the plan to Claude leading a swarm of subagents to implement and test module by module;
4. **Independent Codex Review**: once implementation wraps up and the session tries to exit, a Stop Hook intercepts the exit and hands the diff to an independent Codex instance to audit bugs and goal completion rigorously.

Most developers who have used both tools side by side share the same intuition: Codex is often less fluid than Claude when scaffolding large chunks of architecture from scratch, but when it comes to nitpicking code, catching subtle bugs, and checking boundary conditions, Codex is far stricter than Claude. RLCR exploited that exact complementarity, letting Claude move fast on the main skeleton while Codex guarded the quality gate. Whenever Codex spotted a defect or judged an acceptance criterion unmet, its review comments bounced straight back to Claude for another pass, looping until every issue was resolved.

Long-horizon loops face another hazard: after a dozen rounds, models easily lose the plot in local details and forget the original goal. Humanize 1.0 paired the loop with two stabilizing mechanisms:

- **Goal Tracker**: keeps the immutable ultimate goal and Acceptance Criteria separate from mutable stage tasks, checking back against the source of truth on every round to prevent goal drift;
- **Full Alignment Check & Circuit Breaker**: periodically zooms out from local patches for a full-scope audit, and automatically trips a circuit breaker if the loop stalls across consecutive rounds instead of spinning forever.

![Humanize 1.0 RLCR feedback loop](/figures/01-rlcr-workflow.svg)

*Figure 1-1: The RLCR feedback loop in the official Humanize 1.0 repository.*

::: info Community Story | After Cutting 60 Agents
Before `PolyArch/humanize` existed, Sihao Liu built GAAC with more than 60 agents passing messages to one another. After repeated real-world failures, he deleted the entire organizational shell and kept a single minimal loop: Claude builds, Codex reviews. [Read the full story: After Cutting 60 Agents →](/en/stories/04-cutting-sixty-agents)
:::

Looking back, Humanize 1.0 started as a personal utility cobbled together for research and coding. Once it settled into a groove, everyone realized it could carry far more engineering complexity than originally expected.

## Beyond Single-Turn Chat: From gem5 and a C Compiler to Machina and Slide Decks

One of the earliest battle-tested cases frequently cited in the community was refactoring the build system of the architecture simulator **gem5**. [gem5 PR #2969](https://github.com/gem5/gem5/pull/2969) replaced its long-standing SCons build with CMake + Ninja while also adding a parallel Bazel build. The change touched over 500 files; the hard part was keeping intricate code-generation chains like ISA Parser, SLICC, and SimObject intact, verifying that the old and new build systems produced identical object sets, and passing upstream maintainer review (see the community writeup ["Humanize: Refactoring the gem5 Build System with a Single Prompt"](https://zhuanlan.zhihu.com/p/2011939681307206316)).

Right after that, on February 5, 2026, Anthropic researcher Nicholas Carlini published ["Building a C compiler with a team of parallel Claudes"](https://www.anthropic.com/engineering/building-c-compiler), which made waves across the systems programming world. The experiment ran **16 `Claude Opus 4.6` agents** in parallel across nearly **2,000** Claude Code sessions over two weeks, consuming 2 billion input tokens and 140 million output tokens (roughly $20,000 in API spend) to write [Claude's C Compiler (CCC)](https://github.com/anthropics/claudes-c-compiler) from scratch in about 100,000 lines of Rust. On release day, it could compile Linux 6.9 on x86, ARM, and RISC-V, as well as QEMU, FFmpeg, SQLite, Postgres, and Redis (though the 16-bit x86 stage still called GCC, and generated code quality trailed GCC `-O0`).

Reading closely into how CCC was built, the most striking detail was how dead-simple its harness was: a loop script launching Claude, isolated containers, a shared bare Git repo, and plain-text task locks. No fancy communication protocol, no omniscient master scheduler. The author poured most of his effort into tests, execution environments, and rock-solid verifiers. The reason is straightforward: when the verifier breaks, running 16 agents in parallel only amplifies your bugs sixteenfold.

After reading that writeup, I ran two solo experiments in my own home turf of systems virtualization. First, using Claude paired with Codex, I rewrote QEMU's TCG dynamic binary translation engine in Rust as [tcg-rs](https://github.com/gevico/tcg-rs) (writeup: ["5 Days, 45,000 Lines of Rust: Rewriting a Binary Translation Engine with Claude + Codex"](https://mp.weixin.qq.com/s/nDMDtWLwFqlYCr8dNk5Pwg)). Next, in two days, I built the first version of [cosim-gpu](https://github.com/gevico/cosim-gpu), linking QEMU/KVM to gem5's cycle-accurate AMD MI300X model over Unix sockets and shared memory (writeup: ["In Just Two Days: Bringing an MI300X GPU into QEMU with Claude"](https://mp.weixin.qq.com/s/LG_PSQyQApr6zeilCCXLNg)). Those two v1 prototypes proved how far a single model could reach in low-level systems code, yet they also showed me the ceiling of interactive chat firsthand: as soon as a task ran long, the human still had to babysit the terminal nonstop.

After joining the Humanize community in March 2026 (and demoing `tcg-rs` and Humanize at [OS2ATC 2026](https://os2atc.cn/) on March 28), I expanded `tcg-rs` into a full-system Rust emulator, [Machina](https://github.com/gevico/machina), and moved both `Machina` and `cosim-gpu` onto Humanize 1.0.

From that point on, my daily rhythm changed completely. Instead of sitting in front of a TUI trading messages with a model turn by turn, I spent the daytime or pre-bedtime nailing down the spec, constraints, and acceptance criteria, kicked off Humanize before going to sleep, let it run overnight, and woke up to inspect test results and commits. My daily token consumption jumped from a few million to 100 million, and sometimes a billion. Looking back at one month on `Machina` (details in ["Burning $6,300 in a Month Taught Me How an Agent Team Flywheel Actually Spins"](https://mp.weixin.qq.com/s/S45KRGmDCCLu5GoBa7v2bQ)): **11 plans, 12 Humanize sessions, 77 rounds of Claude Build x Codex Review, and 407 commits**, every step backed by a full paper trail of plans, empirical test evidence, and review logs.

::: info Community Story | Compiling tmux 3.6a at Midnight and Pre-move
Once long-horizon loops started running overnight, the community's obsession with terminal tooling briefly overshadowed application code: someone compiled `tmux 3.6a` from source at midnight just to keep multi-pane monitoring smooth, while others developed a bullet-chess "pre-move" habit of queuing follow-up prompts ahead of time. [Read the full story: Compiling tmux 3.6a at Midnight and Pre-move →](/en/stories/01-premove-and-tmux)
:::

One unexpected field use case was building presentation slides. Single-shot architecture diagrams generated by models routinely came out with misaligned arrows, crooked connectors, and uneven spacing. Put that same job inside an RLCR loop, and the difference was night and day: the Reviewer checked connector targets, layer ordering, spacing, and overall alignment round by round, listing concrete defects for the Builder to fix one by one. After a few passes, the diagrams came out crisp and clean. The underlying trick was simple: the harness turned a vague subjective complaint ("this looks off") into checkable, locatable, fixable items so the next pass could reliably clean up what the last pass exposed.

![PPT architecture diagram before and after review](/figures/02-ppt-review.svg)

*Figure 1-2: Multi-round independent review cleans up connectors, ordering, spacing, and layout item by item.*

By March 30, [Boris Cherny showcased](https://x.com/bcherny/status/2038454336355999749) two session-access features in Claude Code: `--teleport` pulls a cloud session down to your local machine, while `/remote-control` ([official docs](https://code.claude.com/docs/en/remote-control)) lets you steer a session still running on your local box from a phone or browser. Code and execution stay on your own machine, and your phone turns into a pocket console. I joked at the time that systems programmers could finally sit in a Starbucks with a coffee all day, watching multiple agent streams make progress from a phone. In a real sense, the developer's primary workspace was shifting from a code editor to a mission control dashboard.

::: info Community Story | Checking Dashboards at Starbucks and Straightening Slide Diagrams
On one side, RLCR turned crooked architecture slides into razor-straight diagrams round after round; on the other, `/remote-control` let engineers monitor long runs from a phone at a cafe. The daily developer surface was quietly migrating from editor to task console. [Read the full story: Checking Dashboards at Starbucks and Straightening Slide Diagrams →](/en/stories/03-starbucks-and-ppt)
:::

## Control Theory, Judgement Engineering, and Real Failure Logs

Once individual runs stretched from overnight to multiple days or even two weeks, community discussions quickly moved past "how to write prompts" and turned toward control systems, multi-agent topologies, and methodological validation.

### Harness Engineering Is Control Theory

On February 11, 2026, OpenAI's Ryan Lopopolo published ["Harness engineering: leveraging Codex in an agent-first world"](https://openai.com/index/harness-engineering/). It profiled a team that grew from 3 to 7 people and shipped roughly a million lines of code and 1,500 PRs over five months without hand-writing product code, running entirely through Codex. Its central motto was **"Humans steer. Agents execute."** Humans curated a lean repository knowledge index (keeping `AGENTS.md` crisp), exposed logs and metrics to the agent, encoded architectural constraints as mechanical linters and structural tests, and periodically swept away code drift.

When the group discussed the post on March 20, one community member distilled it into a single sharp line: **Harness engineering is control theory.** Map Humanize 1.0 onto a feedback control loop and every piece clicks into place: the spec and acceptance criteria are the reference setpoint, the Builder is a stochastic plant with probabilistic error, automated tests and the independent Reviewer act as sensors providing observation feedback, the Goal Tracker maintains state, and the outer loop plus circuit breaker apply corrective action or halt the system if it runs away. Put simply, the engineering center of gravity moved back to keeping the "goal → execution → observation → correction" loop stable.

### Subagents vs. Agent Teams: Unpacking Collaboration Topologies

On March 23, the group had a deep debate on multi-agent collaboration: for complex coding jobs, should you rely on centrally dispatched **Subagents**, or **Agent Teams** where nodes message one another directly (often casually called Swarm Mode in the chat)?

The debate quickly converged on four concrete engineering constraints: first, if one coordinator manages everything, do its context window and I/O become the first bottleneck? Second, if subagents talk privately peer-to-peer, does that create a black box invisible to both the human and the coordinator, making auditing and debugging miserable? Third, should handoffs strictly go through files and isolated Git worktrees? Fourth, when you crank up concurrency, what actually grows faster: useful output or coordination overhead?

The centralized camp summed up its stance with a memorable line: "Soldiers doing the work don't need to talk to each other." Dispatch well-scoped subtasks to isolated subagents (or `/batch`), return artifacts through files and dedicated branches to the coordinator, and every change stays auditable and reversible. The other camp warned that at larger scale, a single coordinator quickly drowns in aggregation context. Around the same time, Anthropic's [multi-agent engineering guide](https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them) offered a sobering number: on equivalent tasks, multi-agent setups typically consume **3x to 10x** the tokens of a single agent, paying off reliably only for context isolation, naturally parallel subtasks, and low-context black-box verification. Meanwhile, [Multi-Agent Wiki](https://multi-agent.wiki/) (source repo [`fuergaosi233/multiagent-explorer`](https://github.com/fuergaosi233/multiagent-explorer)) broke patterns like Subagent, Handoff, Parallel, Pipeline, Debate, and Blackboard down into checklists covering control, isolation, merge semantics, and recovery. From that point on, the community deliberately separated "how many agents to spawn" from "which collaboration topology to use."

![Subagent vs. Agent Teams collaboration topologies](/figures/03-agent-topology.svg)

*Figure 1-3: Subagents emphasize isolation and centralized aggregation, while Agent Teams / Swarm emphasize peer-to-peer messaging and open exploration.*

::: info Community Story | "Soldiers Doing the Work Don't Need to Talk"
Amid the excitement over 16 parallel Claudes building a C compiler, the community quickly drew a sharp line over whether worker agents should chat behind the scenes: parallel throughput depends on task boundaries, isolation, and external verification, whereas private peer-to-peer chatter often backfires. [Read the full story: "Soldiers Doing the Work Don't Need to Talk" →](/en/stories/02-no-talking-soldiers)
:::

Around the same period, [Superpowers](https://github.com/obra/superpowers) (a composable software-development Skills methodology built by Jesse Vincent and Prime Radiant) became widely used in the group. People loved its **Brainstorming** step: asking targeted follow-up questions to refine a developer's hazy notion into a crisp spec and plan before handing it to Humanize for execution. In the chat, this combo was nicknamed "Wish → Superpowers questioning → Humanize execution." Field runs also revealed its boundary: on long-horizon experiments where the target was already crystal clear, heavy brainstorming only slowed things down. Superpowers itself proved the point on March 25 in `v5.0.6`, ripping out an extra Subagent Plan Review that cost around 25 minutes for little visible gain and replacing it with a ~30-second inline self-check.

### Sanitized Postmortems and Real Failure Issues

Once runs stretched across days or weeks, standard unit tests could not catch failure modes that only surfaced after a dozen rounds: goal drift, false completion claims, or whack-a-mole oscillations where fixing one bug broke another. In mid-March, `PolyArch/humanize` added a pre-exit [methodology analysis](https://github.com/PolyArch/humanize/commit/29a528fbd6b8ff97be5c60443047d5d2d193f89f) step: before wrapping up a long run, the model reviews the full trajectory, strips business-specific details using a sanitization template and read-validation script, distills generalizable harness flaws, and files a repository Issue after human confirmation (opt out with `--privacy`). People joked that "community members are the CI."

The earliest batch of public Issues captured a remarkably candid failure profile of early coding agent harnesses:

- **[Issue #53](https://github.com/PolyArch/humanize/issues/53)**: a 23-round run covering 30 tasks, 7 phases, 37 commits, and 900+ tests. The Reviewer caught 4 critical bugs, yet the run exposed three systemic flaws: stall detection misclassified steady work on a single architectural problem as stagnation, the static plan could not absorb mid-flight architectural adjustments, and Builder and Reviewer deadlocked over task ordering;
- **[Issue #54](https://github.com/PolyArch/humanize/issues/54)**: in 7 resumed rounds, 4 rounds went to patching individual bugs one by one inside the same subsystem, burning 57% of implementation rounds for roughly 15% of real progress. That classic local whack-a-mole loop directly prompted subsystem-level audits and progress-velocity signals;
- **[Issue #55](https://github.com/PolyArch/humanize/issues/55)**: across 6 straight rounds, the Builder prematurely claimed acceptance was met, and only the Reviewer actually running builds and runtime tests exposed the failures. The lesson was clear: closing any acceptance item requires mandatory raw test evidence;
- **[Issue #57](https://github.com/PolyArch/humanize/issues/57)**: across 19 rounds total, the first 4 rounds already satisfied core acceptance criteria, while the remaining 15 added zero new acceptance progress, oscillating 8 rounds patching and reverting the same resource-lifecycle issue. "Acceptance convergence" and "endless polishing" had to be separated structurally.

### Judgement Engineering and the Model Absorption Law

An internal Humanize talk in April synthesized this phase into **From Agentic Flow to Judgement Engineering** (later written up as [arXiv:2610.08900](https://arxiv.org/abs/2610.08900); deck in [Humanize 1.0 Internal Slides](https://drive.google.com/file/d/1bvQl_IE1JyXqW6NkSMFPrs_G0erAdgca/view?usp=sharing)). Its thesis was straightforward: as code generation grows cheap, the basic unit of software engineering shifts from a single completion to a loop, and the genuinely scarce work becomes **judgement**: deciding whether a goal is testable, whether evidence is sufficient, and when to keep pushing versus when to stop. Strip away unnecessary organizational wrappers, and the minimal judgement loop needs only three parties (Human Architect, Builder, and independent Reviewer) backed by four concrete principles that can be encoded directly in code and process:

1. **The Plan is the loop's constitution**: spell out Goals, Non-goals, observable Acceptance criteria, Constraints, Milestones, and Risks before writing code; freeze the approved plan read-only, and require an explicit Amendment Record for any mid-flight change;
2. **Review is the judgement boundary**: the Builder hands off a structured Summary as its interface, and the Reviewer checks goal alignment, regression risk, and real progress against the actual diff, plan, and empirical test evidence;
3. **Front-load mechanical checks (Delta Card)**: have scripts generate a Delta Card first, comparing what the model claims it changed against the real diff on disk and verifying whether tests actually ran, leaving fewer and cleaner judgement calls for the Reviewer;
4. **Failures leave methodological traces (BitLesson)**: record hard-won lessons across rounds in `BitLesson`, inject relevant ones on demand via a Selector, and harden recurring defects into gates, tests, or repository Issues.

Around the same time, on March 24, Anthropic published Prithvi Rajasekaran's ["Harness design for long-running application development"](https://www.anthropic.com/engineering/harness-design-long-running-apps), demonstrating a Planner / Generator / Evaluator trio running for 6 hours straight. The community's initial reaction was muted because people in the group were already running longer horizons on gnarlier systems. One sentence in the second half, however, struck a deep chord: every harness component encodes an assumption about what current models cannot do yet, and once the next generation of models handles it natively, you should tear down the scaffolding that is no longer load-bearing. Sihao Liu pushed that thought into a blunt litmus test: **the way to tell whether a harness feature actually matters is whether the next generation of models makes it built-in.** Good patterns emerge first in prompts, get packaged into skills and harnesses once proven, and eventually get absorbed by model labs into weights or native runtimes. When that happens, the outer harness should grow thinner and move on to the next frontier models have not solved yet.

## Hitting the Wall: RLCR's Long-Tail Convergence and the CSP Boundary

Humanize 1.0 proved multi-day autonomous development could work, yet it quickly ran into a very concrete bottleneck: **it flew through building the main skeleton, then struggled to land cleanly at the finish line.**

### The 20/80 Long Tail and the PID Analogy

After several long runs, the community spotted a clear cost curve in RLCR: in the early rounds, the Builder moved fast, laying out the architecture, interfaces, and core modules where most Builder tokens went. Once the job entered the wrap-up phase, the Builder changed only a handful of lines per round while the strict Codex Reviewer kept digging up corner-case nitpicks. After P0 and P1 bugs were gone, P2 and P3 items kept trickling in; sometimes fixing one issue nudged another into view. On April 11, someone in the group summed it up bluntly: real implementation took roughly **20%** of the wall-clock time, while the other **80%** went into getting Codex to finally sign off.

| Phase | Builder Token Spend | Reviewer Relative Role | System Behavior |
| --- | --- | --- | --- |
| First ~20% of time | ~80% of total Builder tokens | Checks whether core features and primary acceptance items are met | Rapid progress, wide-ranging edits, skeleton comes together fast |
| Middle phase | Steadily declining | Gradually sets the pace | Fills edge logic, shifts toward quality and regression checks |
| Final ~80% of time | ~20% of total Builder tokens | Keeps flagging local details and boundary defects | Tiny patches, stuck in a P2/P3 long tail with occasional fix-and-revert oscillations |

![Builder vs. Reviewer long-tail convergence curve](/figures/04-long-tail-curve.svg)

*Figure 1-4: Early rounds concentrate Builder tokens on building the main skeleton; later rounds see the Reviewer dominate, stretching out a pronounced P2/P3 long tail.*

Starting April 10, the community borrowed control-theory vocabulary, treating the Reviewer as a feedback sensor and dubbing the back-and-forth tug-of-war between Builder and Reviewer "binary oscillation." On April 14, the repo merged a concrete PID-inspired patch: [PR #81](https://github.com/PolyArch/humanize/pull/81) fed cumulative commits plus the last three rounds of Summaries and Reviews into the Reviewer, using historical negative feedback to damp local jitter. The commit mapped the gap between Goal Tracker and acceptance criteria to **P**, multi-round trajectory history to **I**, and single-round delta to **D**. By May 21, Sihao Liu settled on an even simpler stopping habit: as soon as every remaining Reviewer complaint drops to P2 trivia, the human steps in and stops the loop.

::: info Community Story | The 80% Spent Coaxing Codex to Sign Off
The first 20% of wall-clock time built the core system; the remaining 80% went to haggling line by line with a strict Codex Reviewer over P2 and P3 nits. That frustrating long tail pushed the community toward control theory, PID history feedback, and the pragmatic rule of calling time once only P2s remain. [Read the full story: The 80% Spent Coaxing Codex to Sign Off →](/en/stories/05-long-tail-and-pid)
:::

### The Fundamental Split: Constraint Satisfaction (CSP) vs. Optimization

Long-tail runtime could be mitigated with trajectory history or a human hitting stop. When people took RLCR into CUDA kernels and low-level performance operators, though, that single flow hit a fundamental mathematical wall.

Strip away the surface details, and the two classes of work have completely different mathematical structures:

- **Conventional software engineering is a Constraint Satisfaction Problem (CSP)**: formally, `find x s.t. x ∈ C`. You lay out complete functional requirements and acceptance tests; once every feature works and all tests and linters pass, even if the code carries a bit of redundant "AI Slop," it still counts as a valid feasible solution. At the same time, subtle logic bugs in business code rarely get caught completely by mechanical scripts alone, so paying a strict text-based Codex Reviewer to inspect line by line is money well spent.
- **CUDA kernels and low-level operators are Optimization problems**: formally, `min f(x)`. Here, every extra instruction or redundant memory access directly hurts performance. Two structural properties completely break RLCR's premises:
  1. **The performance lower bound is unknown**: nobody can write "done once we hit 1,000 cycles" in `plan.md` ahead of time. All you can do is push performance downward round by round within a fixed time and cost budget;
  2. **Real hardware is the hardest verifier there is**: compile the kernel, run it on an actual GPU or simulator, check numerical accuracy, and measure real latency and throughput. You know immediately whether it is right and whether it got faster. Hardware execution enforces the constraints natively. Spending huge piles of time and tokens having Codex read code text for a code review becomes pure waste. Better to rip out the text Reviewer altogether and throw every bit of compute and context at driving the metric lower.

## The Second Paradigm: Flame-Chase

In April 2026, Zijian Zhang proposed Humanize's second core paradigm for kernel and performance optimization: **Flame-Chase**. Named after the Flame-Chase Journey in *Honkai: Star Rail*, the idea is to let participants with different temperaments and strengths take turns carrying the torch forward.

Flame-Chase drops the text Reviewer entirely, makes real compilation, numerical correctness verification, and performance benchmarks the sole judge, and rotates different model families and CLIs in relay over the same shared repository (a common pairing is `Claude Code` + `Claude Fable 5` alternating with `Codex` + `GPT-5.6 Sol`, with room to plug in `Kimi K3` or other models anytime):

- **`Claude Code` + `Claude Fable 5`**: willing to attempt sweeping structural refactors, breaking out of the current loop skeleton and memory layout to try fresh designs; the trade-off is that aggressive rewrites sometimes regress performance;
- **`Codex` + `GPT-5.6 Sol`**: excels at patient, surgical local tuning, squeezing extra cycles out of an existing implementation; its blind spot is getting trapped in a local optimum without breaking out on its own.

The relay rules are dead simple: each runner inherits the current codebase and task board, and only changes that pass numerical checks and strictly improve measured performance get committed as the new baseline. Any regression gets discarded on the spot, and the torch passes to the next model family. Behind this lies a practical observation: any single model's reasoning distribution and search habits have boundaries; run it for many consecutive rounds and it starts circling inside its own blind spots. Rotating heterogeneous model families opens up exploration diversity and gives the system repeated chances to jump out of local optima (see [Chapter 4 | Flow Science](/en/chapters/04-flow-science) for controlled ablations and curves).

![CSP vs. Optimization dual-paradigm comparison](/figures/01-csp-vs-optimization.svg)

*Figure 1-5: RLCR for constraint satisfaction and Flame-Chase for optimization formed the dual-paradigm starting point of Humanize 1.*

Putting both paradigms side by side makes their boundaries crystal clear:

| Dimension | RLCR (Constraint Satisfaction Loop) | Flame-Chase (Optimization Relay) |
| --- | --- | --- |
| Mathematical reduction | Constraint Satisfaction Problem (CSP): `find x s.t. x ∈ C` | Optimization problem: `min f(x)` |
| Typical workloads | Building full projects from scratch, complex system refactors, multi-module delivery | CUDA kernels, VLIW/SIMD kernels, low-level operators and systems tuning |
| Primary judge | Independent text Reviewer (Codex) + automated tests and acceptance checklist | Real hardware/simulator compilation, numerical correctness checks, and benchmarks |
| Heterogeneous roles | Split gatekeeping: Builder (Claude) implements x Reviewer (Codex) audits | Relay handoffs: sweeping refactors and fine-grained local tuning take turns pushing one baseline |
| Progress & stopping | Checks off items against a read-only Plan; exits on completion, circuit breaker, or human stop | Keeps only strictly faster verified versions; keeps pushing within time and cost budgets |

By late April 2026, the community had two completely distinct workflows in hand: **RLCR** for constraint satisfaction and **Flame-Chase** for optimization. That immediately raised an obvious question: if we already have two totally different flows, then once we take on formal math proofs, science competitions, ML benchmarks, and long-horizon research, we are bound to need a third, a fourth, and eventually dozens of distinct flows. Patching shell scripts and hooks hardcoded to specific CLIs was clearly running out of road. We needed a unified runtime decoupled from concrete models and CLI tools, capable of hosting any flow cleanly.

With that realization, the community walked straight into three months of architectural detours, rapid model turnovers, and one decisive subtraction. We pick up that journey in [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime).

::: details Sources & Further Reading
- **Origins and org rename**: In community oral history, Sihao Liu noted conceiving the idea in November 2025; the public engineering trail starts with [SihaoLiu/gaac](https://github.com/SihaoLiu/gaac) created on December 22, 2025 (first commit January 5, 2026), [PolyArch/humanize v1.0.0](https://github.com/PolyArch/humanize/commit/888451dbe0baf71b006f03961b7eb06939c100bf) on January 12, 2026, and the GAAC deprecation commit on January 14, 2026. The repository originally lived under the `humania-org` organization before migrating to `PolyArch` in mid-April 2026.
- **Personal validation timeline**: The initial versions of `tcg-rs` (first commit February 8, 2026; original URL `zevorn/tcg-rs` now 301-redirects to `gevico/tcg-rs`) and `cosim-gpu` (first commit March 8, 2026) were built prior to deep adoption of Humanize to test solo-agent capability; both transitioned onto Humanize in late March (`cosim-gpu` added `.humanize` to `.gitignore` on March 18; `tcg-rs` was renamed `Machina` on March 30 and adopted `.humanize/plans/` on April 4).
- **Terminology and measurement notes**: "Harness engineering is control theory" and PR #81's PID mapping are engineering analogies distilled by the Humanize community in practice (distinct from OpenAI's original wording, and PID role assignments shifted between April and June). The 20/80 Builder token distribution in the long-tail table reflects multi-run community observations, while the Reviewer column shows relative trend. The sanitized postmortem mechanism runs sanitization via `methodology-analysis-prompt.md` and `loop-read-validator.sh` before filing an Issue with human approval.
- **Further reading**: Full paper IDs, slide decks, and repository links are indexed in [Appendix A | Papers, Repositories & Resources](/en/appendix/a-resources), with detailed verification notes and version errata in [Appendix B | Fact-Check & Errata](/en/appendix/b-errata-and-archive).
:::
