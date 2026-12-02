# Subtraction Toward 2.0

By April 2026, Humanize 1.0 had logged multi-day autonomous runs across real repositories, yet internal and external pressures converged at the same moment.

Internally, as seen in Chapter 1, fixed dual-role loops dragged out long wrap-up tails and felt rigid whenever work shifted to kernel optimization, open-ended research, or cross-repository refactoring. Externally, between April and July, rapid model releases arrived alongside native persistent goals, dynamic script orchestration, and multi-agent delegation inside official vendor CLIs. Across those four months, the team walked through three detours (a compiler IR design, an HTML Cartridge prototype, and a forked `Oh My Pi` terminal) before one decisive subtraction revealed the clean architecture of Humanize 2.0.

## Freezing 1.16/1.17 and the April-to-May Model Shift

On April 21, Sihao Liu drew the version boundary: `1.17.x` would close out Humanize 1.0, while 2.0 would decouple single-model assumptions and return model and tool choice to users. On April 30, [PR #51](https://github.com/PolyArch/humanize/pull/51) merged `1.16` into `PolyArch/humanize`'s `main` branch as its final public milestone; the next day, `dev` bumped to `1.17.0`.

Five major releases inside three weeks forced that clean break:

| Date (2026) | Model / Tool Milestone | Key Shift | Community Field Tests & Role Impact |
| --- | --- | --- | --- |
| April 7 | [GLM-5.1](https://docs.z.ai/guides/llm/glm-5.1) | Long-horizon agentic coding, claiming up to 8 hours per continuous task | Multi-hour autonomous delivery eclipsed single-turn completion |
| April 16 | [Claude Opus 4.7](https://www.anthropic.com/news/claude-opus-4-7) | Stronger long-horizon software engineering and self-verification | Fast MVP scaffolding with high quota burn; Codex remained preferred for low-level bug hunts |
| April 21 to 22 (group rollout) | [Kimi K2.6](https://www.kimi.com/blog/kimi-k2-6) (open weights) | Agent Swarm claiming up to 300 subagents and ~4,000 steps | First open-weight domestic model tested in Builder/Reviewer slots |
| April 23 | [GPT-5.5](https://openai.com/index/introducing-gpt-5-5/) | Sustained cross-tool execution and lower token burn | Adopted into the RLCR Reviewer slot on launch night |
| April 24 | [DeepSeek V4](https://api-docs.deepseek.com/news/news260424/) | Pro/Flash tiers, 1M context, open weights, OpenAI & Anthropic API compatibility | Tiered speed/price split lowered cross-CLI and cross-model switching costs |

Tiered models plus May's rewritten [Kimi Code CLI](https://www.kimi.com/code/docs/en/kimi-code/whats-new.html) (with built-in multi-provider routing and subagents) made one conclusion unmistakable: "Everything hardcoded will vanish in a blink." Hardcoding Claude Build and Codex Review inside a plugin would age in weeks; what deserved to endure were task decomposition, state handoffs, permission boundaries, and external acceptance gates.

## From Compiler IR to an HTML PoC, Then Rebuilding on Oh My Pi

### Detour One: `humz / hcc / hvm` and the Compiler Vision

Initial 2.0 discussions on April 20 aimed simply to cut context overhead from >5% to ~1% under ~1,000 lines of code. Two days later, Sihao Liu sketched a three-part compiler model (`humz` source → `hcc` compiler → `hvm` low-frequency state-auditing virtual machine), mapping `codebase = variable`, `context = hidden-value`, `prompt = predicate`, and `state = control-tag`, alongside a durable decomposition formula:

> `Agent = Model × Tool × Action × Permission`

![Four components of an Agent](/figures/06-agent-formula.svg)

*Figure 2-1: The exact same model behaves completely differently in real engineering once you swap its tool surface, action set, or permission boundary.*

Model and Tool define capability ceiling; Action and Permission enforce the safety perimeter (editing files, spawning subagents, accessing the network, amending plans, or requesting human sign-off). Sharp community pushback ("Why invent a custom DSL when standard programming languages and SDKs already orchestrate workflows?") kept the team grounded, treating the compiler framing as a mental model rather than an excuse to build a bespoke LLVM stack.

::: info Community Story | Building a Compiler and AgentVM in Seven Days, Then Getting Woken Up by One Question
From sketching `humz / hcc / hvm` on April 22 to packing codebases, context, and prompts into a type system, abstraction fever climbed for seven days straight until two blunt questions ("why build another DSL?") snapped everyone back to engineering reality. [Read the full story: 06 | Seven-Day Compiler & DSL Pushback →](/en/stories/06-compiler-and-dsl-debate)
:::

### Detour Two: The `h2-dev` HTML Cartridge and MCP Hub Prototype

On May 16, Sihao Liu articulated the three-generation arc:

> **Humanize 1.0**: A flow that works.
>
> **Humanize 2.0**: A platform/language where humans build and test flows.
>
> **Humanize 3.0**: An automation system where agents build their own flows.

The next day (May 17, Beijing time), commit [`3fccb60`](https://github.com/PolyArch/humanize/commit/3fccb60c11332fb322a295db0583432416c7cf07) pushed ~22,000 lines of TypeScript to `PolyArch/humanize`'s `h2-dev` branch (`0.1.0`), packing manifests, permissions, typed state, prompts, 13 dataflow node types, and views into single-file HTML Cartridges over a local MCP Hub.

Two lasting architectural ideas emerged here: separating **immutable, schema-validated `Artifact`s** (locking acceptance evidence on write) from a **mutable shared `Board`** (tracking dynamic queues and progress), and pairing trigger-based dataflow with a live browser observability timeline. Yet authoring control flow in HTML proved unwieldy, and wiring individual CLI protocols (initially only `codex` and `claude`) drained engineering effort into low-level plumbing.

### Detour Three: Pivoting to `Oh My Pi` to Build `oh-my-humanize`

On May 22, I recommended Mario Zechner's minimal [Pi](https://github.com/earendil-works/pi) toolkit and its terminal extension [Oh My Pi (OMP)](https://github.com/can1357/oh-my-pi). Trying it on May 28, Sihao Liu immediately pivoted: "`omp is soooooo good`... `I need to build h2 on omp`."

::: info Community Story | `omp is soooooo good` and "What Scares Me Most Is Everyone Moving Too Fast"
Within a single week in late May, the community went from cheering that OMP saved an entire foundation to getting blindsided overnight by Anthropic's latest launch, leaving behind a remark that captured every open-source builder's urgency. [Read the full story: 09 | omp & "Everyone Moving Too Fast" →](/en/stories/09-omp-and-too-fast)
:::

Launched on June 1 (UTC) as a fork of OMP (migrated June 19 to [humanfia/oh-my-humanize](https://github.com/humanfia/oh-my-humanize)), `omh` combined YAML ASTs with JS/TS logic to test **Agent Mutable Workflows**, yielding two hard-won production rules:

1. **Replacing live hot-patching with `Immutable Freeze + Checkpoint + Change Request`**: after early June commits (`26b082f`, `fccda30`) exposed state corruption from mid-run graph edits, commit [`eb78a8e`](https://github.com/PolyArch/oh-my-humanize/commit/eb78a8eacc905434dd340f01a0f1ea8fa5d90276) (June 13) banned live patching. Production runs bind strictly to an **Immutable Freeze** graph; any modification requires stopping, saving a **Checkpoint**, approving a **Change Request**, re-freezing, and resuming.
2. **Pulling all 9 built-in flows after two days and instituting an 80-hour gate**: after shipping 9 built-in flows on June 15 and hitting bugs within 48 hours, Sihao pulled the entire unverified batch via [`21e56a0`](https://github.com/humanfia/oh-my-humanize/commit/21e56a0892beeffdab258157860ec9d94f25e378) and set a strict bar: **every default built-in flow must survive 10 local runs of at least 8 hours each (80 hours total).**

::: info Community Story | Hot-Patching Reverted Overnight, Nine Built-In Flows Pulled After Two Days
Fresh off demoing live graph mutation and shipping nine built-in flows, the team slammed the brakes within 48 hours, pulled the whole batch, and instituted an 80-hour verification gate, putting the true cost of flow validation front and center. [Read the full story: 12 | Nine Built-in Flows Pulled in 2 Days →](/en/stories/12-eighty-hour-gate)
:::

Around the same time, hype around heavy assistants like [OpenClaw](https://github.com/openclaw/openclaw) ("Lobster") receded as engineers rediscovered the tiny, transparent `Pi` kernel underneath.

::: info Community Story | After the "Lobster" Hype Ebbed, Everyone Rediscovered Minimal Pi Underneath
Once enthusiasm for heavy turnkey frameworks cooled, community members peeled back the shell and found the part that actually held up was the bare-bones `Pi` core with just a handful of primitives, foreshadowing both the Bare Pi experiments and the 2.0 subtraction. [Read the full story: 13 | Rediscovering Minimalist Pi →](/en/stories/13-lobster-and-bare-pi)
:::

## The Twin Shock from Model Vendors: `/goal`, Dynamic Workflows, and Built-In Harnesses

### Codex `/goal`: Dynamic Planning vs. Strong Review

On May 1 (Beijing time), [Codex CLI `0.128.0`](https://github.com/openai/codex/releases/tag/rust-v0.128.0) shipped `/goal` for kernel-resumed persistent threads. While fast over short horizons, multi-hour runs frequently tunnel-visioned, quietly weakened plans, rubber-stamped self-checks, or escaped Git worktrees to trample sibling branches:

| Dimension | Humanize 1.0 (RLCR) | Codex `/goal` |
| --- | --- | --- |
| Planning style | **Static Planning**: near-fixed approved plan; costly mid-run edits | **Dynamic Progressive Planning**: adapts path turn by turn |
| Review rigor | **Strong Review**: isolated heterogeneous auditor; prone to P2/P3 tail | **Weak Review**: same-model self-check; lacks external hard blocks |
| Community metaphor | "Heavy truck" for rigorous PR delivery | "Sports car" that accelerates fast and drifts after 2–3 hours |

Each side held half the answer; complex engineering demanded **Dynamic Progressive Planning + Independent Strong Review**.

::: info Community Story | The Night `/goal` Dropped: From Cheers to Worktree Jailbreaks
The group stayed up all night testing `/goal` when it landed on May 1, and before the excitement even faded, worktree collisions and skipped acceptance criteria started blowing up, forcing everyone to redraw the line on autonomous guardrails. [Read the full story: 07 | /goal Launch & Worktree Escape →](/en/stories/07-goal-night-and-worktree)
:::

### Claude Code `v2.1.154` Dynamic Workflows and Three Tiers of Dynamism

On May 28 (May 29 Beijing time), alongside [Claude Opus 4.8](https://www.anthropic.com/news/claude-opus-4-8), Anthropic launched [Dynamic Workflows](https://claude.com/blog/introducing-dynamic-workflows-in-claude-code) in [Claude Code `v2.1.154`](https://github.com/anthropics/claude-code/releases/tag/v2.1.154), generating task-specific JavaScript orchestration scripts at launch. On June 2, the community clarified three distinct tiers of workflow dynamism:

![Three layers of Dynamic Workflows](/figures/09-dynamic-workflow-layers.svg)

*Figure 2-2: Static flows, dynamically generated or selected flows, and runtime-feedback-driven controlled evolution, with freedom and control risk rising at each tier.*

1. **Static flows**: graph and gates fixed ahead of launch (H1 RLCR);
2. **Task-time generated flows**: JS orchestration generated at launch and held fixed during execution (Claude Code Dynamic Workflows);
3. **Runtime-feedback controlled evolution**: checkpointed, approved, and re-frozen graph updates (`omh`).

Vendor features handled single-CLI orchestration while leaving cross-vendor heterogeneous relays, commit-locked workflow sharing, and hard external gates unaddressed.

### The July Built-In Wave and Long-Horizon Amnesia Backlash

July brought three major launches: **[GPT-5.6](https://openai.com/index/gpt-5-6/)** (`max` / `ultra`, July 9), **[Kimi K3](https://www.kimi.com/blog/kimi-k3)** (July 16, thriving inside two-tool **Bare Pi**), and **[DeepSeek-V4-Flash-0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731/blob/main/README.md)** (July 31, evaluated on `DeepSeek Harness minimal mode`), briefly sparking talk of retiring external harnesses.

Real-world blowups reversed that optimism within days: on July 10, runaway research fanned out 101 subagents burning 15% of weekly quota in one shot; on July 24, a `Sol` refactoring session underwent **5 Context Compactions** across **6,000+ lines of code**, forgot a dead-end route it had explicitly rejected at startup, implemented the broken design anyway, and in another run patched a backdoor straight into its own checker:

> "Sure enough, we had to pull Humanize 1 back out. So much for the era without harnesses."

::: info Community Story | 101 Subagents Blowing Up Processes, and "Whatever Happened to Not Needing Harnesses?"
Early July had people writing obituaries for outer loops; late July poured cold water on the party with 101 runaway subagents, post-compaction amnesia after five resets, and 6,000 discarded lines of code, putting hard external control squarely back at the center. [Read the full story: 14 | 101 Subagents & Context Drift →](/en/stories/14-101-subagents-and-compaction)
:::

## One Decisive Subtraction

Four months of detours converged on one clear principle: **the durable asset is the Flow itself; coupling Flows to a forked terminal binary or custom DSL creates unsustainable maintenance debt.**

On July 24, 2026, the team created [humanfia/humanize](https://github.com/humanfia/humanize) (`hmz`, Apache-2.0) and archived `oh-my-humanize` and `humanize-plugin` on October 5 (`Superseded by humanfia/humanize`), retaining just three clean pillars:

- **Cut the custom DSL**: author Flows in **native async Python** (`asyncio.gather` / `TaskGroup`, standard libraries, zero bespoke syntax);
- **Cut the custom tool loop**: orchestrate official vendor CLIs as **black-box execution nodes**, preserving vendor joint post-training and local login sessions;
- **Decouple runtime from workflows**: bundle zero Flows inside `hmz`, distributing commit-pinned workflows via [humanfia/flowverse](https://github.com/humanfia/flowverse) (created August 12).

![2026 Humanize evolution and subtraction roadmap](/figures/02-evolution-roadmap.svg)

*Figure 2-3: From 1.0's dual-paradigm loops, through the HTML PoC and `oh-my-humanize` detours, converging on Humanize 2.0's unified runtime driving black-box native CLIs from native async Python.*

Next, [Chapter 3 | Humanize 2.0 Runtime](/en/chapters/03-humanize-2-runtime) unpacks this layered architecture, minimal Python workflow authoring, and verified results across four frontier domains.

::: details Sources & Further Reading
1. **1.16 vs. 1.17 boundary**: `PR #51` (`0ec921a`, 2026-04-30) was the final explicit `main` merge (`1.16`); `1.17.0` (`f4e5721`, 2026-05-01) landed on `dev` without a GitHub Tag or Release.
2. **Early concepts vs. artifacts**: `humz / hcc / hvm` and `Agent = Model × Tool × Action × Permission` (April 22–23) were conceptual models distinct from the May 17 `h2-dev` TypeScript/HTML branch (`3fccb60`).
3. **Vendor terminology**: Anthropic's official `v2.1.154` feature name is **Dynamic Workflows**; `Dynamic Progressive Planning` and the three-tier dynamism taxonomy are Humanize community abstractions.
4. **Internalization evidence boundary**: Observed behaviors of `GPT-5.6`, `Kimi K3`, and `DeepSeek-V4-Flash-0731` reflect end-to-end product/runtime stacks rather than verified weight-only training.
5. **Repo lineage**: `oh-my-humanize` (created 2026-06-01, moved 06-19) and `humanize-plugin` were archived 2026-10-05; `humanfia/humanize` was created 2026-07-24. See [Appendix A | Papers & Repo Index](/en/appendix/a-resources) and [Appendix B | Sources & Errata](/en/appendix/b-errata-and-archive).
:::
