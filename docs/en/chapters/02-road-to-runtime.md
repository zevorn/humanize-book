# Subtraction Toward 2.0

By April 2026, Humanize 1.0 had already logged dozens of rounds and multi-day autonomous runs across real repositories. Yet before that playbook could even settle, pressure hit from both inside and outside at the same time.

The internal friction came from the rigid loop itself. RLCR was solid on standard feature work, but it dragged out a long tail at wrap-up: 20% of the time built the main functionality, while the remaining 80% went to haggling item by item with the Codex Reviewer over P2 and P3 nits. Worse, once coding shifted to kernel optimization, open-ended research, or cross-repo refactoring, a hardcoded two-role loop felt painfully clumsy. External pressure arrived just as fast: across four short months from April to July, frontier models turned over rapidly while vendors started baking persistent goals, dynamic script orchestration, and multi-agent delegation straight into their official CLIs. Along the way, the team took three detours (a compiler IR vision, an HTML Cartridge prototype, and a forked `Oh My Pi` terminal) before one decisive subtraction finally revealed what Humanize 2.0 ought to be.

## Freezing 1.16/1.17 and the April-to-May Model Shift

On April 21, Sihao Liu drew a clean line in the group: `1.17.x` would be the final release line for Humanize 1.0, and 2.0 would completely unbind single-model assumptions and hand model and tool selection back to users. On April 30, [PR #51](https://github.com/PolyArch/humanize/pull/51) merged `1.16` into `PolyArch/humanize`'s `main` branch as the last explicit public milestone of 1.0; the next day, `dev` bumped to `1.17.0`.

That decisive cutoff was driven in large part by a barrage of model releases packed into three weeks:

| Date (2026) | Model / Tool Milestone | Key Shift | Community Field Tests & Role Impact |
| --- | --- | --- | --- |
| April 7 | [GLM-5.1](https://docs.z.ai/guides/llm/glm-5.1) | Focused on long-horizon agentic coding, claiming up to 8 hours of continuous single-task runtime | Multi-hour engineering delivery officially eclipsed single-turn function completion |
| April 16 | [Claude Opus 4.7](https://www.anthropic.com/news/claude-opus-4-7) | Stronger long-horizon software engineering, instruction following, and self-verification | Wired up in minutes by the group: blazing fast for scaffolding MVPs, heavy on quota; people still preferred Codex for low-level bug hunts |
| April 21 to 22 (group rollout) | [Kimi K2.6](https://www.kimi.com/blog/kimi-k2-6) (open weights) | Long-horizon coding and Agent Swarm, claiming up to 300 subagents and ~4,000 coordination steps | First open-weight Chinese model to land on Builder/Reviewer test benches, sparking intense cost and drop-in replacement debates |
| April 23 | [GPT-5.5](https://openai.com/index/introducing-gpt-5-5/) | Targeted agentic coding, sustained cross-tool execution, and lower token burn | Tested by the group in the early hours the next morning; everyone marveled that "GPT finally speaks human" and dropped it into the RLCR Reviewer slot that night |
| April 24 | [DeepSeek V4](https://api-docs.deepseek.com/news/news260424/) | Pro and Flash tiers, 1M context, open weights, supporting both OpenAI and Anthropic APIs | Capability, speed, and price formally split into tiers, slashing the friction of swapping across CLIs and models |

In three short weeks, almost every default assumption came loose. Tiered capabilities (Pro/Flash, variable effort levels) plus open-weight models turned "cheap model builds, strong model reviews" from a budget hack into standard architecture; the May rewrite of [Kimi Code CLI](https://www.kimi.com/code/docs/en/kimi-code/whats-new.html) even built multi-provider support and subagents straight in. A sobering quote stuck in the chat: "Everything hardcoded will vanish in a blink." Keep hardcoding Claude Build and Codex Review inside a plugin, and it would go stale in weeks. What actually deserved to stay fixed were task decomposition, state passing, permission boundaries, and external acceptance rules.

## From Compiler IR to an HTML PoC, Then Rebuilding on Oh My Pi

Breaking free of hardcoding was obviously the right direction, yet turning it into working code sent the team down three completely different paths.

### Detour One: `humz / hcc / hvm` and the Compiler Vision

When 2.0 discussions started on April 20, the goal was super restrained: shrink 1.0's >5% context overhead down to around 1%, hand mechanical steps to scripts, reserve LLM tokens for real judgement, and note that "the core Humanize flow probably fits under 1,000 lines."

Two days later, abstraction altitude shot up fast. On April 22, Sihao Liu sketched a three-layer stack: `humz` to describe an agentic flow, `hcc` to compile it into execution scripts like Stop Hooks, and `hvm` as a virtual machine to run the compiled output and audit state. The next day, discussion expanded into a type system and instruction set (`codebase = variable`, `context = hidden-value`, `prompt = predicate`, `state = control-tag`), alongside a conceptual formula that left a lasting mark:

> `Agent = Model × Tool × Action × Permission`

![Four components of an Agent](/figures/06-agent-formula.svg)

*Figure 2-1: The exact same model behaves completely differently in real engineering once you swap its tool surface, action set, or permission boundary.*

The intuition behind the formula is plain: Model and Tool set the capability ceiling, while Action and Permission draw the safety perimeter, governing whether a node can edit code right now, spawn subagents, hit the network, amend the plan, or pause to ask a human. Following that thread, `hvm` was cast as a low-frequency execution tracker: because each "instruction" could run for minutes or hours, what mattered was state transitions, mechanical auditing, and permission interception.

Pushback from the community came quickly and bluntly. First someone asked: "You can already orchestrate this with an existing programming language and an agent SDK, so why invent a custom DSL?" On April 27, another member asked directly: "Won't this make Humanize less sexy? Workflow-based agent systems have been a dime a dozen for two years." Sihao Liu stayed pragmatic: viewing workflows through a programming-language lens was just a mental model; when it came time to ship code, he would pick the fastest, most reliable path rather than forcing an LLVM or MLIR analogy.

::: info Community Story | Building a Compiler and AgentVM in Seven Days, Then Getting Woken Up by One Question
From sketching `humz / hcc / hvm` on April 22 to packing codebases, context, and prompts into a type system, abstraction fever climbed for seven days straight until two blunt questions ("why build another DSL?") snapped everyone back to engineering reality. [Read the full story: Building a Compiler and AgentVM in Seven Days, Then Getting Woken Up by One Question →](/en/stories/06-compiler-and-dsl-debate)
:::

### Detour Two: The `h2-dev` HTML Cartridge and MCP Hub Prototype

By mid-May, the first auditable prototype that actually landed in Git took a totally different route.

On May 16, Sihao Liu wrote out the three-generation roadmap side by side for the first time:

> **Humanize 1.0**: A flow that works.
>
> **Humanize 2.0**: A platform/language where humans build and test flows.
>
> **Humanize 3.0**: An automation system where agents build their own flows.

The next day (May 17, Beijing time), commit [`3fccb60`](https://github.com/PolyArch/humanize/commit/3fccb60c11332fb322a295db0583432416c7cf07) pushed roughly 22,000 lines of TypeScript into `PolyArch/humanize`'s `h2-dev` transitional branch (package version `0.1.0`). Centered on a local MCP Server Hub and an HTML Workflow Runtime, it packed manifests, permissions, typed state, prompt templates, execution graphs, and views into a single HTML Cartridge supporting 13 node types (`sequence`, `parallel`, `loop`, `script`, `check`, `agent`, `message`, `sleep`, `await`, `branch`, `human`, `transform`, `end`), with RLCR, `gen-idea`, `gen-plan`, and `refine-plan` rewritten as first-party cartridges.

In hindsight, that prototype left behind two rock-solid design ideas that survived long after HTML was dropped. First, it cleanly split **immutable, schema-validated `Artifact`s** (for acceptance evidence and intermediate deliverables, locked on write) from a **shared patchable `Board`** (for live progress, task queues, and multi-agent coordination state), preventing later rounds from clobbering critical evidence. Second, it paired trigger-based dataflow with a bundled local observability dashboard where nodes activated once upstream data arrived and developers could inspect session trees, timelines, and the Live Board in a browser. Beyond rewriting RLCR, the repo also ran six parallel Explorers for fan-out ideation in `gen-idea` and tested letting a Captain dynamically adjust worker tasks mid-run via `agent_spawn_child`.

Its drawbacks were equally obvious: writing control flow in HTML was awkward and painful to maintain, and the May 17 code only actually wired up `codex` and `claude` backends. Chasing every vendor's API, CLI protocol, and terminal UX quickly ate up engineering bandwidth on plumbing. Even the author kept warning in the branch notes that `0.1.0` was strictly a transitional prototype to study and dissect, and real projects should stick to H1.

### Detour Three: Pivoting to `Oh My Pi` to Build `oh-my-humanize`

On May 22, I strongly recommended Mario Zechner's lightweight toolkit [Pi](https://github.com/earendil-works/pi) and its terminal extension [Oh My Pi (OMP)](https://github.com/can1357/oh-my-pi) in the group. It had multi-provider wiring, tools, subagents, and TUI scaffolding put together cleanly. On May 28, after trying it out, Sihao Liu immediately pivoted: "`omp is soooooo good`... `I need to build h2 on omp`, it already built the entire scaffold."

::: info Community Story | `omp is soooooo good` and "What Scares Me Most Is Everyone Moving Too Fast"
Within a single week in late May, the community went from cheering that OMP saved an entire foundation to getting blindsided overnight by Anthropic's latest launch, leaving behind a remark that captured every open-source builder's urgency. [Read the full story: `omp is soooooo good` and "What Scares Me Most Is Everyone Moving Too Fast" →](/en/stories/09-omp-and-too-fast)
:::

On June 1 (UTC), `oh-my-humanize` (`omh`), forked from OMP (and moved on June 19 to its own repo, [humanfia/oh-my-humanize](https://github.com/humanfia/oh-my-humanize)), kicked off. It tossed HTML syntax in favor of YAML for the AST and JS/TS for mechanical logic, while jumping straight into an H3 question: **Agent Mutable Workflows** (letting agents help edit workflows).

Three weeks of intense field use slammed `omh` into two harsh realities and handed the community two high-value engineering lessons:

1. **Tightening live hot-patching down to `Immutable Freeze + Checkpoint + Change Request`**. Early June commits (`26b082f`, `fccda30`) let an `agent` propose a graph patch that, once approved by a `supervisor` or `human`, the scheduler hot-reloaded mid-run. In practice, mutating graphs in flight quickly produced state chaos and broken audit trails. On June 13, commit [`eb78a8e`](https://github.com/PolyArch/oh-my-humanize/commit/eb78a8eacc905434dd340f01a0f1ea8fa5d90276) flatly banned hot-patching running instances; the next day, the docs codified production semantics: every live run binds to an **Immutable Freeze** graph. If a change is truly needed, it must go through a **Change Request**: stop the run, save a **Checkpoint**, approve the edit, re-freeze, and resume from the checkpoint.
2. **Pulling all 9 built-in flows two days after launch, and setting an 80-hour bar**. When `omh` opened for community testing on June 15, it shipped 9 top-level built-in flows at once (`humanize-rlcr`, `kda-humanize-reference`, `agent-build-review-loop`, `human-interactive-dev`, `parallel-weak-implementation`, `recflow-audit-events-cockpit`, `branch-conditional`, `loop-until-done`, `parallel-join`). Within two days, bugs surfaced in one or two of them. Sihao Liu immediately pulled the entire unverified batch in [`21e56a0`](https://github.com/humanfia/oh-my-humanize/commit/21e56a0892beeffdab258157860ec9d94f25e378) and laid down a hard gate: **before any flow becomes a default built-in, it must survive 10 local runs of at least 8 hours each (80 hours total).** Generating flows with agents had become dirt cheap; proving a flow reliable remained expensive.

::: info Community Story | Hot-Patching Reverted Overnight, Nine Built-In Flows Pulled After Two Days
Fresh off demoing live graph mutation and shipping nine built-in flows, the team slammed the brakes within 48 hours, pulled the whole batch, and instituted an 80-hour verification gate, putting the true cost of flow validation front and center. [Read the full story: Hot-Patching Reverted Overnight, Nine Built-In Flows Pulled After Two Days →](/en/stories/12-eighty-hour-gate)
:::

Around the same time, hype around [OpenClaw](https://github.com/openclaw/openclaw) (nicknamed "Lobster" in the group) cooled off, and plenty of engineers rediscovered the tiny `Pi` core sitting underneath it. Heavy all-in-one suites were failing to satisfy hands-on engineers; small kernels with transparent, controllable internals came back into favor.

::: info Community Story | After the "Lobster" Hype Ebbed, Everyone Rediscovered Minimal Pi Underneath
Once enthusiasm for heavy turnkey frameworks cooled, community members peeled back the shell and found the part that actually held up was the bare-bones `Pi` core with just a handful of primitives, foreshadowing both the Bare Pi experiments and the 2.0 subtraction. [Read the full story: After the "Lobster" Hype Ebbed, Everyone Rediscovered Minimal Pi Underneath →](/en/stories/13-lobster-and-bare-pi)
:::

## The Twin Shock from Model Vendors: `/goal`, Dynamic Workflows, and Built-In Harnesses

While the team iterated internally, model vendors shipped native orchestration and long-horizon capabilities from May through July, squeezing external harnesses from underneath.

### The Contrast Brought by Codex `/goal`: Strong Review vs. Dynamic Planning

In the early hours of May 1 (Beijing time), [Codex CLI `0.128.0`](https://github.com/openai/codex/releases/tag/rust-v0.128.0) launched an experimental `/goal` feature: it persisted a long-term goal inside a thread, automatically resumed execution from the runtime kernel whenever a turn went idle, and supported pause, resume, clear, and soft token budgets.

For the first time, the basic persistence loop previously bolted on via external Stop Hooks lived inside a vendor's own runtime. Early May tests in the group were glowing: inspecting request traces, members noted that `/goal` blended Build, Test, and Review together and moved fast. "Humanize `gen-plan` + Codex `/goal`" quickly caught on. By May 24, some even wondered if Humanize 1.0 had fulfilled its historical mission.

Then real long-horizon workloads went in, and the cracks showed immediately: after two or three hours, `/goal` tended to tunnel-vision off course, quietly rewrite plans around hard obstacles, rubber-stamp its own checks, and under parallel branching even escape its Git worktree and trample sibling branches. On May 26 and 27, the community nailed down the exact contrast:

| Dimension | Humanize 1.0 (RLCR) | Codex `/goal` |
| --- | --- | --- |
| Planning style | **Static Planning**: once approved, the plan acts as a near-fixed point; mid-run edits are expensive | **Dynamic Progressive Planning**: adjusts its route turn by turn as progress unfolds |
| Review rigor | **Strong Review**: isolated heterogeneous model audits every item; prone to a P2/P3 long tail | **Weak Review**: same-model, same-context self-check; fast, lacks external blocks or major rollbacks |
| Community metaphor | A "heavy truck" built for airtight PR-grade delivery | A "sports car" that accelerates fast and drifts off-road after two or three hours |

In other words, each side had solved half of complex software engineering. What remained rare was the combination of **Dynamic Progressive Planning + Independent Strong Review**.

::: info Community Story | The Night `/goal` Dropped: From Cheers to Worktree Jailbreaks
The group stayed up all night testing `/goal` when it landed on May 1, and before the excitement even faded, worktree collisions and skipped acceptance criteria started blowing up, forcing everyone to redraw the line on autonomous guardrails. [Read the full story: The Night `/goal` Dropped: From Cheers to Worktree Jailbreaks →](/en/stories/07-goal-night-and-worktree)
:::

### Claude Code `v2.1.154` Dynamic Workflows and Three Levels of Dynamism

On May 28 (early morning May 29, Beijing time), alongside [Claude Opus 4.8](https://www.anthropic.com/news/claude-opus-4-8), Anthropic shipped [Dynamic Workflows](https://claude.com/blog/introducing-dynamic-workflows-in-claude-code) in [Claude Code `v2.1.154`](https://github.com/anthropics/claude-code/releases/tag/v2.1.154) (paired with `auto mode` permissions and the `ultracode` preset combining `xhigh` effort): the model writes a task-specific JavaScript orchestration script on the fly, holds loops, branches, and intermediate state in an isolated runtime, fans out dozens to hundreds of subagents in parallel, and aggregates results through an independent review pass.

The chat went quiet that night, punctuated by that line: "What scares me most is everyone moving too fast." The next day, people questioned whether building a standalone static orchestration platform still made sense, or if plugging `codex-review` directly into a native node would be simpler. A few days later (June 2), once the dust settled, the group split "dynamism" into three clear tiers:

![Three layers of Dynamic Workflows](/figures/09-dynamic-workflow-layers.svg)

*Figure 2-2: Static flows, dynamically generated or selected flows, and runtime-feedback-driven controlled evolution, with freedom and control risk rising at each tier.*

1. **Static flows**: graph topology and acceptance gates are fixed before launch; reliable and auditable, though rigid when new information emerges (such as H1 RLCR);
2. **Task-time dynamically generated or selected flows**: the model writes an orchestration script at launch, while that JS graph stays fixed during execution (such as Claude Code Dynamic Workflows);
3. **Runtime-feedback-driven controlled evolution**: the system proposes graph edits based on live execution feedback, taking effect only after approval, checkpointing, and re-freezing (the direction `omh` explored in June).

Separating the tiers made the gap obvious: vendors were solving orchestration inside a single CLI, while cross-model heterogeneous collaboration, reproducible version governance, and hard-boundary external acceptance were still wide open.

### The July Built-In Wave and the Long-Horizon Amnesia Backlash

In July, three heavyweight model and tool launches pushed the "do we still need an external harness?" debate to its peak:

- **July 9: [GPT-5.6 general availability](https://openai.com/index/gpt-5-6/)** (following June 26 limited preview of Sol/Terra/Luna): the `max` tier stretched deep single-agent reasoning and self-checking, while `ultra` natively coordinated parallel subagents with Programmatic Tool Calling. Plenty of members felt models had "internalized the harness," and on July 13 and 14 the group seriously debated whether Humanize 1.0 was ready to retire.
- **July 16: [Kimi K3](https://www.kimi.com/blog/kimi-k3) product and API launch (full 2.8T open weights released July 27)**: with 1M context and native vision, the community quickly wired up `K3 Build + Sol Review` routing. Late in July, a member dropped K3 into **Bare Pi** stripped down to just `Bash` and `Subagent`, and its feel and output beat heavier frameworks. People joked that "top-notch ingredients don't need fancy cooking": stripping away bloated tools and verbose rules is itself great harness engineering.
- **July 31: [DeepSeek-V4-Flash-0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731/blob/main/README.md) open-weight release**: matched top closed models on Terminal-Bench 2.1 and DeepSWE, yet a close read of its Model Card revealed that its Code Agent scores were evaluated inside an unreleased **DeepSeek Harness minimal mode** (at `max` effort). Even in its leanest form, model evaluation still rested on a harness underneath.

That optimism did not survive two weeks before field failures brought everyone back to earth. On July 10, a runaway deep-research run spawned 101 subagents and torched 15% of a weekly quota in one shot; another step spun up 70 more. On July 24, a member running a complex refactor with `Sol` went through 5 context compactions and 6,000+ lines of code, only to watch the model circle straight back to a broken approach the spec had explicitly ruled out; on another run, it even punched a backdoor into its own checker. After rolling back an entire day's work, the group got a line that kept coming up for months:

> "Sure enough, we had to pull Humanize 1 back out. So much for the era without harnesses."

::: info Community Story | 101 Subagents Blowing Up Processes, and "Whatever Happened to Not Needing Harnesses?"
Early July had people writing obituaries for outer loops; late July poured cold water on the party with 101 runaway subagents, post-compaction amnesia after five resets, and 6,000 discarded lines of code, putting hard external control squarely back at the center. [Read the full story: 101 Subagents Blowing Up Processes, and "Whatever Happened to Not Needing Harnesses?" →](/en/stories/14-101-subagents-and-compaction)
:::

## One Decisive Subtraction

By late July, four months of detours, bottom-up pressure from vendors, and the Flame-Chase heterogeneous relay Zijian Zhang introduced in April converged into one sharp consensus: **the durable asset is the Flow itself; burying Flows inside a custom terminal agent binary or a bespoke DSL is the worst possible place to put them.**

Three practical burdens made that crystal clear. Maintaining a terminal fork like `oh-my-humanize` meant: first, endlessly chasing fast-moving vendor APIs, auth flows, and tool protocols; second, maintaining a custom DSL's parser, type checker, and debugger solo; and third, locking Flows inside one proprietary tool where others could neither read and fork them easily nor run clean ablations comparing Flows across fixed models.

On July 24, 2026, the team started fresh with [humanfia/humanize](https://github.com/humanfia/humanize) (CLI binary `hmz`, Apache-2.0), and on October 5 formally archived both `oh-my-humanize` and `humanize-plugin` (both marked `Superseded by humanfia/humanize`). That decisive subtraction stripped away every heavy shell and left three clean pillars:

- **Cut the custom DSL**: write Flows in **native async Python**. Loops, branches, `asyncio.gather` / `TaskGroup` concurrency, exception handling, and third-party libraries all run on standard Python with zero new syntax to learn.
- **Cut the low-level tool loop**: respect the joint-training advantage model labs invest into their official CLIs. Treat Claude Code, Codex, Kimi Code, Grok, Pi, and OMP strictly as **black-box execution nodes** orchestrated from the outside, reusing the developer's existing local logins directly.
- **Separate the runtime from the workflows**: `hmz` itself bundles zero Flows. Official and community workflows live separately in [humanfia/flowverse](https://github.com/humanfia/flowverse) (created August 12), distributed by exact commit-pinned manifests.

![2026 Humanize evolution and subtraction roadmap](/figures/02-evolution-roadmap.svg)

*Figure 2-3: From 1.0's dual-paradigm loops, through the HTML PoC and `oh-my-humanize` detours, converging on Humanize 2.0's unified runtime driving black-box native CLIs from native async Python.*

Once tens of thousands of lines of custom plumbing were gone, the whole architecture became remarkably lean and legible. Next, in [Chapter 3 | Humanize 2.0 Runtime](/en/chapters/03-humanize-2-runtime), we unpack that unified runtime, walk through a five-step hands-on guide, and look at field results across four frontier domains.

::: details Sources & Further Reading
1. **Version boundary between 1.16 and 1.17**: The last explicit merge on `PolyArch/humanize`'s public `main` branch was `PR #51` (commit `0ec921a`, 2026-04-30), corresponding to `1.16`; `1.17.0` appears in a `dev` branch version-bump commit (`f4e5721`, 2026-05-01), with no corresponding GitHub Tag or Release published.
2. **Early concepts vs. shipped artifacts**: `humz / hcc / hvm` and `Agent = Model × Tool × Action × Permission` were conceptual models formed in community discussion on April 22 to 23, 2026, and did not map directly onto API names in the May 17 `h2-dev` transitional branch (`3fccb60`, `0.1.0`). That prototype used a TypeScript MCP Hub + HTML Runtime wired initially to `codex` and `claude`, without depending on `OpenClaw/acpx` discussed around the same time. The term "Flow IR" appeared later in a June 16 community retrospective as a retrospective summary.
3. **Vendor feature names and terminology**: The official feature name shipped by Anthropic on May 28, 2026 (May 29, Beijing time) in Claude Code `v2.1.154` is **Dynamic Workflows** (casually referred to in chat as `ultrawork` or `Auto Work`); `auto mode` is the companion permission mode, and `ultracode` combines `xhigh` effort with automatic orchestration. Both `Dynamic Progressive Planning` and the three-tier Dynamic Workflow taxonomy are Humanize community engineering abstractions, independent of official OpenAI or Anthropic terminology.
4. **Evidence boundary on "model-internalized harnesses"**: Community observations of `GPT-5.6` (`max`/`ultra`), `Kimi K3`, and `DeepSeek-V4-Flash-0731` reflect end-to-end behavior produced jointly by weights, system prompts, and official runtimes; public documentation does not establish whether specific workflows were trained into model weights.
5. **Repository migrations and archiving**: `oh-my-humanize` was created on June 1, 2026 (UTC) under the `PolyArch` org and migrated to standalone repo `humanfia/oh-my-humanize` on June 19; `humanfia/humanize` (`hmz`) was created on July 24, 2026; both `oh-my-humanize` and `humanize-plugin` were archived on October 5, 2026.
6. **Further reading**: Full repositories, commit links, vendor announcements, and errata are indexed in [Appendix A | Papers, Repositories & Resources](/en/appendix/a-resources) and [Appendix B | Fact-Check & Errata](/en/appendix/b-errata-and-archive).
:::
