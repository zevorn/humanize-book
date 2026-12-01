# Flow Science

After collapsing 118 glue files down to 7 and landing real results across four domains (formal math proofs, science Olympiads, CUDA kernels, and machine learning engineering), engineers kept asking the same question, both in everyday community discussions and during the MFCP open-source practice talk I hosted on November 13, 2026:

"You have shown a long list of workflows: RLCR, Flame-Chase, `parallel_git_pr`, `fixed_interrupt`, `recursive_lean_prover`. Are these just a bag of one-off engineering tricks for specific tasks, or are there general laws underneath that transfer across tasks and can be tested through controlled ablations?"

The answer is clear: Flow is an engineering practice, and it is also a science (Flow Science) that can be formally modeled and evaluated through controlled ablation experiments.

## Is Flow Just Engineering Tricks, or a Science?

Looking at the broader technical trajectory, large language models scale capability through parameter count and training data, coding agents extend their reach through tools like shells, filesystems, and compilers, and the next dimension of scaling lies in Flow. At its core, a Flow only governs four things: who steps up next, what you ask them, what you let them remember, and when to stop. Even when the underlying model and tools stay completely fixed, changing the outer orchestration alone moves the final outcome into a vastly different regime.

In July 2026, the Humanfia team ran a clean three-tier ladder measurement: holding the exact same GPT model constant, they compared raw API calls (Model), the vendor's native CLI (Tool), and running that same CLI inside a Humanize Flow (Flow):

| Benchmark Task | Model (Raw API) | Tool (Vendor CLI) | Flow (Humanize) |
| --- | --- | --- | --- |
| PutnamBench (50-problem subset) | 2 / 50 (4%) | 18 / 50 (36%) | 50 / 50 (100%) |
| Physics Cup (50 problems) | 22 / 50 (44%) | 33 / 50 (66%) | 40 / 50 (80%) |
| SuperChem (accuracy) | 47.0% | 56.8% | 62.4% |
| HLE subset (accuracy) | 29% | 42% | 63% |

Two months later, in the `KDA²` experiment, the team re-ran the exact same ladder across four new models (`GPT-5.6-sol`, `Kimi-K3`, `GLM-5.3`, and `DeepSeek V4 Pro`), and the pattern repeated cleanly (on PutnamBench, for instance, `Kimi-K3` climbed from 1 solved via raw API and 4 via CLI to 47 under Flow). Fundamentally, Flow does not conjure new parameters out of thin air; what it actually solves is keeping the capability a model already has from leaking away over long-horizon runs into context noise, spinning in circles, and giving up too early.

More importantly, Flow can be studied systematically as a science because **a huge fraction of concrete coding tasks and engineering problems reduce to a small set of foundational mathematical models**. Whenever the underlying problem structure matches, the same Flow family transfers across domains, and we can isolate individual dimensions for controlled ablations.

| Problem Class | Mathematical Form & "Done" Criterion | Typical Engineering Scenarios | Matching Flow Family |
| --- | --- | --- | --- |
| **Constraint Satisfaction** | Find a feasible solution satisfying all constraints (`find x s.t. x ∈ C`); done when features are complete, tests pass, and lint is clean | Building apps from scratch, build-system migrations, routine business modules | RLCR (`humanize1`), Ralph Loop, RLAR |
| **Optimization** | Unknown performance lower bound; keep driving cost down or metrics up (`min f(x)`); compiling and running on real hardware guarantees feasibility | CUDA kernel optimization, VLIW kernel tuning, quantization recipe search | Flame-Chase, `Parallel FC · Git/PR Lite` |
| **Decision** | Output an explicit "yes / no" verdict backed by an independently verifiable certificate | Formal theorem proving, security vulnerability reachability, compliance audits | Open research direction |
| **Prediction** | Output calibrated probability or numeric estimates | Kaggle modeling, time-series forecasting, scientific experiment estimation | Open research direction |
| **Game-theoretic** | Construct an equilibrium or dominant strategy that holds up against adversaries | Red/blue team defense, multi-party protocol design, bidding and scheduling policies | Open research direction |
| **Counting** | Produce exact counts or exhaustive enumerations | Combinatorial counting, full-path coverage statistics | Open research direction |

During the November 13 MFCP talk, Zijian Zhang summed up Flow Science with a vivid phrase: **At its heart, Flow Science is the art of agents' management.** Think of every frontier agent as a highly capable individual contributor, and the harness as their desk and toolbox. In real-world engineering, a single person and a single desk cannot carry a large, complex system; you have to build a team, divide roles, and establish review and handoff rules. Flow studies the exact same problem: given the same budget of several million output tokens, tossing it into a single chat window to improvise produces a dramatically different result from routing it through a well-structured Flow.

Following this line of thought, the team decomposed their flagship optimization workflow, **Flame-Chase**, into six independently controllable ablation dimensions:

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

By locking five dimensions and varying only one at a time, the Humanfia team distilled five highly practical empirical laws from extensive controlled experiments.

## Finding 1: Different Problems Need Different Flows (No Free Lunch)

The first law showed up consistently across every cross-task experiment: **there is no universal Flow that wins on every problem.**

To strip out confounding differences in base model capability, the team fixed the underlying model pool and benchmarked single-session `/goal`, Ralph Loop, RLCR, RLAR, and Flame-Chase side by side across four very different benchmarks:

| Benchmark | Fixed-Model Ablation Results | Curve Shape & Mechanism Notes |
| --- | --- | --- |
| **MLE-bench** (75 Kaggle problems, 6h) | Flame-Chase took the lead from hour 1 and tied Claude Opus 5 `/goal` at **52/75** by hour 6; under best-submission evaluation, HMA reached a **78.2%** medal rate (vs. Opus 5 solo at 72.4% and GPT-5.6-sol solo at 68.0%) | Cross-session context resets balance code accumulation with search restarts |
| **HLE** | `/goal` started fastest early on, but Flame-Chase overtook it around hour 1 and achieved the highest final score; Ralph Loop and RLCR started slower and surged later | Different Flows have different time-to-return slopes; the optimal choice depends on short vs. long budgets |
| **ProgramBench** | **Flame-Chase 90.2** > **Claude Opus 5 `/goal` 87.8** > **RLAR 86.4** > **GPT-5.6 Sol `/goal` 79.8** | Heterogeneous alternation consistently outperforms single-model `/goal` and single-path review on general coding benchmarks |
| **Anthropic Performance Takehome** (VLIW + SIMD) | All single-model Flows stalled around **1,045 to 1,080 cycles**; only dual-model Flame-Chase broke below **1,010 cycles** and pushed down to **1,000 cycles** | On unfamiliar hardware architectures, single models get trapped in local minima; heterogeneous switching breaks through |

Look at those four sets of curves together and no two behave the same way. The engineering intuition is straightforward: building a typical business application is a constraint satisfaction problem, where subtle bugs cannot be caught by mechanical scoring alone, so you want an independent reviewer in RLCR or RLAR checking requirements and edge cases line by line. Writing a CUDA kernel or a VLIW kernel, by contrast, is an optimization problem with no known theoretical lower bound. A compiler plus a real-hardware benchmark tells you correctness and speed in seconds; spending tokens on a reviewer reading diffs line by line just burns budget. Putting that compute into heterogeneous exploration and benchmark-driven selection pays off far more.

Looking back, this is also why Humanize 2.0 deliberately separates the core runtime from specific Flows: when you take on a new project, first identify which mathematical problem class it reduces to, how expensive the verifier is, and how long the feedback loop takes, then pick or tailor the right Flow.

## Finding 2: Heterogeneous Diversity Drives Higher Scores

Strip Flame-Chase down to its core change and the diff is tiny: a standard Ralph Loop clears the session each round and sends the same model back in; Flame-Chase simply clears the session each round and hands the exact same code workspace to a different model and native harness.

That single change broke the single-model ceiling on Anthropic's `original_performance_takehome`:

| Workflow Configuration | Models & Harnesses | Best Final Cycles | Cumulative Output Tokens | Wall-Clock Time |
| --- | --- | --- | --- | --- |
| `Ralph · GPT-5.6 Sol` | Single model (Codex) | ~**1,040 to 1,060 cycles** | **3.4 to 4.1M** | **28 to 29 hours** |
| `Ralph · Claude Fable 5` | Single model (Claude Code) | ~**1,040 to 1,060 cycles** | **3.4 to 4.1M** | **28 to 29 hours** |
| **Flame-Chase** | **Claude Fable 5 ⇄ GPT-5.6 Sol** | ~**1,000 cycles** | ~**2.7M** | ~**24 hours** |

Whether you measure by cycle count, output tokens, dollar cost, or wall-clock time, dual-model alternation wins on every axis: 40 to 60 fewer cycles, 20% to 30% fewer output tokens, and four to five hours saved. Zoom out across the full progression of `original_performance_takehome`, from pure API `DeepSeek-V4-Pro` (**2,401**), single-tool `GPT-5.3-Codex` (**1,711**), Anthropic's 11.5-hour interview passing bar (**1,487**), and plain `/goal` (**1,311**), through Humanize 1.0 (**1,250**), 1.5 (**1,001**), 2.0 (**994**), and 2.5 (**979**), iterative community runs eventually drove the score all the way down to **864 cycles** (**1.72×** faster than the passing bar; as of November 7, 2026, holding **5** of the **9** tied first-place slots on `vliw-challenge.fly.dev`). At the same cycle count, structured Flows also cut token usage by nearly **75%**.

![VLIW performance benchmark progression](/figures/00-vliw-progression.svg)

*Figure 4-0: Progression on Anthropic's `original_performance_takehome`, from single-shot API calls through successive generations of Humanize Flows to the community's 864-cycle mark.*

A big part of this comes down to the distinct "exploration styles" of different model families:

- **`Claude Code + Claude Fable 5`** leans toward large-scale structural rewrites, willing to tear up the existing data layout and loop structure and rebuild them. Those bold rewrites occasionally cause a temporary regression for a round or two, yet that is precisely what lets it escape the current local minimum.
- **`Codex + GPT-5.6 Sol`** excels at disciplined local refinement, patiently squeezing out register scheduling and pipeline bubbles cycle by cycle. Left running solo over long horizons, however, it tends to stay inside the current local optimum making incremental tweaks.

A single model's sampling distribution and failure habits are heavily autocorrelated. Even if you wipe the context between rounds, the same model rereading the same codebase will immediately fixate on the same hotspots and instinctively skip the same regions, compounding its blind spots. Passing the baton between two models with different distributions changes the dynamic: Model A builds a fresh structure, Model B steps in to fine-tune it, and once Model B hits a plateau, Model A returns to restructure again. Higher exploration diversity directly raises the odds of escaping local optima.

The exact same law held in machine learning engineering. `HMA` (`arXiv:2610.13494`) tested 6 heterogeneous model pairs across all 75 MLE-bench problems and beat the average of their single-agent baselines by **6.4 percentage points**. The `Opus 5 ⇄ GPT-5.6-sol` pairing achieved a **78.2%** medal rate (**8.0 percentage points** above the 70.2% solo average) and a **53.8%** gold medal rate, outperforming the human median on 90.7% of tasks. Flipping the starting order to `GPT-5.6-sol ⇄ Opus 5` dropped the medal rate to **73.3%**. That controlled comparison confirms that model order matters too: leading with a model strong at laying out the overall architecture, then handing off to a model strong at rigorous refinement, yields noticeably higher returns than the reverse.

## Finding 3: Benchmark-Gated Collaboration Beats Naive Parallelism

Once people see how well single-track heterogeneous relays work, their immediate instinct is to throw more machines at it and crank up concurrency, assuming more parallel tracks will scale speed linearly. The Humanfia team ran a three-way comparison inside a fixed 12-hour window, and the numbers clearly show that naive parallelism does not buy linear speedup:

| Collaboration Mode (12-Hour Window) | Mechanism | Average Best Cycles | Output Token Usage |
| --- | --- | --- | --- |
| **Single-track Flame-Chase** | Two models alternating on one linear track | ~**1,012 cycles** | ~**1.5M** |
| **Report-based Parallel Flame-Chase** | Three parallel tracks exchanging text reports, merged by a main track | ~**1,005 cycles** | ~**4.9M** (**3×+** single-track) |
| **`Parallel FC · Git/PR Lite`** | Three tracks exploring in isolated clones; only verified metric improvements open a Git PR into main, and later agents read merged PRs | ~**985 cycles** | Lower critical-path cost, best result in 12 hours |

As the table shows, report-based parallelism more than tripled token consumption (~4.9M vs. 1.5M) while barely nudging average best cycles from 1,012 to 1,005. The reason is straightforward: the branches were passing around unverified prose notes. As soon as one branch wrote down a plausible-sounding but wrong diagnosis, the other two branches read it and drifted off course together. Tripling concurrency just amplified noise propagation.

By contrast, `Parallel FC · Git/PR Lite` added one mechanical gate: **all three tracks explore in isolated clones, prose summaries never enter the main branch, and a track is only allowed to merge via Git PR when real hardware benchmarking proves a lower cycle count, making verified wins readable and reusable by subsequent agents.** With that single empirical gate in place, average best performance within 12 hours dropped to **985 cycles**.

This finding lines up nicely with a memorable community postmortem from June 2026. Sihao Liu had built a local "mistake notebook" inside the `humanize:opt` optimization loop, hoping that logging performance regressions would steer later agents away from dead ends. Instead, the opposite happened: **the moment he deleted the mistake notebook by hand, optimization scores jumped noticeably.**

Sihao summed it up well in the group chat afterward: "Because massive performance gains often sit right next to a failed attempt." In the rugged search space of low-level performance optimization, a promising architectural rewrite can temporarily run slower on its first try simply because one register allocation or tiling parameter was left untuned. Write that attempt into an external mistake notebook, and highly instruction-following models treat the note as a hard constraint, walling off an entire high-upside region of the search space. Another systems engineer in the chat added that explicit external memory carries outsized weight during context compaction: textual "avoid this" notes lacking an `evidence score` and a `decay rate` can easily choke off exploration.

::: info Community Story | The Mistake Notebook We Deleted by Hand
Trying to keep an optimization loop from repeating dead ends, Sihao Liu added a "mistake notebook" to `humanize:opt` to record failed attempts. Deleting it by hand immediately boosted performance, because the biggest speedups often live right next door to a temporarily slower rewrite. [Read the full story: 11 | The Mistake Notebook We Deleted by Hand →](/en/stories/11-deleted-mistake-notebook)
:::

Put the deleted mistake notebook and `Parallel FC · Git/PR Lite` side by side and the takeaway is unmistakable: **shared memory must be gated by objective measurements.** Failed explorations stay in isolated clones and get discarded when done; only code verified by compilers and benchmarks (merged Git PRs) deserves to enter shared memory. That is how parallel compute actually compounds.

## Finding 4: Progressive Goals and `fixed_interrupt` Prevent Drift

Inside a multi-round loop with context resets, how you phrase the target to the agent also directly shapes the outcome. The team tested two goal-setting strategies on a single-model Ralph Loop:

- **Fixed ambitious goal**: Every single round asks the agent to "optimize down to 1,000 cycles."
- **Progressive Goal**: Ratchet the target down in steps based on the current best score, e.g., push from 1,500 down to 1,300 first, then from 1,300 to 1,200, then from 1,200 to 1,100.

Here is the head-to-head comparison:

| Goal-Setting Strategy (Ralph Loop) | Best Final Cycles | Cumulative Output Tokens | Estimated Total Cost | Wall-Clock Time |
| --- | --- | --- | --- | --- |
| Fixed ambitious goal (1,000 throughout) | ~**1,060 cycles** | ~**3.45M** | ~**$400** | **28.7 hours** |
| **Progressive Goal (rolling milestones)** | ~**1,000 cycles** | ~**2.30M** | ~**$325** | ~**24.0 hours** |

Progressive goals shaved off another ~60 cycles while cutting roughly a third of the output tokens, saving $75, and finishing nearly 5 hours faster. This comes down to how models make decisions: when a distant final target looms overhead, an agent that finds a solid, directionally right change worth 100 cycles often decides "this is still nowhere near 1,000," discards it, and gambles on a risky rewrite that falls apart. Numerical optimization relies on steady gradient steps; progressive goals lock in every verified gain so it becomes the new baseline for the next round.

![Flow Science empirical ablations: heterogeneous diversity, Git/PR-gated parallelism, and progressive goals](/figures/04-flow-science-findings.svg)

*Figure 4-1: Three controlled ablations on the Anthropic performance benchmark comparing heterogeneous diversity, Git/PR-gated parallel collaboration, and progressive goals across final cycles, output tokens, and wall-clock time.*

During the November 13 MFCP Q&A, Kai Liu immediately raised a question close to everyday software engineering: kernel optimization naturally has a monotonic ruler like cycle count, making steps like 1,300 → 1,200 → 1,100 obvious; what about regular software and systems development with no single scalar metric, when the model starts drifting off course halfway through?

Zijian Zhang answered on two levels. First, there is the model's own temperament: some models simply drift more readily over long horizons, and outer orchestration can only pull them back so far. Second, at the Flow level, beyond progressive milestones, a surprisingly effective technique is **`fixed_interrupt`**. The idea is simple: forcibly interrupt the session every, say, 30 minutes, throw away the accumulating chat transcript, and launch a fresh session in the same code workspace carrying only the clean, original goal.

In real engineering projects, real progress lives on disk in source code, tests, and Git commits; what piles up in a long chat transcript is mostly stale assumptions and the model talking itself into tangents. Interrupting on a fixed cadence and resetting the session snaps the next agent back to a clear-headed view of the actual codebase and the original objective, pulling drifting work back onto the main track. For ultra-large systems, this combines further with goal decomposition (AND) and multi-branch speculation (OR), which we cover in [Chapter 6 | Humanize NEXT](/en/chapters/06-humanize-next).

## Finding 5: Thinking Budget Decay in Long-Horizon Sessions

The fifth finding comes from the `HMA` paper (*Humanize MLE Agents: Multi-Agent Session Alternation Beyond Single-Agent Limits*, `arXiv:2610.13494`) and 24-hour continuous runs, putting a finger directly on the fundamental flaw of running a single `/goal` session overnight: **as a session drags on, the model's thinking budget shrinks noticeably, and performance flattens right along with it.**

The Humanfia team measured average output tokens per response over a 30-minute sliding window across six mainstream models: `GPT-5.6-sol`, `Claude Opus 5`, `DeepSeek V4 Flash`, `Kimi K3`, `GLM-5.3`, and `DeepSeek V4.1 Flash`. Comparing the early phase (**0 to 2 hours**) against the mid-to-late phase (**3 to 5 hours**), every single model showed a sharp drop in output tokens per reply, ranging from **29.8% to 45.0%**.

Comparing session-management strategies made the gap even starker:
- Native `/goal`, keeping one marathon session alive, retained only **60.7%** of its initial per-reply output tokens in the 3 to 5 hour window.
- **HMA**, which periodically terminates old sessions while keeping workspace artifacts and handing off to fresh sessions, retained **86.4%**.

Stacking the "output tokens per reply" curve directly above the "best cycle count" curve in 24-hour runs revealed clear differences across model families as well. `GPT-5.6 Sol` held relatively steady output length across Flows; `Claude Fable 5` started out generating long responses, yet inside long un-reset Flows (`Always continue`, `Always prompt`, `ARAR`), its replies collapsed to **~100 tokens** within just **5 to 10 hours**. And right at the moment replies dropped to ~100 tokens, the best-cycle curve underneath **essentially went flat**; letting it run for another ten-plus hours barely squeezed out any further improvement. Moving it into **Flame-Chase**, where periodic session resets and heterogeneous handoffs inject fresh context and variance, visibly slowed down thinking-budget decay.

![Thinking budget decay over long-horizon sessions: 6 models at 3-5 hours vs HMA reset retention](/figures/04-thinking-budget-decay.svg)

*Figure 4-2: Empirical evidence of thinking-budget decay during long runs. Across six models, per-reply output shrinks by 29.8% to 45.0% in hours 3 to 5 compared to hours 0 to 2; single-session `/goal` retains 60.7% while context-resetting HMA retains 86.4%, and performance plateaus once single-session replies collapse to ~100 tokens.*

These numbers establish a sharp rule of thumb for day-to-day engineering:

> **Kill long sessions decisively, keep all real progress in the code workspace, and continue in a clean new session.**

In daily work, many engineers hesitate to close a session they have been nursing for hours, afraid of losing precious context. The empirical data points the exact opposite way: on multi-hour tasks, chat history is a consumable that turns muddier every turn, whereas source files, tests, benchmark scripts, and Git history on disk are the reliable state carrier. Making sessions lightweight and disposable is both the most solid empirical conclusion of Flow Science and the first design principle behind Humanize NEXT's infrastructure.

Yet once these five laws crank up machine-side throughput, the human engineer sitting outside the screen, responsible for architectural judgment and production delivery, becomes the very first bottleneck in the system. Next, we look at how the team systematically brought humans back into the control loop.

::: details Sources & Further Reading
**Data Standards & Source Verification**
- The six-class mathematical reduction table, four-benchmark fixed-model ablations, and five empirical findings are verified against Zijian Zhang's October 14, 2026 post [*Flow Science: A New Dimension of Scaling Agents*](https://humanfia.ai/blog/2026-10-14-flow-science) (Humanfia-reported, 2026-10-05 baseline), the November 13, 2026 MFCP open-source practice talk, and the paper *Humanize MLE Agents: Multi-Agent Session Alternation Beyond Single-Agent Limits* (`arXiv:2610.13494`).
- The `Model → Tool → Flow` three-tier ladder numbers are verified against the July 8, 2026 post [*Model, Tool, Flow: 2, 18, 50 of 50*](https://humanfia.ai/blog/2026-07-08-model-tool-flow) and the September 27, 2026 [*KDA²*](https://humanfia.ai/blog/2026-09-27-kda-for-kda) re-evaluation; both are Humanfia self-reported benchmarks illustrating relative structural gains with fixed models.
- The community "deleted mistake notebook" counterexample comes from firsthand Humanize group chat logs on June 10, 2026 (Sihao Liu's `humanize:opt` postmortem and community discussion on `evidence score` and `decay rate`, with ordinary members anonymized by role).
- General-purpose standard Flows for Decision, Prediction, Game-theoretic, and Counting problems remain open research directions.

**Further Reading on This Site**
- Runtime foundation: [Chapter 3 | Humanize 2.0 Runtime](/en/chapters/03-humanize-2-runtime)
- Bringing humans back in: [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop)
- Scaling infrastructure: [Chapter 6 | Humanize NEXT](/en/chapters/06-humanize-next)
- Related community stories: [11 | The Mistake Notebook We Deleted by Hand](/en/stories/11-deleted-mistake-notebook) · [17 | From 118 to 7 Files and the 864-Cycle Night](/en/stories/17-from-118-to-7-and-864-cycles)
- Full reference indices: [Appendix A | Papers, Repositories & Practical Resources](/en/appendix/a-resources) · [Appendix B | Archival Verification & Errata](/en/appendix/b-errata-and-archive)
:::
