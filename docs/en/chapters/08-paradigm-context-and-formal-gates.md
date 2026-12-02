# Paradigms, Context & Formal Gates

Once `Opus 5.5` and `DeepSeek V4.1 Flash` began pouring code into repositories at hundreds of TPS across dozens of concurrent lanes, engineering habits built for slow manual typing hit three walls at once: upfront white-box `Spec` documents could no longer keep pace with rapid prototyping; bloated boilerplate and auto-appended memory files degraded model attention; and text-only model Code Review could no longer match generation speed or catch subtle state-machine flaws.

Across autumn and early winter 2026, the community converged on layered contract boundaries, four-tier context governance, and Lean 4 formal verification gates.

![Four-tier context governance and Lean Spec Coding dual gates](/figures/08-context-and-formal-gates.svg)

*Figure 8-1: Left: four-tier context separation replacing runaway auto-memory. Right: `lean spec coding`, pairing human-owned external/mid-layer contracts with parallel Lean 4 formal proofs and hardware benchmarks.*

## From White-Box Upfront Specs to Outer and Mid-Layer Contracts

In early-2026 Humanize 1.0 workflows, `plan.md` often acted as an exhaustive white-box blueprint specifying internal module splits, helper signatures, and local data structures upfront (which Chapter 5's early `Coach Mode` also checked layer by layer).

On September 20, Sihao Liu challenged that habit directly: **"Writing a perfect Spec/Rationale before implementing is an outdated methodology."** Because frontier models stand up working prototypes so quickly, ten rounds of paper design miss trade-offs that live code exposes immediately. His updated cadence caps initial `Fable` + `Astra` drafting at 10 rounds (moving to code as soon as issue counts drop sharply), builds a 0%–10% working prototype first, runs dedicated redundancy cleanups every 10% of progress (every 100k lines in million-line repos), and brings `Astra` in past the halfway mark for global refinement.

Between October 22 and October 29, Zijian Zhang pushed further with **`Manual Coding`** and **`Reference Coding`**: "Specs do not matter anymore; acceptance is what matters... The root cause of spaghetti code is insufficient regularization." For applications and CLI tools, humans maintain only external behavioral manuals (CLI flags, arguments, and public API surfaces), leaving internal code structure freely evolutionary under strict acceptance tests.

::: info Community Story | Two-Hour Course, `Manual Coding`, and `hmz` Release Sprints
From producing two hours of undergraduate course videos for under $30 in equivalent subscription spend to proposing `Manual Coding`, `Reference Coding`, and the 50-line `AGENTS.md` ceiling, Zijian Zhang kept redrawing the boundary between human and agent across three months of nonstop releases. [Read the full story: 26 | 2h Course, Manual Coding & hmz Releases →](/en/stories/26-zijian-manual-coding-and-hmz-sprint)
:::

Unpacking abstraction granularity resolves the apparent tension with Chapter 1's "Plan as Constitution": **what retired is upfront white-box micromanagement of internal module bodies, whereas external behavioral contracts and quantitative acceptance criteria grew stricter than ever.**

For low-level simulators, compilers, and distributed systems where crooked internal boundaries are prohibitively expensive to untangle later, building on Chapter 5's four-step systems workflow led me to a **"mid-layer contracts + front-loaded quantitative acceptance"** line:

- **Release internal module implementations**: let models freely write and refactor loop bodies, local helpers, and test boilerplate;
- **Lock three mid-layer contracts in human hands**: **core data schemas, inter-module API signatures, and cross-component interaction protocols** (focusing comprehension gates strictly on these three seams);
- **Front-load quantitative acceptance and multi-granularity tests**: embed measurable targets directly in the Plan alongside API, module, simulator, and hardware edge-case suites budgeted from historical Flow runs.

## "Beta-Amyloid," the Auto-Memory Trap, and Four-Tier Context Hygiene

Releasing white-box micromanagement never justifies launching high-TPS generation with fuzzy boundaries. After an `Astra` run produced **`515 files changed, 1,325,042 additions`** on September 22, and Sihao Liu contrasted a wasted full day of blind `/fast` runs against solving the same problem cleanly in 4 hours with **3%** of the code volume once architecture boundaries were written down, he framed the failure mode sharply:

> "Laziness, handing control to AI before thinking clearly about what you want, is the root of AI slop. Once you get lazy, **beta-amyloid** accumulates in the codebase; too much leads to dementia. **Thinking clearly is the fastest `/fast`; thinking fuzzily is the biggest `/slop`.**"

At the same time, "automatic Memory" collapsed under source-level scrutiny. `CLAUDE.md` loads in full every turn, inflating cost and diluting instruction weight; `auto-memory` accumulates stale model-written assumptions over weeks. On November 16, one heavy automation repo saw an auto-appended doc hit **4,248 lines (1.1 MB)** while `MEMORY.md` reached 156 lines / 22 KB, right next to Claude Code's **silent truncation cliff at 208 lines or 25 KB** and the 256 KB single-file read rejection limit.

The community converged on **four-tier context separation** by load frequency (Figure 8-1, Panel A):

1. **Tier 1 · Always-loaded core capped at 50 lines (`AGENTS.md`)**: on November 16, Zijian Zhang set the hard ceiling that `AGENTS.md` must stay under 50 lines, reserved exclusively for task-invariant global `MUST` and `MUST NOT` rules;
2. **Tier 2 · Conditional workflows in explicit Skills**: disable `auto-memory` completely and extract reusable playbooks into on-demand Skills;
3. **Tier 3 · Passive Wiki pointers and self-describing `--help`**: on November 29, Sihao Liu replaced `PostToolUse` full-page doc injection with one-line `path:line` pointers read only on demand, paired with frontier-authored `-h/--help` guides that sharply lift open-weight tool-call accuracy (**`Spec2Impl` failures live mostly in `Spec`; `Tool_call` failures live mostly in `Help`**);
4. **Tier 4 · `why-DB` rationale archive and per-stage `/clear`**: store historical rationale in disk ADRs / `why-DB`, flush stage deliverables to disk and immediately `/clear` conversation history, and route human review side questions through zero-pollution `/btw` forks after a one-sentence intent summary.

::: info Community Story | The 50-Line Rule vs. a 4,248-Line Memory Monster
On one hand, an auto-appended memory document ballooned to 4,248 lines right against the 25 KB silent-truncation cliff; on the other, `Opus 5.5` closed out November with zombie polling loops and a rogue 10-hour experiment submission, putting context slimming and long-horizon guardrails back at center stage. [Read the full story: 23 | 50-Line Rule vs 4,248-Line Memory Doc →](/en/stories/23-fifty-lines-vs-4248-monster)
:::

## Formal Verification Enters Daily Gating and the `Proof Factory`

Once LLM throughput collapsed the human labor cost of writing formal specifications, Lean 4 and TLA+ jumped straight from academia into daily CI gates.

Following Boris Cherny's September 23 demo verifying the Claude Agent SDK with `Opus 5.5`, Lean, and TLA+ (yielding 16 fix PRs), Sihao Liu spent five hours on October 5 having `Opus 5.5` model his orchestration workflow in Lean 4:

> **Lean took 0.5 seconds to reproduce a bug that `Astra` spent 71 minutes of review finding, and uncovered 5 more real defects that `Astra` missed completely.**

Another developer immediately modeled his concurrent state machine in four Lean files and caught a deep race condition on the first run.

::: info Community Story | 0.5-Second Lean Bug Hunt and the Orchestrator-Less Experiment
In the same week, Sihao Liu used Lean to catch in 0.5 seconds a defect that took 71 minutes of conventional review, then deleted his centralized orchestrator and jammed the CI queue using nothing but GitHub Issue `blocks` dependencies. [Read the full story: 20 | 0.5s Lean Bug Hunt & No Orchestrator →](/en/stories/20-git-imitation-and-lean-bug)
:::

Six weeks of cross-domain milestones reset engineering expectations around formal verification:

| Date (2026) | Milestone | Key Measured Data & Engineering Signal |
| --- | --- | --- |
| Sep 23 | Boris Cherny verifies Claude Agent SDK | `Opus 5.5` + Lean/TLA+ produced **16 fix PRs** on a mainstream production SDK |
| Oct 5 | Orchestration workflow modeled in Lean 4 | **0.5 seconds** vs. **71 minutes** of `Astra` review, plus **5 missed defects** |
| Oct 28 | `Humanize-Prover` formalizes 4D Kakeya conjecture | Peak **141 agents**, **40.6 hours**, **1.38M lines** of Lean 4 backed by **3.5M indexed declarations** ([Chapter 6](/en/chapters/06-humanize-next)) |
| Nov 19 | ChipAgents audits open-source RTL benchmarks | Only **16%** of **653** RTL problems had specs matching their handwritten test suites |
| Nov 21 to 22 | Levent Alpöge's Riemann Hypothesis formalization certified | 6 weeks of token spend yielded **17.37M lines** (~250k pages), certified by Lean/Mathlib on three standard axioms |
| Nov 25 | Alan Yahya's team (Lexifina) formalizes US tax code | Title 26 translated to Lean 4; compiler caught **138** legislative logic conflicts in **2.5 minutes** |

Watching the 17.37M-line proof pass on November 20, Ligeng Zhu coined **`token maxing = intelligence maxing`**, pairing Sihao Liu's **`Proof Factory`** with **`Proving as a Service`**: running automated Lean verification as everyday repository CI without humans writing Lean boilerplate by hand.

::: info Community Story | From `KDA²` 3.4x and Four Papers in a Week to the 17.37M-Line Proof Night
From a 3.4x speedup on the `KDA²` kernel, four arXiv papers in one week, and open-sourcing `QDA`, all the way to the night the 17.37M-line Riemann Hypothesis proof passed verification and the "Proof Factory" vision emerged, capturing compute converting straight into scientific output. [Read the full story: 25 | KDA² 3.4x, Four Papers & 17.37M Lines →](/en/stories/25-ligeng-kda2-and-token-maxing)
:::

While compilers cannot guess subjective product intent, once outer or mid-layer contracts are defined, verification converges on **`lean spec coding`** (Figure 8-1, Panel B): **safety and liveness invariants (deadlock freedom, state bounds) are enforced by formal proof kernels, while throughput and latency are adjudicated by real-hardware benchmarks.**

Running contracts, lean contexts, and formal/benchmark gates at full speed immediately shifted pressure onto compute economics, CI queues, and multi-agent topologies, covered in [Chapter 9 | Economics, Infra & Topologies](/en/chapters/09-economics-infra-and-topologies).

::: details Sources & Further Reading
- **Primary logs & milestones**: Verified against Sep–Dec 2026 Humanfia community logs (`materials/research/` Dossier 10) and public reports (Boris Cherny Sep 23, ChipAgents Nov 19, Lean/Mathlib Nov 21–22, Lexifina Nov 25).
- **Related chapters & stories**: [Chapter 5](/en/chapters/05-human-in-the-loop) and [Chapter 6](/en/chapters/06-humanize-next); Stories [20](/en/stories/20-git-imitation-and-lean-bug), [23](/en/stories/23-fifty-lines-vs-4248-monster), [25](/en/stories/25-ligeng-kda2-and-token-maxing), and [26](/en/stories/26-zijian-manual-coding-and-hmz-sprint).
:::
