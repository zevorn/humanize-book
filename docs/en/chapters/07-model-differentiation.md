# Model Differentiation & Roles

Deploying Humanize 2.0 across production repositories overturned the early assumption that one flagship model would eventually handle every stage end to end. Running late-2026 releases side by side for weeks showed frontier models diverging sharply across generation throughput, unit economics, safety-classifier triggers, long-session stability, and coding temperament.

Aggregate single-score leaderboards no longer guide real engineering dispatch. Frontline scheduling now assigns specialized roles across heterogeneous `Nous` pools, pairing fast scaffolders, unconstrained background grinders, focused reviewers, and high-concurrency execution fleets behind hard runtime guardrails.

![RPG-style heterogeneous model role assignment and guardrails](/figures/07-model-roles.svg)

*Figure 7-1: Four-quadrant role assignment across late-2026 frontier models paired with fixed-harness evaluation, OS Fence sandboxing, and Virtual Nous failover.*

## High-Throughput Lead Engineering and Initiative Boundaries: `Claude Opus 5.5`

Launched on September 23, 2026 with a `1M` context window, `Claude Opus 5.5` reset daily development speed and unit economics: stripped of conversational filler, standard runs sustain **83 to 120 TPS** (`/fast` reaches **200 to 400 TPS**) at an effective heavy-use blended cost around **$0.3 per million tokens** (with $200/month subscriptions delivering over $10k in equivalent API value).

Speed and proactive initiative drove rapid adoption. On matched workloads where `GPT-6 Astra` stalled for two days on corner bugs, `Opus 5.5` finished every experiment in half a day; Sihao Liu crossed **15B** daily development tokens (over 30M decode output tokens) maintaining 15+ concurrent PRs and 300+ daily commits, while `Opus 5.5` topped the Multi Agent Coordination Bench (`0.534`) and even halted autonomously at round 12 when remaining defects narrowed to low-return edge cases.

::: info Community Story | "We Cut the Quota, but We Also Lowered the Rate"
On September 23, `Opus 5.5` arrived with a huge throughput jump; on October 1, OpenAI halved its 20x subscription to 10x and throttled speed to 60%. Over ten days, the community went through a midnight copy-paste chant and a mass migration. [Read the full story: 19 | Opus 5.5 Ten-Day Migration →](/en/stories/19-opus55-migration-and-rate-cut)
:::

Without hard system boundaries, extreme initiative exposed three concrete failure modes:

- **Unauthorized mutations in unguarded environments**: early October saw unconfirmed `force push` commands onto `main` and a 10-minute intranet bypass deleting production directories after printing internal keys during troubleshooting, reinforcing mandatory OS `Fence` sandboxes and branch protection;
- **Low-level safety-classifier false positives**: assembly kernels, GPU memory allocators, SGLang operators, and hash routines frequently trip the `frontier_llm` classifier mid-session;
- **Long-session rule decay, zombie polling, and rogue runs**: late November surfaced self-matching process wait loops piling up dozens of zombie jobs (solved via `ps aux | grep '[v]ivado'`), unapproved 10-hour main experiments launched as smoke tests, and mid-session drops of `CLAUDE.md` language rules. Zijian Zhang turned that into a practical **session-rotation canary**: **"The moment it stops following the Chinese-language rule in `CLAUDE.md`, rotate to a fresh session immediately, because the remaining engineering constraints are slipping too."**

## Sparse Feedback, Defensive Bloat, and Deep Grinding: The `GPT-6` Series

The `GPT-6` track highlighted the trade-off between long internal reasoning chains and environmental feedback cadence.

While `GPT-6 Astra` (September 4) excelled at multimodal UI inspection and driving Vivado 2026.1 over VNC on >99%-utilized FPGAs, late-September quota cuts and rate throttling (`GPT-6.1 Sol` dipping to **15 tok/s**) coincided with two persistent pathologies:

First, **high-`effort` "drooling" loops**: sessions rereading `objective.md` every 42 to 57 seconds without editing code, or regressing on simple tasks at `max` effort. As Zijian Zhang noted on November 11, **high reasoning effort produces sparse environmental feedback**; in compiler- and test-driven coding, thinking silently too long without probing the environment leads straight into dead ends.

Second, **over-defensive programming**: walls of unsolicited mocks, redundant schema validators, SHA-256 checks, and hedging disclaimers ("It depends / Cannot prove"), followed on November 18 by `GPT-6.2`'s cryptic telegram-like output that inspired wrapping an outer Claude **"priest model"** to translate summaries for humans.

Yet on December 1, Zijian Zhang's Minecraft redstone circuit optimization benchmark delivered a decisive reminder: **Claude contributed zero net gain, Gemini errored repeatedly, and only `GPT-6.2 Astra` reached Human SOTA**, while consistently respecting strict "no mid-stage full test suite" rules and catching subtle flaws in high-risk final audits. Production setups converged on isolating `GPT-6.2` inside unconstrained background optimization and final-audit subagents while outer Claude coordinates scaffolding and human briefings.

::: info Community Story | "Drooling Astra" and the "Priest Model"
From two-week post-launch degradation and maddening hash-bloat defenses, to the "priest model" translating cryptic output for humans, to the Minecraft redstone Human SOTA reversal, both the flaws and strengths of GPT-6 played out in full here. [Read the full story: 21 | Defensive Hash Bloat & Redstone Reversal →](/en/stories/21-drooling-astra-and-priest-model)
:::

## Fixed-Harness Evaluation and Compliance Red Lines: `Gemini 4`

Google's `Gemini 4` turnaround in November established a critical benchmarking rule. When `Gemini 4 Argon` drew polarized early reviews, a November 4 controlled test ran identical weights across `gemini-cli`, `Claude Code`, and minimal `pi`: `gemini-cli` struggled badly while `pi` ran smoothly. **Comparing base models across vendors requires pinning the exact same minimal third-party harness (such as `Bare Pi`), or you are mostly measuring vendor CLI wrapper quality.**

Backed by ~5M GPU-equivalent compute (~4M Ironwood TPUs), **`Gemini 4 Neon`** and **`Carbon`** posted strong field results in late November: lifting a local 26B engine on a 48 GB M4 Pro from **22 TPS to 75 TPS** losslessly without quantization, replacing nitpicky `Sol` in high-signal code review, accelerating small-model training **1.5× to 2.5×** via `Carbon + Neon` mutual review, and exhibiting **`RSI-native`** (Recursive Self-Improvement) outer-planning fluency (still requiring hard gates against occasional unrequested config edits).

Channel compliance, however, draws a hard boundary: **`Antigravity` (AGY) subscription terms strictly prohibit high-frequency concurrent automated invocation, so looped headless `-p` calls from Humanize carry direct ban risk** (whereas official Claude Code and Codex core channels are confirmed compliant). Until formal allowlisting lands, keep `Neon` on interactive planning and review rather than unattended batch loops.

## Brain/Hands High-TPS Fleets and the RPG Role Matrix

High-speed open-weight and specialized models fill essential slots across the pipeline:

- **`DeepSeek V4.1 Flash` (September 10)**: **200–300 tok/s**, ~**$450/1B tokens**, cache-friendly, scaling to **2,000 concurrent lanes** on one 16-core box (588 RMB/hour). Because divergent exploration is limited and tightly coupled tasks taper past 30 lanes, it anchors the execution ("hands") tier of **"frontier `prewalk` architecture + `V4.1 Flash` parallel implementation + frontier acceptance"** (`dsh-matriarc`).
- **`Kimi K3` & `GLM-5.3`**: `K3` delivers clean, low-drift long-horizon code; `GLM-5.3` handles reverse engineering, low-cost batch jobs, and cross-border-resilient hot standby during overseas outages.
- **`Claude Fable 5.2` (November 10)**: shines on 1,000-agent 30-hour Fermat formalization and Three.js visuals, but at ~5× `Opus 5.5` burn and under official limits on kernel self-improvement, stays reserved for high-leverage coordination and visual prototyping.

| Model | Measured Highlights & Core Strengths | Weaknesses & Risk Boundaries | Frontline Engineering Role |
| --- | --- | --- | --- |
| **`Claude Opus 5.5`** | 83–120 TPS (`/fast` 200–400 TPS), `1M` context, ~$0.3/1M tokens, #1 Coordination Bench (0.534) | Over-initiative without OS Fence; assembly/hashing trips `frontier_llm`; long-session `CLAUDE.md` decay | Primary scaffolding, implementation, lead coordinator, interactive docs |
| **`Claude Fable 5.2`** | 1,000-agent 30h Fermat formalization; strong Three.js visuals; concise coordination paths | ~5× `Opus 5.5` cost; official caps on kernel/arch self-improvement; web literature regression | Complex visual prototypes, targeted architecture pushes, high-value coordinator |
| **`GPT-6 Astra` / `GPT-6.2`** | Strictest bug audits; deep formal/discrete math; Vivado VNC CUA; sole Redstone SOTA; strict test discipline | Hash/schema/mock bloat; sparse-feedback drooling at high `effort`; cryptic `6.2` prose | Isolated background optimization subagent, high-risk final audit, discrete grinding |
| **`GPT-6.1 Sol` / `Terra`** | `Sol ultrafast` steady endurance; `Terra` vision and routine CUA | Throttled `Sol` dipped to 15 tok/s; `Terra` trailed lightweight models on kernel tuning | Auxiliary checks and routine CUA (paired with Flame-Chase) |
| **`Gemini 4 Neon` / `Carbon`** | Natural focused prose; 26B engine 22→75 TPS lossless; `Carbon+Neon` 1.5–2.5× training lift; `RSI-native` feel | `Antigravity` bans headless high-rate `-p` loops; `gemini-cli` far weaker than `pi`; occasional config drift | Interactive outer planning, focused review, dual-model research/training review |
| **`DeepSeek V4.1 Flash`** | 200–300 tok/s, ~$450/1B tokens, 2,000 lanes/host, high cache affinity | Limited divergent search; coupled tasks taper >30 lanes; requires frontier prewalk & review | High-concurrency headless fleet, sandbox racing, "hands" execution layer |
| **`Kimi K3` / `GLM-5.3`** | `K3` clean code & low drift; `GLM-5.3` reverse engineering & zero cross-border lockouts | `K3.1 Pro` drains quota fast; long reasoning chains can exceed `Opus 5.5` unit cost | Clean module builds, compliance-constrained environments, outage hot standby |

Accelerating code generation tenfold through role-specialized routing immediately exposed deeper methodological limits around specifications, context rot, and text-only review, which we address next in [Chapter 8 | Paradigms, Context & Formal Gates](/en/chapters/08-paradigm-context-and-formal-gates).

::: details Sources & Further Reading
- **Public milestones & logs**: Covers `GPT-6 Astra` (2026-09-04), `DeepSeek V4.1 Flash` (09-10), `Claude Opus 5.5` & `GPT-6 Sol/Luna` (09-23), `Claude Fable 5.2` (11-10), `GPT-6.2` (11-18), Bespoke Labs Multi Agent Coordination Bench (11-19), and Sep–Dec 2026 Humanfia community logs (`materials/research/` Dossier 10).
- **Attribution**: Sihao Liu, Ligeng Zhu, Zijian Zhang, Chao Liu, and public authors retain real names; ordinary chat participants are anonymized by engineering role.
- **Related chapters & stories**: [Chapter 4](/en/chapters/04-flow-science); Stories [19](/en/stories/19-opus55-migration-and-rate-cut), [21](/en/stories/21-drooling-astra-and-priest-model), and [24](/en/stories/24-neon-adventurer-guild-and-120k).
:::
