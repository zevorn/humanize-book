# Flow Science

After collapsing 118 glue files down to 7 and posting verified results across formal proofs, science Olympiads, CUDA kernels, and ML engineering, engineers kept asking the same question, both in daily community threads and at the November 13, 2026 MFCP talk I hosted:

"Are RLCR, Flame-Chase, `parallel_git_pr`, `fixed_interrupt`, and `recursive_lean_prover` just task-specific engineering tricks, or do transferable laws sit underneath that can be tested through controlled ablations?"

Controlled experiments give a clear answer: Flow is both an engineering craft and an empirical science (**Flow Science**) amenable to mathematical reduction and single-variable ablation.

## Is Flow Just Engineering Tricks, or a Science?

Foundation models scale capability through parameters and data; coding agents extend reach through shells, filesystems, and compilers; **Flow forms an independent third scaling axis**. Every Flow governs four decisions: who steps up next, what prompt they receive, what state survives across turns, and when execution halts. Holding base weights and CLI tools completely fixed, changing outer orchestration alone shifts results into a markedly higher regime.

In July 2026, the Humanfia team measured a clean three-tier ladder on a fixed GPT model comparing raw API calls (Model), the vendor's native CLI (Tool), and running that exact CLI inside a Humanize Flow (Flow):

| Benchmark Task | Model (Raw API) | Tool (Vendor CLI) | Flow (Humanize) |
| --- | --- | --- | --- |
| PutnamBench (50-problem subset) | 2 / 50 (4%) | 18 / 50 (36%) | 50 / 50 (100%) |
| Physics Cup (50 problems) | 22 / 50 (44%) | 33 / 50 (66%) | 40 / 50 (80%) |
| SuperChem (accuracy) | 47.0% | 56.8% | 62.4% |
| HLE subset (accuracy) | 29% | 42% | 63% |

Re-tested two months later in `KDA²` across `GPT-5.6-sol`, `Kimi-K3`, `GLM-5.3`, and `DeepSeek V4 Pro`, the exact ladder recurred (`Kimi-K3` climbed from 1 raw-API solve and 4 CLI solves to 47 under Flow on PutnamBench). Flow adds zero parameters; it prevents existing model capability from dissipating into context noise, circular retries, and premature exits.

Flow admits systematic study because **diverse engineering and research tasks reduce to a small set of foundational mathematical classes**:

| Problem Class | Mathematical Form & "Done" Criterion | Typical Engineering Scenarios | Validated Flows & Status |
| --- | --- | --- | --- |
| **Constraint Satisfaction** | Feasible solution meeting all constraints (`find x s.t. x ∈ C`); features complete, tests green, lint clean | Greenfield apps, build migrations, standard product modules | RLCR (`humanize1`), Ralph Loop, RLAR |
| **Optimization** | Unknown lower bound; drive cost down or score up (`min f(x)`); hardware execution proves feasibility | CUDA kernels, VLIW tuning, quantization recipe search | Flame-Chase, `Parallel FC · Git/PR Lite` |
| **Decision** | Explicit "yes / no" verdict backed by an independently checkable certificate | Formal theorem proving, vulnerability reachability, compliance audits | Validated in theorem proving via `HOA`, `recursive_lean_prover`, `Humanize-Prover`; general cross-domain Flows evolving |
| **Prediction** | Calibrated probability distribution or numerical estimate | Kaggle modeling, time-series forecasting, experimental estimation | Validated in ML competitions via `HMA`; general cross-domain Flows evolving |
| **Game-theoretic** | Equilibrium or dominant strategy resilient against adversaries | Red/blue security defense, multi-party protocols, bidding policies | Open exploration |
| **Counting** | Exact counts or exhaustive enumerations | Combinatorial counting, full-path coverage | Open exploration |

At the November 13 MFCP talk, Zijian Zhang summarized Flow Science as **"the art of agents' management"**: if a frontier agent is a strong individual contributor and the harness is their desk and toolkit, shipping large systems requires team roles, review gates, and handoff contracts.

Decomposing **Flame-Chase** into six orthogonal ablation dimensions allowed the team to isolate one variable at a time:

```mermaid
flowchart LR
    FC["Flame-Chase: 6 Ablation Dimensions"]
    FC --> D1["1. Models: Heterogeneous model pool"]
    FC --> D2["2. Order: Restructure vs refine first"]
    FC --> D3["3. Ratio: Big-edit vs micro-tune mix"]
    FC --> D4["4. Parallelism: Serial relay vs multi-branch"]
    FC --> D5["5. Collaboration: Workspace / Report / Git PR gate"]
    FC --> D6["6. Goal Tracking: Fixed / Progressive / Fixed Interrupt"]
```

## Finding 1: Different Problems Need Different Flows (No Free Lunch)

Across fixed-model cross-benchmark evaluations, **no single Flow dominates every problem structure**:

| Benchmark | Fixed-Model Ablation Results | Curve Shape & Mechanism Notes |
| --- | --- | --- |
| **MLE-bench** (75 Kaggle problems, 6h) | Flame-Chase led from hour 1 and tied Claude Opus 5 `/goal` at **52/75** at hour 6; under best-submission scoring, HMA hit **78.2%** medals (vs. Opus 5 solo 72.4%, GPT-5.6-sol solo 68.0%) | Context resets pair disk code accumulation with fresh search restarts |
| **HLE** | `/goal` rose fastest initially; Flame-Chase overtook around hour 1 for the highest final score; Ralph Loop and RLCR surged late | Distinct time-return slopes favor different Flows under short vs. long budgets |
| **ProgramBench** | **Flame-Chase 90.2** > **Claude Opus 5 `/goal` 87.8** > **RLAR 86.4** > **GPT-5.6 Sol `/goal` 79.8** | Heterogeneous relays consistently beat solo `/goal` and single-path review |
| **Anthropic Performance Takehome** (VLIW + SIMD) | Every single-model Flow plateaued at **1,045–1,080 cycles**; dual-model Flame-Chase broke **1,010** down to **1,000 cycles** | Heterogeneous handoffs escape single-model local minima on unfamiliar hardware |

Matching the Flow to mathematical reduction class, verifier cost, and feedback latency is the foundational reason `hmz` keeps runtime and workflows separate.

## Finding 2: Heterogeneous Diversity and Starting Order Set the Ceiling

Compared with a standard Ralph Loop resetting context on one model, Flame-Chase changes one line of scheduling: handing the shared workspace to a different model family and native harness each round:

| Workflow Configuration | Models & Harnesses | Best Final Cycles | Cumulative Output Tokens | Wall-Clock Time |
| --- | --- | --- | --- | --- |
| `Ralph · GPT-5.6 Sol` | Single model (Codex) | ~**1,040 to 1,060 cycles** | **3.4 to 4.1M** | **28 to 29 hours** |
| `Ralph · Claude Fable 5` | Single model (Claude Code) | ~**1,040 to 1,060 cycles** | **3.4 to 4.1M** | **28 to 29 hours** |
| **Flame-Chase** | **Claude Fable 5 ⇄ GPT-5.6 Sol** | ~**1,000 cycles** | ~**2.7M** | ~**24 hours** |

Dual-model alternation cut another 40 to 60 cycles, saved 20% to 30% in output tokens, and finished 4 to 5 hours faster. Across the full `original_performance_takehome` arc, from raw API `DeepSeek-V4-Pro` (**2,401**), single-tool `GPT-5.3-Codex` (**1,711**), Anthropic's 11.5h passing bar (**1,487**), and `/goal` (**1,311**), through Humanize 1.0 (**1,250**), 1.5 (**1,001**), 2.0 (**994**), and 2.5 (**979**), community runs drove the mark to **864 cycles** (**1.72×** faster than passing, holding **5 of 9** tied #1 slots on `vliw-challenge.fly.dev` as of November 7, 2026) while cutting tokens by nearly **75%** at matched cycle targets.

![VLIW performance benchmark progression](/figures/00-vliw-progression.svg)

*Figure 4-1: Progression on Anthropic's `original_performance_takehome`, from single-shot API calls through successive generations of Humanize Flows to the community's 864-cycle mark.*

The gain comes from **breaking single-model sampling autocorrelation**: even with wiped context, one model rereading the same file gravitates toward identical hotspots and blind spots. Pairing a bold structural rewriter (`Claude Fable 5`) with a disciplined cycle-level tuner (`GPT-5.6 Sol`) repeatedly opens new basins and refines them.

`HMA` (`arXiv:2610.13494`) confirmed both diversity and **order sensitivity** across 6 model pairs on 75 MLE-bench tasks (+**6.4 percentage points** over solo averages): `Opus 5 ⇄ GPT-5.6-sol` reached a **78.2%** medal rate (+**8.0 points** over solo mean 70.2%, **53.8%** gold, beating the human competitor median on 90.7% of tasks), whereas reversing the starting order to `GPT-5.6-sol ⇄ Opus 5` dropped medals to **73.3%**. Leading with broad architectural exploration before surgical refinement materially outperforms the reverse.

## Finding 3: Benchmark-Gated Collaboration Beats Naive Parallelism

Inside a fixed 12-hour window, three concurrency designs behaved very differently:

| Collaboration Mode (12-Hour Window) | Mechanism | Average Best Cycles | Output Token Usage |
| --- | --- | --- | --- |
| **Single-track Flame-Chase** | Two models alternating on one linear track | ~**1,012 cycles** | ~**1.5M** |
| **Report-based Parallel Flame-Chase** | Three parallel tracks sharing prose reports | ~**1,005 cycles** | ~**4.9M** (**3×+** single-track) |
| **`Parallel FC · Git/PR Lite`** | Three isolated clones; only verified faster runs merge via Git PR | ~**985 cycles** | Lower critical-path burn, best 12h result |

Prose report sharing tripled token burn (~4.9M vs. 1.5M) for a 7-cycle gain because unverified hypotheses propagated bad diagnoses across sibling lanes. Requiring strictly faster hardware measurements before merging a Git PR drove the 12-hour average down to **985 cycles**.

This mirrors Sihao Liu's June 2026 `humanize:opt` postmortem, where **deleting a local "mistake notebook" of failed optimization attempts immediately improved scores**: "Massive performance gains often sit right next to a failed attempt." Without an explicit `evidence score` and `decay rate`, negative prose notes act as hard constraints during compaction and wall off promising architectural basins.

::: info Community Story | The Mistake Notebook We Deleted by Hand
Trying to keep an optimization loop from repeating dead ends, Sihao Liu added a "mistake notebook" to `humanize:opt` to record failed attempts. Deleting it by hand immediately boosted performance, because the biggest speedups often live right next door to a temporarily slower rewrite. [Read the full story: 11 | The Deleted Mistake Notebook →](/en/stories/11-deleted-mistake-notebook)
:::

**Shared multi-agent memory must be gated by objective empirical verification**: discard failed clones cleanly and merge only compiler- and benchmark-proven code.

## Finding 4: Progressive Goals and `fixed_interrupt` Prevent Drift

Comparing a fixed ambitious target ("reach 1,000 cycles" every round) against rolling progressive milestones (1,500 → 1,300 → 1,200 → 1,100) on a single-model Ralph Loop showed clear gains:

| Goal-Setting Strategy (Ralph Loop) | Best Final Cycles | Cumulative Output Tokens | Estimated Total Cost | Wall-Clock Time |
| --- | --- | --- | --- | --- |
| Fixed ambitious goal (1,000 throughout) | ~**1,060 cycles** | ~**3.45M** | ~**$400** | **28.7 hours** |
| **Progressive Goal (rolling milestones)** | ~**1,000 cycles** | ~**2.30M** | ~**$325** | ~**24.0 hours** |

Rolling milestones saved ~60 cycles, ~33% of output tokens, $75, and nearly 5 hours by banking steady 100-cycle improvements that agents otherwise discard when chasing a distant target.

![Flow Science empirical ablations: heterogeneous diversity, Git/PR-gated parallelism, and progressive goals](/figures/04-flow-science-findings.svg)

*Figure 4-2: Three controlled ablations on the Anthropic performance benchmark comparing heterogeneous diversity, Git/PR-gated parallel collaboration, and progressive goals across final cycles, output tokens, and wall-clock time.*

For general systems engineering without a single scalar metric, Zijian Zhang paired this with **`fixed_interrupt`**: forcibly terminating the session on a fixed cadence (e.g., every 30 minutes), discarding stale conversational rationalizations, and launching a clean session in the same workspace anchored strictly to disk state and the original goal.

## Finding 5: Thinking Budget Decay in Long-Horizon Sessions

`HMA` (`arXiv:2610.13494`) and 24-hour runs pinpointed why marathon single sessions stall: **as sessions stretch out, per-reply thinking tokens shrink sharply and progress flatlines.**

Across six models (`GPT-5.6-sol`, `Claude Opus 5`, `DeepSeek V4 Flash`, `Kimi K3`, `GLM-5.3`, `DeepSeek V4.1 Flash`), mean output tokens per turn in 30-minute windows dropped **29.8% to 45.0%** from hours **0 to 2** to hours **3 to 5**. Single-session `/goal` retained only **60.7%** of initial output length, whereas periodic context-resetting **HMA** retained **86.4%**. In 24-hour traces, `GPT-5.6 Sol` kept output length relatively steady across Flows, whereas `Claude Fable 5` inside un-reset loops (`Always continue`, `Always prompt`, and single-session Actor-Reviewer alternating `ARAR`) collapsed to **~100 tokens** per turn within **5 to 10 hours**, flattening the cycle curve immediately, while **Flame-Chase** sustained productive exploration.

![Thinking budget decay over long-horizon sessions: 6 models at 3-5 hours vs HMA reset retention](/figures/04-thinking-budget-decay.svg)

*Figure 4-3: Empirical evidence of thinking-budget decay during long runs. Across six models, per-reply output shrinks by 29.8% to 45.0% in hours 3 to 5 compared to hours 0 to 2; single-session `/goal` retains 60.7% while context-resetting HMA retains 86.4%, and performance plateaus once single-session replies collapse to ~100 tokens.*

> **Terminate long sessions decisively, keep durable progress in the code workspace, and continue in a clean session.**

Once machine throughput scales under these five laws, the human engineer responsible for architecture and production sign-off becomes the next limiting bottleneck, which we address in [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop).

::: details Sources & Further Reading
- **Ablation & ladder sources**: Verified against Zijian Zhang's [*Flow Science: A New Dimension of Scaling Agents*](https://humanfia.ai/blog/2026-10-14-flow-science) (2026-10-14), the 2026-11-13 MFCP talk, `arXiv:2610.13494`, [*Model, Tool, Flow: 2, 18, 50 of 50*](https://humanfia.ai/blog/2026-07-08-model-tool-flow) (2026-07-08), and [*KDA²*](https://humanfia.ai/blog/2026-09-27-kda-for-kda) (2026-09-27).
- **Community counterexample & open scope**: The deleted mistake notebook postmortem comes from June 10, 2026 group logs; while theorem proving (`HOA`, `Humanize-Prover`) and ML competitions (`HMA`) have validated domain Flows, general cross-domain Flows for Decision, Prediction, Game-theoretic, and Counting classes remain active research areas.
- **Further reading**: Stories [11 | The Deleted Mistake Notebook](/en/stories/11-deleted-mistake-notebook) and [17 | 118 Files to 7 & 864 Cycles Night](/en/stories/17-from-118-to-7-and-864-cycles); [Appendix A | Papers & Repo Index](/en/appendix/a-resources) and [Appendix B | Sources & Errata](/en/appendix/b-errata-and-archive).
:::
