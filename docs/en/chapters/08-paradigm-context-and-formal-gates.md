# Paradigms, Context & Formal Gates

Once heterogeneous model teams pushed coding velocity up by a full tier, frontline developers quickly ran into a set of questions few people had ever needed to think hard about. When writing code was slow, most time went into typing, fixing syntax, and filling in unit tests, so engineering habits revolved around how to get code written. The moment models like `Opus 5.5` and `DeepSeek V4.1 Flash` start pouring code into a repository at hundreds of TPS across dozens of concurrent lanes, three new walls show up right away: first, the old habit of polishing an airtight `Spec` before touching code starts failing; second, runaway boilerplate and self-expanding memory files drag down the model's own attention; third, relying on another model to read text diffs for Code Review can no longer match the speed or thoroughness of code generation.

Along the way, the community accumulated a set of field-tested practices across coding paradigms, context hygiene, and formal verification gates.

---

## Shifting from "Perfect Spec First" to `Manual Coding` and `Reference Coding`

During the first half of 2026 with Humanize 1.0, most of us clung to an ingrained routine: refine `Spec` and `plan.md` until airtight, spelling out every internal module boundary and data structure upfront, and only then turn the agent loose to implement.

On September 20, Sihao Liu broke with that routine first, stating plainly in the group: **"Writing a perfect Spec/Rationale before implementing is an outdated methodology."** The reason is down-to-earth: frontier models prototype so fast that ten rounds of paper design still miss real architectural trade-offs; it is faster to let working code grow in a real environment and run periodic cleanup and refactoring passes. He worked out a staged, dual-model redundancy cleanup cadence:

1. **Fast upfront draft convergence**: `Fable` drafts the design, `Astra` pokes holes, and the human signs off, under a hard ceiling of at most 10 rounds, or stopping immediately as soon as `Astra`'s issue count drops off a cliff, then moving straight into code;
2. **Prototype first, batch cleanup on milestones**: Let Claude push 0% to 10% to stand up a working prototype, then run a dedicated redundancy cleanup every 10% of progress (every 100k lines in a million-line codebase), handing over to `Astra` past the halfway mark for thorough refinement.

A month later, on October 22, Zijian Zhang pushed this direction a big step further: **"Specs do not matter anymore; acceptance is what matters. Let's call the future `Manual Coding`, programming by user manual."** The idea is blunt: humans only need to write a clear user manual describing the runtime environment, externally visible capabilities, and behavioral boundaries; how the internal code is organized and how data structures evolve can stay entirely with the model. That same afternoon he dropped a line that circulated widely in the group: "The root cause of spaghetti code is insufficient regularization." One week later, on October 29, he tightened the idea into **`Reference Coding`** (also jokingly called "product-manager coding"): humans maintain only a reference-manual surface of CLI flags, arguments, and external API contracts, pulling the smallest human-maintained granularity all the way back to the external boundary (such as `hmz`'s daemon interface).

::: info Community Story | Two-Hour Course, `Manual Coding`, and `hmz` Release Sprints
From producing two hours of undergraduate course videos for under $30 in equivalent subscription spend to proposing `Manual Coding`, `Reference Coding`, and the 50-line `AGENTS.md` ceiling, Zijian Zhang kept redrawing the boundary between human and agent across three months of nonstop releases. [Read the full story: 26 | Two-Hour Course, `Manual Coding`, and Three Months of `hmz` Releases →](/en/stories/26-zijian-manual-coding-and-hmz-sprint)
:::

During that October 29 discussion on `Reference Coding`, drawing on my own work maintaining low-level systems software, I proposed a steadier middle line: **"mid-layer contracts + multi-granularity boundary verification."**

Watching only the outermost user manual is dangerous for low-level simulators, compilers, or distributed systems: if internal modules grow crooked, tearing them apart after failures show up is costly. Policing every internal function body, on the other hand, blows right past human bandwidth. So my line sits in the middle:

- **Let go of internal module implementation**: Hand concrete loop bodies, local helpers, and boilerplate tests to the model to write and refactor freely;
- **Hold three mid-layer contracts tightly**: **key data interface definitions, key API definitions, and inter-module interaction protocols** stay firmly in human hands;
- **Build multi-granularity boundary verification**: Layer tests from API level through module level and simulator all the way to real hardware, covering tricky edge cases (while still letting models write the test code itself).

By November 24, I added one more hard habit: before starting work, write **quantitative acceptance criteria directly into the Plan**, paired with fine-grained steps and budget estimates grounded in past Flow bills. Running this way keeps me from drowning in low-level implementation details while maintaining a crisp grip on the system skeleton.

---

## "Beta-Amyloid," the Auto-Memory Trap, and the 50-Line Rule

Once code generation speeds up tenfold, the flip side that surfaces right away is redundancy buildup and memory rot.

On September 22, a research member shared a textbook AI Slop incident: a single `Astra` commit produced **`515 files changed, 1,325,042 additions`**. The next day (September 23), Sihao Liu reviewed nearly a year of long-horizon development lessons with a vivid medical metaphor:

> "Laziness, handing control to AI before thinking clearly about what you want to do, is the root of AI slop. Once you get lazy, **beta-amyloid** starts accumulating in the code. A little is manageable; too much leads to dementia."

He had just learned that lesson the hard way: the day before, he ran `/fast` blindly for an entire day with virtually zero real progress; the next day, he sat down first to think through and write out the architecture doc and boundaries cleanly, and solved the problem completely in 4 hours using **3%** of the original code volume. He summed it up in a line worth taping beside every screen: **"Thinking clearly is the fastest `/fast`; thinking fuzzily is the biggest `/slop`."**

Around the same period, enthusiasm for "fully automatic Memory" cooled off completely. On October 27, the community checked the underlying source behavior and laid out the mechanics cleanly: `CLAUDE.md` stays loaded in full on every single turn, so letting it grow both burns money and dilutes attention on key instructions; `auto-memory` normally mounts only a few index lines, yet after weeks of unattended runs, stale assumptions and dirty context written by the model itself pile up and quietly mislead future sessions.

On November 16, a heavy automation user posted a live measurement that put the problem front and center: letting the model keep auto-appending project docs caused one document to balloon to **4,248 lines (1.1 MB)**, while the repo's `MEMORY.md` swelled to 156 lines and 22 KB, just 3 KB shy of Claude Code's hard cutoff. Once you cross that line, **`MEMORY.md` gets silently truncated past 208 lines or 25 KB** (trailing entries vanish with zero warning), and any single document under `docs/` exceeding 256 KB is rejected outright by read tools.

After hitting these pitfalls back-to-back, the community converged on a new context-hygiene discipline: **a 50-line core constraint rule + per-stage checkpoint-and-`/clear` + passive Wiki index hints**.

- **Enforce a 50-line ceiling on always-loaded instructions**: On November 16, Zijian Zhang drew the red line directly: "It is November 2026; `AGENTS.md` should not exceed 50 lines. If it does, re-examine whether you are using agents the wrong way." Always-loaded prime context belongs strictly to global `MUST` and `MUST NOT` rules that hold across **every task**; conditionally triggered rules belong in Skills; operational runbooks belong in a Wiki; and architectural rationale belongs in a separate `why-DB`.
- **Turn off auto-memory and `/clear` after every milestone**: On November 27, an overseas power user extracted the genuinely useful experience out of auto-memory into explicit Skills and disabled auto-memory completely. By early December, frontline engineers routinely wrote stage outcomes to disk and immediately ran `/clear` to wipe conversation history, starting the next phase with a clean context window.
- **Replace full-page injection with passive Wiki index hints**: On November 29, a developer tried using a `PostToolUse` hook to watch for command failures and splice full troubleshooting pages into tool output on regex match. Sihao Liu vetoed the approach immediately, pointing out that dumping whole pages into a strong model that already knows the answer is pure waste; he switched to **passive Wiki index hints**, where the hook returns a single short line with the relevant doc path and line numbers, leaving the model to decide whether to read it. Following the same principle of cutting noise and making interfaces self-describing, on November 27 Sihao verified another high-leverage trick: using a frontier model to wrap complex internal tools with clear, step-by-step `-h/--help` output dramatically improves tool-calling success rates for open-source models. As he put it: **`Spec2Impl` problems usually live in the `Spec`; `Tool_call` problems usually live in `Help`.**

While slimming down model context, human reading comprehension needs load reduction as well. On November 15, drawing from my own code-review habits, I distilled a three-step **`Human Harness`** routine: first, ask the model for a one-sentence summary of the change's intent and result; second, use `/btw` to ask zero-pollution side questions about unfamiliar terms or details without mixing background Q&A into the main development session; third, once both sides are on the same page, expand layer by layer to audit key design choices and code diffs.

::: info Community Story | The 50-Line Rule vs. a 4,248-Line Memory Monster
On one hand, an auto-appended memory document ballooned to 4,248 lines right against the 25 KB silent-truncation cliff; on the other, `Opus 5.5` closed out November with zombie polling loops and a rogue 10-hour experiment submission, putting context slimming and long-horizon guardrails back at center stage. [Read the full story: 23 | 50-Line Rule vs. 4,248-Line Memory Monster: Rogue 10-Hour Runs and Passive Wiki Indexing →](/en/stories/23-fifty-lines-vs-4248-monster)
:::

---

## Formal Verification Enters Daily Gating and the `Proof Factory`

From a technical perspective, the fastest and most surprising shift in this period was formal verification jumping straight out of academic papers into daily frontline engineering.

Whenever Lean or TLA+ came up before, most software engineers reacted the same way: too heavy, too steep a learning curve, viable only for aerospace or core cryptography libraries. Once LLM coding throughput collapsed the human labor cost of formal modeling, the equation changed overnight.

On September 23, Claude Code creator Boris Cherny publicly demonstrated using `Opus 5.5` alongside Lean and TLA+ to verify the Claude Agent SDK, generating 16 fix PRs from just a handful of prompts. Less than two weeks later, in the early hours of October 5, Humanize reclaimed #1 on `Lean-Eval` with its updated distributed DAG Workflow; that same morning, Sihao Liu followed Boris's lead and spent five hours having `Opus 5.5` model his hand-written orchestration workflow in Lean 4. Once it compiled, he posted numbers that left the entire group stunned:

> **Lean took 0.5 seconds to reproduce a bug that `Astra` spent 71 minutes of review finding, and uncovered 5 more real defects that `Astra` missed completely.**

0.5 seconds against 71 minutes, plus 5 missed bugs. Another heavy automation developer immediately repeated the exercise, wrote 4 compiling Lean files, and caught a serious bug in his own concurrent state machine on the first try.

::: info Community Story | 0.5-Second Lean Bug Hunt and the Orchestrator-Less Experiment
In the same week, Sihao Liu used Lean to catch in 0.5 seconds a defect that took 71 minutes of conventional review, then deleted his centralized orchestrator and jammed the CI queue using nothing but GitHub Issue `blocks` dependencies. [Read the full story: 20 | "Most Orchestration Workflows Are Just a Poor Imitation of Git": 0.5s Lean Bug Hunt and the Orchestrator-Less Experiment →](/en/stories/20-git-imitation-and-lean-bug)
:::

Over the next six weeks, formal verification delivered a string of cross-domain empirical cases that reset everyone's expectations around verification cost:

| Date (2026) | Milestone | Key Measured Data & Engineering Signal |
| --- | --- | --- |
| Sep 23 | Boris Cherny verifies Claude Agent SDK | `Opus 5.5` with Lean and TLA+ produced **16 fix PRs**, proving ordinary software SDKs can adopt formal checks at low cost |
| Oct 5 | Orchestration workflow modeled in Lean 4 | **0.5 seconds** to reproduce a bug `Astra` took **71 minutes** to find, plus **5 missed defects** |
| Oct 28 | `Humanize-Prover` formalizes 4D Kakeya conjecture | Peak **141 concurrent agents**, **40.6 hours**, **1.38M lines** of Lean 4 proofs, backed by a **3.5M-declaration** retrieval index (see [Chapter 6](/en/chapters/06-humanize-next)) |
| Nov 19 | ChipAgents audits open-source RTL benchmarks | Audited **653** open-source RTL benchmark problems and found only **16%** had specs matching their test cases, exposing massive blind spots in handwritten test suites |
| Nov 21 to 22 | Levent Alpöge's Riemann Hypothesis formalization passes kernel check | 6 straight weeks of token spend produced **17.37M lines** of proof (~250,000 pages), certified jointly by Lean and Mathlib; MIT mathematician Andrew Sutherland confirmed it relies only on three standard axioms |
| Nov 25 | Alan Yahya's team (Lexifina) formalizes US federal tax code | Translated Title 26 of the US Code into Lean 4; the compiler caught **138** legislative logic errors in **two and a half minutes** |

Around midnight on November 20, watching that 250,000-page Riemann Hypothesis proof land, Ligeng Zhu posted a summary that quickly swept the chat: **`token maxing = intelligence maxing`**. Earlier, on November 10, Sihao Liu (whose view had shifted completely within two weeks) had already put forward the **`Proof Factory`** framing. Building on the millisecond-latency retrieval engine over 3.5 million lemmas behind `Humanize-Prover`, Ligeng proposed **`Proving as a Service`**, turning formal proving into CI-style infrastructure that runs automatically on repositories every day. When everyday developers worried they could never learn Lean themselves, Ligeng's reply was dead simple: "Mainly because humans won't be writing Lean anymore."

::: info Community Story | From `KDA²` 3.4x and Four Papers in a Week to the 17.37M-Line Proof Night
From a 3.4x speedup on the `KDA²` kernel, four arXiv papers in one week, and open-sourcing `QDA`, all the way to the night the 17.37M-line Riemann Hypothesis proof passed verification and the "Proof Factory" vision emerged, capturing compute converting straight into scientific output. [Read the full story: 25 | From `KDA²` 3.4x and Four Papers in a Week to the 17.37M-Line Proof Night →](/en/stories/25-ligeng-kda2-and-token-maxing)
:::

Nobody treated formal verification as a silver bullet, of course. On November 25, discussing the boundary between tax-code formalization and everyday business software, the group drew the scope cleanly: a compiler can never guess the subjective product intent inside a human's head, so formal methods do not eliminate requirements communication. Once spec boundaries are written down, however, the main engineering verification track sits solidly on **`lean spec coding`**: **system correctness and liveness (such as deadlock freedom and state-machine bounds) go to formal proofs as hard gates, while average performance and throughput go to real-hardware benchmarks.**

Once coding paradigms pull back to outer contracts, context shrinks inside the 50-line rule, and formal proofs plus automated benchmarks spin at high frequency, the whole machine can finally run at full throttle. Right on cue, unexpected pressure hit from the other side of the ledger and physical infrastructure: tokens kept getting cheaper while sandbox compute and CI queues buckled first, and multi-agent coordination still refused to converge on a single answer. We turn to that next in [Chapter 9 | Economics, Infra & Topologies](/en/chapters/09-economics-infra-and-topologies).

::: details Sources & Further Reading
- **Primary logs & public milestones**: Facts, dates, and quotes in this chapter are verified against Humanfia community engineering discussions from September to December 2026 and contemporaneous public reports (Boris Cherny's September 23 demo, ChipAgents' November 19 RTL audit, Lean/Mathlib's November 21 to 22 certification of Levent Alpöge's Riemann Hypothesis formalization, and Lexifina's November 25 tax-code formalization), archived in the anonymized primary-source verification log under `materials/research/`.
- **Related chapters & stories**: For the detailed architecture of `Humanize-Prover` and the 4D Kakeya conjecture, see [Chapter 6](/en/chapters/06-humanize-next); for earlier `Human Harness` evolution, see [Chapter 5](/en/chapters/05-human-in-the-loop); related stories include [20 | 0.5s Lean Bug Hunt and the Orchestrator-Less Experiment](/en/stories/20-git-imitation-and-lean-bug), [23 | 50-Line Rule vs. 4,248-Line Memory Monster](/en/stories/23-fifty-lines-vs-4248-monster), [25 | From `KDA²` 3.4x and Four Papers in a Week to the 17.37M-Line Proof Night](/en/stories/25-ligeng-kda2-and-token-maxing), and [26 | Two-Hour Course, `Manual Coding`, and Three Months of `hmz` Releases](/en/stories/26-zijian-manual-coding-and-hmz-sprint).
:::
