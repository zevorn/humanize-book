# Humanize 1 & Dual Paradigms

In early 2026, Vibe Coding dominated discussions around AI-assisted programming: the human states a requirement, and the agent writes the code. Most developers shifted from writing implementations by hand to acting as reviewers at the screen, inspecting outputs, flagging defects, and feeding back corrective instructions turn by turn.

That workflow runs smoothly on module-sized coding tasks. Once a project spans dozens of modules and dense edge cases, the developer turns into the manual scheduler keeping the entire loop alive and quickly becomes the throughput bottleneck. Human attention bandwidth is finite: step away from the keyboard for ten minutes, and the agent either stalls waiting for confirmation, prematurely declares victory, or burns tokens on tangential details without advancing the main objective.

Scaling up immediately raises a central engineering question: how do we build accurate, automated acceptance verification? If developers specify clear goals, constraints, and acceptance criteria upfront, can a multi-agent system drive the rest of delivery to completion?

Humanize 1.0 was created directly to answer that question.

## From GAAC to RLCR: Falling Back to One Core Loop

Humanize 1.0 grew out of a modest personal research need. Its creator, Sihao Liu (PhD in accelerator architecture from UCLA, later Research Scientist at NVIDIA Research), initially wanted to accelerate his own architecture research and simulator codebases.

In December 2025, he started [GAAC (GitHub-as-a-Context)](https://github.com/SihaoLiu/gaac), storing long-horizon agent state across GitHub Issues, PRs, and Projects inside a multi-role workflow modeled after a software engineering organization.

On real projects, that elaborate structure quickly broke down. GAAC wired together more than 60 interacting agents handing requirements, designs, code, and tests from stage to stage. Every handoff summary dropped subtle constraints; after a few rounds of telephone, execution drifted far from the original intent, burning time on internal chatter while code quality dropped sharply.

After repeated failures, Sihao Liu made a radical subtraction: he deleted all 60+ agents and the surrounding organizational shell, keeping only the single core loop that actually worked. On January 12, 2026, he committed [PolyArch/humanize v1.0.0](https://github.com/PolyArch/humanize/commit/888451dbe0baf71b006f03961b7eb06939c100bf); two days later, he deprecated GAAC and focused exclusively on Humanize.

Technically, Humanize 1.0 built upon two earlier lines of agent tooling:

1. Anthropic's terminal coding tool [Claude Code](https://www.anthropic.com/news/claude-3-7-sonnet), launched in February 2025;
2. Geoffrey Huntley's [Ralph Wiggum Loop](https://ghuntley.com/ralph/) from July 2025 (an external loop feeding the same objective, test failures, and Git history back into the agent; Anthropic subsequently shipped a Stop Hook based [Ralph Wiggum plugin](https://github.com/anthropics/claude-code/tree/main/plugins/ralph-wiggum)).

A bare loop keeps execution running, yet leaves unanswered who verifies completion. Asking a single model both to write code and to grade its own work invites premature sign-off: shaped by the same training biases and reasoning blind spots, a model struggles to catch structural errors it just introduced.

Humanize 1.0 added heterogeneous independent review, goal tracking, and stall circuit breaking on top of the loop, forming the four-stage **RLCR (Ralph Loop with Codex Review)** pipeline that made early Wishful Coding practical:

1. **`gen-idea`**: inspects the current codebase and expands a rough concept into directional drafts;
2. **`gen-plan`**: converges multi-round discussions into a structured, read-only `plan.md` with explicit acceptance criteria;
3. **Swarm implementation**: dispatches Claude with subagents to implement and test module by module;
4. **Independent Codex Review**: intercepts session exit via a Stop Hook and hands the diff to an independent Codex instance to audit logic defects and acceptance completion.

Practitioners using both tools side by side quickly noticed their complementary profiles: Codex was less fluid than Claude when scaffolding large subsystems from scratch, yet far stricter at catching subtle bugs and checking boundary conditions. RLCR paired Claude's fast structural scaffolding with Codex's strict quality gate: whenever Codex flagged a defect or unmet criterion, its findings bounced straight back to Claude for the next round until every item passed.

To keep twelve-plus-round runs from losing sight of the objective amid local fixes, Humanize 1.0 paired the loop with two stabilizers:

- **Goal Tracker**: separates immutable ultimate goals and Acceptance Criteria from mutable stage tasks, checking back against the source of truth every round;
- **Full Alignment Check & Circuit Breaker**: periodically steps back from local patches for a full-scope audit, automatically tripping a circuit breaker if consecutive rounds stall.

![Humanize 1.0 RLCR feedback loop](/figures/01-rlcr-workflow.svg)

*Figure 1-1: The RLCR feedback loop in the official Humanize 1.0 repository.*

::: info Community Story | After Cutting 60 Agents
Before `PolyArch/humanize` existed, Sihao Liu built GAAC with more than 60 agents passing messages to one another. After repeated real-world failures, he deleted the entire organizational shell and kept a single minimal loop: Claude builds, Codex reviews. [Read the full story: 04 | After Cutting 60 Agents →](/en/stories/04-cutting-sixty-agents)
:::

Once that lightweight personal workflow ran reliably, the engineering complexity it could carry exceeded everyone's initial expectations.

## Beyond Single-Turn Chat: From gem5 and a C Compiler to Machina and Slide Decks

An early flagship case in the community was refactoring the build system of the architecture simulator **gem5**. [gem5 PR #2969](https://github.com/gem5/gem5/pull/2969) replaced its legacy SCons setup with CMake + Ninja alongside a parallel Bazel build across more than 500 files, preserving intricate ISA Parser, SLICC, and SimObject code-generation chains while verifying identical object outputs and passing upstream maintainer review (see ["Humanize: Refactoring the gem5 Build System with a Single Prompt"](https://zhuanlan.zhihu.com/p/2011939681307206316)).

On February 5, 2026, Anthropic researcher Nicholas Carlini published ["Building a C compiler with a team of parallel Claudes"](https://www.anthropic.com/engineering/building-c-compiler), driving **16 parallel `Claude Opus 4.6` agents** across nearly **2,000** Claude Code sessions over two weeks (2B input tokens, 140M output tokens, ~$20,000 API spend) to build [Claude's C Compiler (CCC)](https://github.com/anthropics/claudes-c-compiler) in ~100,000 lines of Rust, capable on day one of compiling Linux 6.9 on x86, ARM, and RISC-V alongside QEMU, FFmpeg, SQLite, Postgres, and Redis (with 16-bit x86 boot still delegating to GCC and codegen trailing GCC `-O0`).

The sharpest engineering lesson in CCC was its minimalist harness: a loop script, isolated containers, a shared bare Git repository, and plain-text task locks, with zero complex messaging protocols or central scheduler. Almost all engineering effort went into test suites and rock-solid verifiers, because a broken verifier under 16-way parallelism simply multiplies defects sixteenfold.

Inspired by that report, I ran two solo systems-virtualization experiments: rewriting QEMU's TCG dynamic binary translator in Rust over five days as [tcg-rs](https://github.com/gevico/tcg-rs) (["5 Days, 45,000 Lines of Rust"](https://mp.weixin.qq.com/s/nDMDtWLwFqlYCr8dNk5Pwg)), followed by a two-day prototype of [cosim-gpu](https://github.com/gevico/cosim-gpu) connecting QEMU/KVM to gem5's cycle-accurate AMD MI300X model via Unix sockets and shared memory (["Bringing an MI300X GPU into QEMU in Two Days"](https://mp.weixin.qq.com/s/LG_PSQyQApr6zeilCCXLNg)). Both validated model reach in low-level systems code while exposing the ceiling of interactive chat: long tasks still kept a human chained to the terminal.

After joining the Humanize community in March 2026 (and presenting `tcg-rs` and Humanize at [OS2ATC 2026](https://os2atc.cn/) on March 28), I expanded `tcg-rs` into the full-system Rust emulator [Machina](https://github.com/gevico/machina) and migrated both `Machina` and `cosim-gpu` onto Humanize 1.0. My daily workflow shifted to writing crisp specs, constraints, and acceptance criteria before bed, running Humanize overnight, and reviewing test evidence and commits in the morning as daily token usage scaled from millions to hundreds of millions or billions. Across `Machina`'s first month (["Burning $6,300 in a Month Taught Me How an Agent Team Flywheel Spins"](https://mp.weixin.qq.com/s/S45KRGmDCCLu5GoBa7v2bQ)), **11 plans, 12 Humanize sessions, 77 rounds of Claude Build × Codex Review, and 407 commits** landed with complete empirical audit trails.

::: info Community Story | Compiling tmux 3.6a at Midnight and Pre-move
Once long-horizon loops started running overnight, the community's obsession with terminal tooling briefly overshadowed application code: someone compiled `tmux 3.6a` from source at midnight just to keep multi-pane monitoring smooth, while others developed a bullet-chess "pre-move" habit of queuing follow-up prompts ahead of time. [Read the full story: 01 | Building tmux 3.6a & Pre-move →](/en/stories/01-premove-and-tmux)
:::

Slide diagram generation proved another revealing test case. Single-shot model diagrams routinely suffered from crooked connectors and uneven spacing; inside RLCR, the Reviewer audited connector topology, layer ordering, and spacing round by round into actionable checklists for the Builder, turning vague visual dissatisfaction into deterministic, checkable items.

![PPT architecture diagram before and after review](/figures/02-ppt-review.svg)

*Figure 1-2: Multi-round independent review cleans up connectors, ordering, spacing, and layout item by item.*

On March 30, [Boris Cherny introduced](https://x.com/bcherny/status/2038454336355999749) `--teleport` and `/remote-control` ([official docs](https://code.claude.com/docs/en/remote-control)) in Claude Code, letting developers steer local sessions from a phone browser while keeping source files and environments on their own machines, accelerating the shift from code editors toward long-horizon mission consoles.

::: info Community Story | Checking Dashboards at Starbucks and Straightening Slide Diagrams
On one side, RLCR turned crooked architecture slides into razor-straight diagrams round after round; on the other, `/remote-control` let engineers monitor long runs from a phone at a cafe. The daily developer surface was quietly migrating from editor to task console. [Read the full story: 03 | Starbucks Dashboards & Clean Slides →](/en/stories/03-starbucks-and-ppt)
:::

## Control Theory, Judgement Engineering, and Real Failure Logs

Once continuous runs stretched across days and weeks, community focus moved from prompt phrasing to feedback control, multi-agent topologies, and failure postmortems.

### Harness Engineering Is Control Theory

On February 11, 2026, OpenAI's Ryan Lopopolo published ["Harness engineering: leveraging Codex in an agent-first world"](https://openai.com/index/harness-engineering/), documenting a team of 3 to 7 engineers shipping ~1M lines of code across 1,500 PRs in five months with zero handwritten product code under the motto **"Humans steer. Agents execute."** Discussing the article on March 20, a community member crystallized the core insight: **Harness engineering is control theory.** In Humanize 1.0, the spec and acceptance criteria set the reference target, the Builder is a noisy plant, automated tests and the independent Reviewer act as sensors, the Goal Tracker holds state, and the outer loop plus circuit breaker apply feedback correction or emergency shutdown.

### Subagents vs. Agent Teams: Unpacking Collaboration Topologies

On March 23, the community debated centrally dispatched **Subagents** versus peer-to-peer **Agent Teams** (Swarm Mode) across four engineering constraints: coordinator context saturation, un-auditable peer-to-peer black boxes, file and Git worktree isolation, and useful throughput versus coordination overhead.

Advocates of centralized dispatch argued that "foot soldiers doing the work do not need to talk," routing isolated subagents through files and branches for clean auditability and rollback. Anthropic's contemporaneous [multi-agent guide](https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them) noted that multi-agent setups typically burn **3× to 10×** the tokens of single agents, paying off primarily on context isolation, embarrassed parallelism, and low-context black-box verification, while [Multi-Agent Wiki](https://multi-agent.wiki/) ([`fuergaosi233/multiagent-explorer`](https://github.com/fuergaosi233/multiagent-explorer)) cataloged control, isolation, merge, and recovery semantics across patterns. From then on, "how many agents to run" and "which topology to wire" were treated as orthogonal choices.

![Subagent vs. Agent Teams collaboration topologies](/figures/03-agent-topology.svg)

*Figure 1-3: Subagents emphasize isolation and centralized aggregation, while Agent Teams / Swarm emphasize peer-to-peer messaging and open exploration.*

::: info Community Story | "Soldiers Doing the Work Don't Need to Talk"
Amid the excitement over 16 parallel Claudes building a C compiler, the community quickly drew a sharp line over whether worker agents should chat behind the scenes: parallel throughput depends on task boundaries, isolation, and external verification, whereas private peer-to-peer chatter often backfires. [Read the full story: 02 | "Foot Soldiers Do Not Need to Talk" →](/en/stories/02-no-talking-soldiers)
:::

Meanwhile, Jesse Vincent and Prime Radiant's [Superpowers](https://github.com/obra/superpowers) Skills popularized "Wish → Superpowers questioning → Humanize execution," while also demonstrating the cost of over-heavy scaffolding when `v5.0.6` (March 25) replaced a ~25-minute Subagent Plan Review with a ~30-second inline self-check.

### Sanitized Postmortems and Real Failure Issues

In mid-March, `PolyArch/humanize` added pre-exit [methodology analysis](https://github.com/PolyArch/humanize/commit/29a528fbd6b8ff97be5c60443047d5d2d193f89f) to sanitize long trajectories into generalizable repository Issues (opt-out via `--privacy`), capturing early harness failure modes:

- **[Issue #53](https://github.com/PolyArch/humanize/issues/53)**: across 23 rounds (30 tasks, 37 commits, 900+ tests), stall detection misjudged sustained architectural work, static plans struggled with mid-run discoveries, and Builder and Reviewer deadlocked on task order;
- **[Issue #54](https://github.com/PolyArch/humanize/issues/54)**: 4 of 7 resumed rounds patched one subsystem piecemeal (57% of rounds for ~15% real progress), motivating subsystem-wide audits and velocity signals;
- **[Issue #55](https://github.com/PolyArch/humanize/issues/55)**: 6 consecutive premature completion claims caught only when the Reviewer ran actual builds and tests, leading to mandatory raw test evidence;
- **[Issue #57](https://github.com/PolyArch/humanize/issues/57)**: core acceptance finished by round 4 while rounds 5–19 oscillated on a resource-lifecycle nit, proving acceptance convergence must be separated from open-ended polishing.

### Judgement Engineering and the Model Absorption Law

April's internal talk **From Agentic Flow to Judgement Engineering** ([arXiv:2610.08900](https://arxiv.org/abs/2610.08900); [slides](https://drive.google.com/file/d/1bvQl_IE1JyXqW6NkSMFPrs_G0erAdgca/view?usp=sharing)) distilled the minimal judgement loop down to Human Architect, Builder, and independent Reviewer governed by four rules:

1. **The Plan is the loop's constitution**: define Goals, Non-goals, observable Acceptance, Constraints, Milestones, and Risks upfront; lock approved plans read-only and require an explicit Amendment Record for changes;
2. **Review is the judgement boundary**: audit real diffs, plans, and test evidence against structured Builder Summaries;
3. **Front-load mechanical checks (Delta Card)**: script-verify claimed changes against real disk diffs and test runs before Reviewer judgement;
4. **Failures leave methodological traces (BitLesson)**: inject curated cross-round lessons via a Selector and harden recurring bugs into gates or tests.

Echoing Prithvi Rajasekaran's March 24 Anthropic post ["Harness design for long-running application development"](https://www.anthropic.com/engineering/harness-design-long-running-apps), Sihao Liu formulated a practical test: **a harness feature proves its worth when the next generation of models makes it built-in**, at which point outer scaffolding should shed weight and move to the next unsolved boundary.

## Hitting the Wall: RLCR's Long-Tail Convergence and the CSP Boundary

Humanize 1.0 soon hit a clear structural bottleneck: **fast main-skeleton construction followed by a drawn-out wrap-up tail.**

### The 20/80 Long Tail and the PID Analogy

Early rounds spent ~80% of Builder tokens standing up core modules in ~20% of wall-clock time; the remaining ~80% of time went to haggling with a strict Codex Reviewer over P2/P3 edge nits.

| Phase | Builder Token Spend | Reviewer Relative Role | System Behavior |
| --- | --- | --- | --- |
| First ~20% of time | ~80% of total Builder tokens | Verifies core features and primary acceptance criteria | Rapid progress, wide edits, skeleton forms quickly |
| Middle phase | Steadily declining | Gradually sets the pace | Fills edge logic, shifts to regression checks |
| Final ~80% of time | ~20% of total Builder tokens | Flags local details and corner defects | Tiny patches, P2/P3 long tail, occasional fix-revert oscillations |

![Builder vs. Reviewer long-tail convergence curve](/figures/04-long-tail-curve.svg)

*Figure 1-4: Early rounds concentrate Builder tokens on building the main skeleton; later rounds see the Reviewer dominate, stretching out a pronounced P2/P3 long tail.*

On April 14, [PR #81](https://github.com/PolyArch/humanize/pull/81) damped "binary oscillation" via a PID-inspired patch feeding cumulative commits and three-round history (**I**) alongside Goal Tracker delta (**P**) and single-round change (**D**) into the Reviewer; by May 21, Sihao Liu added a simpler human rule: stop immediately once only P2 nits remain.

::: info Community Story | The 80% Spent Coaxing Codex to Sign Off
The first 20% of wall-clock time built the core system; the remaining 80% went to haggling line by line with a strict Codex Reviewer over P2 and P3 nits. That frustrating long tail pushed the community toward control theory, PID history feedback, and the pragmatic rule of calling time once only P2s remain. [Read the full story: 05 | 80% of Time Pleasing Codex →](/en/stories/05-long-tail-and-pid)
:::

### Constraint Satisfaction (CSP) vs. Optimization

Applying RLCR to CUDA kernels and low-level operators exposed a deeper mathematical split:

- **Conventional software engineering is a Constraint Satisfaction Problem (CSP)**: `find x s.t. x ∈ C`. Any solution passing all functional tests and linters is feasible even with minor redundant code ("AI Slop"), and a strict text Reviewer earns its keep catching subtle logic flaws scripts miss.
- **CUDA kernels and low-level operators are Optimization problems**: `min f(x)`. Every redundant instruction hurts latency, **the theoretical lower bound is unknown upfront**, and **real hardware compilation, numerical checks, and latency benchmarks already serve as an exact verifier**, making text-based code review pure token waste.

## The Second Paradigm: Flame-Chase

In April 2026, Zijian Zhang introduced Humanize's second core paradigm for performance optimization: **Flame-Chase**, named after the relay journey in *Honkai: Star Rail*.

Flame-Chase removes the text Reviewer, makes compilation, numerical accuracy, and hardware benchmarks the sole judge, and alternates heterogeneous model families and native CLIs over one shared repository. In the representative pairing standardized across summer-autumn runs (`Claude Code` + `Claude Fable 5` alternating with `Codex` + `GPT-5.6 Sol`, or `Kimi K3`):

- **Sweeping restructurers (e.g., `Claude Code` + `Claude Fable 5`)**: boldly rewrite loop skeletons and memory layouts, risking occasional single-round regressions to escape local minima;
- **Surgical local tuners (e.g., `Codex` + `GPT-5.6 Sol`)**: squeeze register scheduling and pipeline efficiency cycle by cycle, though prone to stalling inside a local optimum if run solo.

Each runner inherits the current baseline, committing only verified changes that strictly improve measured performance and discarding regressions before handing the torch to the next model family (controlled ablations appear in [Chapter 4 | Flow Science](/en/chapters/04-flow-science)).

![CSP vs. Optimization dual-paradigm comparison](/figures/01-csp-vs-optimization.svg)

*Figure 1-5: RLCR for constraint satisfaction and Flame-Chase for optimization formed the dual-paradigm starting point of Humanize 1.*

| Dimension | RLCR (Constraint Satisfaction Loop) | Flame-Chase (Optimization Relay) |
| --- | --- | --- |
| Mathematical reduction | Constraint Satisfaction Problem (CSP): `find x s.t. x ∈ C` | Optimization problem: `min f(x)` |
| Typical workloads | Full projects from scratch, complex refactors, multi-module delivery | CUDA kernels, VLIW/SIMD kernels, low-level operator and systems tuning |
| Primary judge | Independent text Reviewer (Codex) + automated tests and checklist | Real hardware/simulator compilation, numerical checks, and benchmarks |
| Heterogeneous roles | Split gatekeeping: Builder (Claude) implements × Reviewer (Codex) audits | Relay handoffs: sweeping refactors and surgical local tuning alternate on one baseline |
| Progress & stopping | Checks items against read-only Plan; exits on pass, circuit breaker, or human stop | Commits strictly faster verified versions; explores within time and cost budgets |

Holding two structurally distinct workflows (**RLCR** and **Flame-Chase**) by late April 2026 made the next step clear: formal proofs, science Olympiads, ML engineering, and long-horizon research would soon demand dozens more specialized workflows. Hardcoding shell hooks to specific CLIs had reached its limit, setting off the three-month architectural subtraction covered in [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime).

::: details Sources & Further Reading
- **Origins and org rename**: Sihao Liu conceived the project in November 2025; public commits begin with [SihaoLiu/gaac](https://github.com/SihaoLiu/gaac) (created 2025-12-22, first commit 2026-01-05), [PolyArch/humanize v1.0.0](https://github.com/PolyArch/humanize/commit/888451dbe0baf71b006f03961b7eb06939c100bf) (2026-01-12), and GAAC deprecation (2026-01-14). The repo moved from `humania-org` to `PolyArch` in mid-April 2026.
- **Personal validation timeline**: Initial prototypes of `tcg-rs` (2026-02-08; `zevorn/tcg-rs` 301-redirects to `gevico/tcg-rs`) and `cosim-gpu` (2026-03-08) tested solo agents before adopting Humanize in late March (`Machina` renamed 2026-03-30, `.humanize/plans/` adopted 2026-04-04).
- **Terminology and measurement notes**: Control-theory and PID mappings are community engineering analogies; the 20/80 Builder token split reflects multi-run observations.
- **Further reading**: See [Appendix A | Papers & Repo Index](/en/appendix/a-resources) and [Appendix B | Sources & Errata](/en/appendix/b-errata-and-archive).
:::
