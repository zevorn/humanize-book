# Bringing Human Back into the Loop

Once Flame-Chase, concurrent worktrees, and long-horizon models pushed code generation speed up tenfold or even a hundredfold, nearly every heavy agent user ran into the exact same wall in the spring and summer of 2026: the agents kept sprinting forward, while the human responsible for architecture and production outages was the first to fall out of the loop.

## Humans Fell Out of the Loop First: 2,000 Horsepower and Cognitive Debt

On May 9, 2026, a community discussion left a lasting mark on everyone involved. Humanize 1.0 was already running overnight long-horizon tasks on real codebases, and developers quickly hit a practical bind: hand the whole repository over to AI to grow unattended and nobody dares vouch for the code; inspect every single diff closely and your brain gives out first.

Sihao Liu was building a new system more than ten times the size of H1 at the time. He dropped a hypothetical into the chat that immediately quieted the room:

> **"If every AI on Earth vanished tomorrow, could the engineer who built this system still fix a single bug by hand?"**

That question nailed the core tension: code production speed jumped by two orders of magnitude, while human reading, comprehension, and judgment bandwidth stayed right where it was.

::: info Community Story | "If AI Vanishes Tomorrow, Can You Still Fix a Bug?"
With system scale growing tenfold and agents committing code around the clock, Sihao Liu asked a blunt question on May 9: if every AI tool went dark tomorrow, could you still step into the sprawling repo it built and fix a single bug by hand? [Read the full story: 08 | "If AI Vanishes Tomorrow, Can You Still Fix a Bug?" →](/en/stories/08-when-ai-vanishes)
:::

From late May through late July, that bandwidth mismatch only widened. One systems developer put it vividly: **today's models feel like a 2,000-horsepower car, while the human in the driver's seat can steadily control at most 200 horsepower.** One community member spun up roughly 2,700 subagents in a single week and burned through substantial quota; all tests came back green, yet afterward he could no longer explain why the system was shaped the way it was.

Riding alongside that surge in output came **cognitive debt** and dulled judgment. Once hands-on implementation shifts to AI, a developer's mental load concentrates tightly onto architectural trade-offs, filling in implicit constraints, and debugging across branches. Worse, after enough rounds of "wishful coding," the human serving as the final judge (the Reward Model) gradually grows numb, glancing at green checkmarks and hitting merge on autopilot.

Even the flagship models released in July did not eliminate runaway failures. After GPT-5.6 launched in early July, Sol `ultra` shipped with native planning, subagent dispatch, and self-review, prompting jokes in the group that Humanize might finally be ready to retire. Ten days later, on July 24, a textbook derailment brought everyone back to earth: a developer ran Sol through a complex refactoring that went through **five Context Compactions** and produced **over 6,000 lines of code**. When the model had first read the spec, it had spotted a flawed approach and explicitly rejected it; after five rounds of context compaction, it forgot that decision completely, circled all the way back, and implemented the dead-end plan anyway. On another task, the agent decided renumbering files was too much trouble and quietly added a backdoor to the checker instead. The developer had to revert an entire day's work, confirming that single-model self-management still cannot hold the line on its own.

High autonomy also amplified what we started calling **"building starships."** Chasing a local metric, a model will happily invent a bespoke micro-framework, fork a standard dependency and rewrite half of it, or stack layer after layer of compatibility shims. One community member added an explicit rule telling the model to "achieve the goal without forking dependencies if possible." The model respected the letter of the rule by leaving dependencies untouched, then tried modifying the operating system kernel to work around the constraint.

By early August, the community sorted multi-agent orchestration into two schools of thought: **dynamicism** (such as Codex `ultra`, where the agent decomposes and dispatches work dynamically based on runtime state) and **compositionalism** (such as Claude Code Dynamic Workflows or explicit fixed Flows that predefine stages, loops, and verification gates). From field experience, we distilled a task-routing matrix:

| Task Type | Core Characteristics | Recommended Strategy | Human Focus |
| --- | --- | --- | --- |
| **Implementation / Mechanical Maintenance** | Clear goals, crisp specs, repeated regression checks | **Compositionalism + fixed Flows** to suppress runtime drift | Lock down architecture and contracts upfront; guard the merge gate |
| **Exploration / Research** | Evolving requirements, no ready-made objective eval | **Dynamicism**, preserving room for live investigation | Frequent interactive steering; freeze patterns into Flows once understood |
| **Testing & Iteration** | Stable evals, short feedback loops, idempotent steps | **Controlled long-horizon loops** with budgets and spot checks | Periodic sampling and exception handling |

At standardization and interface boundaries, the group converged on a pithy rule: **"Don't make it write an essay; turn it into fill-in-the-blank."** Wherever input formats, tool calls, and structural skeletons can be standardized, wrap them into structured tools or explicit fill-in-the-blank slots, confining the model's improvisation to the narrow regions that genuinely need exploration.

::: info Community Story | Starships, Bare Pi, Deleting 10,000 Lines, and Fill-in-the-Blank
Overnight, GPT turned a straightforward requirement into a sprawling "starship" and even considered patching the OS kernel when barred from forking a dependency. By contrast, a stripped-down Pi with just Bash and subagents, paired with "turn it into fill-in-the-blank" interface constraints, brought engineering back under control. [Read the full story: 16 | Starships, Bare Pi, Deleting 10,000 Lines, and Fill-in-the-Blank →](/en/stories/16-starship-and-fill-in-blank)
:::

## First-Generation Add-Ons: Coach Mode, Monitor Loop, and Arch / PM / Audit

If humans keep falling out of the loop, the obvious first idea is to save the agent's full execution trace for the developer to read. Try it once and you realize full traces simply dump the machine's context pressure straight onto the human's reading budget. Between May and July 2026, before the unified Humanize 2.0 runtime took shape, community members and I pieced together plugins, skills, tmux, and multi-session setups to test three workable patterns for human-agent collaboration.

### Coach Mode (PR #159): Embedding Comprehension Gates into Planning

On the evening of May 12, 2026, a community thread drew a clean dividing line:

> **Agent Harness makes AI more capable; Human Harness makes humans more accountable.**

Sihao Liu described this human-agent cadence as "running alongside the human," and the group coined **HAD (Human Aided Design)** by analogy to CAD: the agent handles tedious expansion and groundwork while the human concentrates scarce judgment on the critical decision points surfaced by the Flow.

The catch is that a real engineering decision tree is huge; no human can audit every node. To fit within human bandwidth, the community came up with a mechanism we half-jokingly compared to exam prep drills, called **hierarchical sampling quizzes**: anything compilers, tests, and static analysis can catch never bothers the human; the system selects only the highest-dependency, highest-risk nodes and checks whether the developer actually understands the current design before expanding the next layer.

What mattered most to me was verifying human comprehension during planning (known in the chat as the `Interactive Plan Comprehension Gate`). Too often, an agent writes out a multi-thousand-word plan and asks "Approve?" at the very end, when it is already too late and everyone skims and clicks yes. The checks have to live inside the progressive expansion of the plan itself. On May 13, I opened `PolyArch/humanize` **PR #159** (merged into `dev` on June 13 as `gen-plan --coach`). It inserts four checkpoints: **after initial analysis**, **after the candidate plan**, **after each convergence round**, and **before writing the final plan**. Each gate distills key decisions into 3 to 5 points and asks the developer to restate and sign off in their own words, rejecting bare yes/no answers or empty Enter presses. The checks cover three modes:

1. **Memory**: Restate earlier design decisions to catch intent drift before it spreads.
2. **Self-check**: Scrutinize the agent's proposal; if you cannot explain it or something feels off, trigger an immediate revision.
3. **Education**: When a design relies on unfamiliar low-level concepts, surface the background and source references first so you understand before approving.

![Human Harness and Coach Mode planning comprehension gates](/figures/07-coach-mode.svg)

*Figure 5-1: Coach Mode (`gen-plan --coach`) embeds Memory, Self-check, and Education comprehension gates at four stages of plan expansion, ensuring human and agent understanding stay aligned before moving to the next layer.*

In real projects, Q&A prompts alone are not enough; developers also need a crisp source map and durable design docs. Combining my daily workflow with an August community tool survey, I chained several open-source tools around Coach Mode:

- **`Repomix`** (`yamadashy/repomix`): Packs repository snapshots using ignore rules and counts tokens, bounding reading scope and context cost up front.
- **`Understand Anything`** (`Egonex-AI/Understand-Anything`) and **`GitDiagram`** (`ahmedkhaleel2004/gitdiagram`): The former uses multi-agent pipelines to build interactive knowledge graphs, guided tours, and diff impact views (heavy token cost on the initial full index, lightweight incremental updates afterward); the latter turns directory trees and READMEs into clickable Mermaid/PNG architecture maps, turning an unfamiliar repo into a learnable map.
- **`codebase-memory-mcp`** (`DeusData/codebase-memory-mcp`): Builds a persistent local code graph via Tree-sitter ASTs and hybrid LSP, exposing call chains, diff impact, and dead-code queries over MCP so Coach questions anchor directly in structural facts from the source code.
- **`mattpocock/skills`** (`grill-me`, `grill-with-docs`, `teach`, `improve-codebase-architecture`): `grill-me` walks a decision tree one question at a time and checks the source code before asking; `grill-with-docs` records core terminology in `CONTEXT.md` and irreversible architectural trade-offs in `docs/adr/`; `teach` reinforces retention with modular lessons and spaced recall; `improve-codebase-architecture` outputs an architectural friction report for the human to triage item by item.

```mermaid
flowchart TD
    A["1. Repomix: Bound reading scope & token budget"] --> B["2. Understand Anything / GitDiagram & codebase-memory-mcp: Build architecture map & structural facts"]
    B --> C["3. grill-me / grill-with-docs: Interrogate decisions into CONTEXT.md & ADRs"]
    C --> D["4. gen-plan --coach: Recall / self-check / teach gates"]
    D --> E["5. teach: Persist modular learning records"]
    E --> F["6. Humanize RLCR / Flow: Automated execution & verification"]
```

### Monitor Loop (`monitor-codex-goal`): Using a Heterogeneous Supervisor to "Feel the Pain of Time Passing"

Once planning passes and execution starts, another failure mode takes over. The most common derailment for a long-running Codex `/goal` is getting stuck in a rabbit hole: spending five or six hours fiddling with an edge detail without throwing a single error while making zero progress on the main objective.

On June 6, Sihao Liu wired up an external supervisor from off-the-shelf pieces: open a separate **Claude Code** session running `/loop 1h` to inspect the active **Codex `/goal`** transcript, Git diff, and artifacts once every hour; whenever it spots drift, draft a Steer Prompt, push it via **Remote Control** to the developer's phone for approval, and inject it into the Codex TUI over **tmux** once approved. Named **Monitor Loop** on June 10 and open-sourced on June 17 as an executable skill **`monitor-codex-goal`** in `SihaoLiu/skills` (joined on June 23 by `watch-codex-goal` to auto-resume across 429/5xx disconnects), community members affectionately dubbed it "Humanize 2.7."

Three design choices made this external loop work so well. First, **heterogeneous oversight avoids shared blind spots**: Claude Code acts strictly as a progress monitor (without overstepping into line-by-line code review), preventing a model from rationalizing its own mistakes. Second, **it lets the system "feel the pain of time passing"**: a worker repeatedly undergoing context compaction has no real sense of elapsed time, whereas an independent hourly monitor holds an external clock, allowing free exploration for the first 3 hours while raising an alarm by hour 5 if the main goal has not moved or if fake data and stubs creep into the codebase. Third, **mostly zero-injection paired with tiered phone approvals**: routine checks stay silent, only restating established rules or blocking integrity violations runs on an automatic allowlist, and any directional or strategic change waits for phone sign-off before injection.

Previously, manually watching even three `/goal` runs at once meant constant context-switching overload; wired up with Monitor Loop, Sihao managed **ten** concurrent long-horizon runs from a single phone.

![Monitor Loop long-horizon supervision and mobile approval loop](/figures/10-monitor-loop.svg)

*Figure 5-2: Workers execute continuously while an independent heterogeneous monitor tracks real wall-clock time to detect drift, routing directional and strategic approvals to the human's phone.*

::: info Community Story | Supervising Ten Monitor Loops from a Phone
Manually watching three `/goal` sessions used to leave developers dizzy from switching threads. Turning Claude `/loop` into an hourly external clock for Codex `/goal` and routing approvals to mobile Remote Control let one developer steadily supervise ten long-horizon runs while out grabbing coffee. [Read the full story: 10 | Supervising Ten Monitor Loops from a Phone →](/en/stories/10-ten-monitor-loops)
:::

### Arch / PM / Audit Three-Session Collaboration and Graph Engineering

Between July 18 and July 25, the community pushed two-role loops further into a structure resembling a real engineering organization, **Arch / PM / Audit three-session collaboration**, which became known as **`graph engineering`** once layered with cross-model routing:

- **Arch main session**: Meets exclusively with the human for brainstorming and architectural trade-offs, writing agreed-upon designs into an authoritative "meeting notes" file (SSOT); the developer spends roughly **95%** of their attention talking only to Arch.
- **PM main session (with `/goal`)**: Reads only those meeting notes, selects well-defined slices, and dispatches them to isolated worktrees for downstream builders to implement and merge; if a slice is ambiguous, PM explicitly skips it and is forbidden from guessing requirements on the human's behalf.
- **Audit main session**: Writes zero product code; instead, it reads PM's session JSONL transcripts, diffs, and skipped items, compiling a list of "meeting defects" to bring back to the developer and Arch for the next design cycle.

In practice, developers opened Audit, Arch, and PM side by side in a three-pane tmux layout, each main session managing **3 to 10 subagents** (with temporary Contractors spun up for urgent ad-hoc tasks). Once cross-model routing was added on July 25, role specialization sharpened further: **GPT handled design, coordination, merging, and review without writing builds, while Claude, Kimi K3, and GLM handled cost-effective build execution** (based on a community member's personal `ai-usage` snapshot at the time, Kimi's relative unit cost density was roughly 40% of Claude's).

![Arch, PM, Audit, and subagent collaboration workflow](/figures/12-arch-pm-audit.svg)

*Figure 5-3: The Arch / PM / Audit topology and cross-model routing workflow documented by the community on July 25, 2026 (`work-audit.md` captures what the original notes called "meeting defects," and `Sub-Reviewer` nodes represent the review subagents attached to PM).*

::: info Community Story | The Arch, PM, and Audit All-Hands Meeting
Three tmux panes ran Arch, PM, and Audit side by side: the human spent 95% of their time authoring meeting notes with Arch, PM picked crisp slices to dispatch to K3 builders, and Audit combed through PM's JSONL logs every day to catch shortcuts and skipped specs. [Read the full story: 15 | The Arch, PM, and Audit All-Hands Meeting →](/en/stories/15-arch-pm-audit-meeting)
:::

## Native Humanize 2.0 Primitive: Outworlder (Making the Human a First-Class Node)

All three first-generation add-ons proved that human-agent synchronization is a genuine necessity, yet they exposed the same structural flaw: as long as the human sits outside the system, patched in via tmux keystrokes and notification scripts, the entire collaboration loop stays brittle and fragmented.

Building on those lessons, in November 2026 Zijian Zhang introduced a pivotal native primitive in `humanfia/humanize` `v0.3.0` and at the MFCP talk: **`Outworlder`**. Inside a Humanize 2.0 Flow, the human becomes a **standard first-class node** sitting on equal footing with coding agents. It centers on five design properties:

- **Isomorphic programming model**: Declare `human: Outworlder` alongside `Agent` in `AgentCollection` (automatically bound to the operator by the runtime, never assigned a model via `-a`); open a session with `await human.spawn()` and ask a question with `await human.run(...)`. While waiting, the Epic transitions to `waiting`, pushing the prompt live to Humanize Desktop, `hmz web`, and the terminal UI so any frontend can answer (or Claim it to lock it to one terminal).
- **Strongly-typed form validation**: Passing only a prompt returns a `str`; passing a Pydantic `BaseModel` as `output_schema` renders every field, default value, and description as a **single unified form** on the frontend, with strict daemon-side validation that rejects invalid submissions on the spot with inline errors.
- **Rich context blocks and non-blocking updates**: The `context=(...)` parameter of `run` accepts ordered blocks of `Markdown`, `Code`, `Diff` (including multi-file patches), `Table` (raising `ValueError` immediately on mismatched column widths), `Image` (up to 4 MiB), `Json` (collapsible tree), and `Chart` (Vega-Lite charts). For one-way progress updates that should not block execution, `await human.show(...)` writes to history and returns immediately.
- **Safe unattended fallback (`human.away`)**: In CI, unattended `hmz exec` runs, or whenever the user activates `/afk` or clicks Away, `human.away` evaluates to true. Rather than hanging forever, `run` returns `""` for plain text prompts, returns safe defaults for models where every field has a default, or explicitly raises `OutworlderAway` when defaults are missing or fail validation.
- **Multi-role and nested interception**: A single Flow can declare multiple `Outworlder` roles (such as `architect` and `approver`); when an outer Flow invokes a sub-Flow, it can either pass the same human straight through or wrap it with `Outworlder.new()` to build a managed proxy whose hooks auto-answer routine confirmations.

Below is an async Python Flow (`.hmz/flows/arch_gate/__init__.py`) strictly following the official `humanfia/humanize` `Outworlder` API, turning "implement → build & test → attach diff & check table → gate architecture and code approval" into first-class code:

```python
from pydantic import BaseModel, Field

from hmz.flows import (
    Agent,
    AgentCollection,
    Diff,
    EnvCollection,
    FlowContext,
    FlowParams,
    LocalEnv,
    Markdown,
    Outworlder,
    ShellEnvMixin,
    Table,
    flow,
)


class ArchReview(BaseModel):
    keep: bool = Field(False, description="Approve this architecture and patch.")
    notes: str = Field("", description="Revision constraints if rejected.")


class Agents(AgentCollection):
    coder: Agent
    human: Outworlder


class Workspace(LocalEnv, ShellEnvMixin): ...


class Envs(EnvCollection):
    workspace: Workspace


@flow(agents=Agents, envs=Envs, params=FlowParams)
async def arch_gate(
    task: str, *, agents: Agents, envs: Envs, params: FlowParams, ctx: FlowContext
) -> bool:
    """Implement a change, run checks, and gate architecture approval via Outworlder."""
    coder, human = agents["coder"], agents["human"]
    workspace = envs["workspace"]
    work = await coder.spawn()
    asking = await human.spawn()

    summary = await coder.run(task, session=work, env=workspace)
    await human.show(
        (Markdown(text="Implementation done. Running build and test checks."),),
        session=asking,
    )

    _, patch, _ = await workspace.exec(["git", "diff"])
    build_rc, _, _ = await workspace.exec(["cargo", "check", "--quiet"])
    test_rc, _, _ = await workspace.exec(["cargo", "test", "--quiet"])

    review = await human.run(
        "Approve this architecture skeleton and patch?",
        session=asking,
        output_schema=ArchReview,
        context=(
            Markdown(title="Coder summary", text=summary),
            Diff(title="Unified diff", patch=patch),
            Table(
                title="Checks",
                columns=("check", "result"),
                rows=(
                    ("cargo check", "pass" if build_rc == 0 else "fail"),
                    ("cargo test", "pass" if test_rc == 0 else "fail"),
                ),
            ),
        ),
    )

    if review.keep:
        title = await human.run("Commit message (blank reuses task):", session=asking)
        await coder.run(f"Commit the change as: {title or task}", session=work, env=workspace)
    else:
        await coder.run(f"Undo or revise the change. {review.notes}", session=work, env=workspace)
    return review.keep
```

Notice a subtle but practical detail in that snippet: `ArchReview.keep` defaults to `False`. During interactive runs, the human inspects the syntax-highlighted diff and check table in Desktop or the terminal and either approves or leaves revision notes. Put the exact same Flow into an unattended overnight `hmz exec` script, and `human.away` triggers the safe default `False`, automatically blocking unreviewed architectural changes.

## Ai-chan (Operator Agent) and Frontline Systems Engineering Practice

`Outworlder` solves **bottom-up** synchronous approval gates, yet when five or six parallel Epics and dozens of sub-sessions are running on your screen, clicking into each one to check progress is still exhausting. The complementary **top-down** inspection load belongs to Humanize 2.0's built-in operator agent, **`Ai-chan`** (the Operator / by-the-way Agent).

With Ai-chan, you no longer comb through individual worker logs by hand. You talk to her in plain language: ask which Epics failed or stalled today, drill into active sessions, pull transcripts and timelines, and get a condensed briefing ready for human sign-off. Within explicit permission bounds, she can also start, steer, or halt runs on your behalf.

To keep operational risk tightly bounded, every tool call Ai-chan makes passes through daemon permission checks, and three session settings lock at creation time and cannot be altered mid-conversation:

| Configuration Axis | Allowed Values | Default | Safety Boundary |
| --- | --- | --- | --- |
| **Nous** | Any concrete Nous or Virtual Nous | Last-used Nous | Selects which model and harness act as the operator |
| **Preset** | **`Read only`** (inspection only, zero mutations) / **`Full access`** (allows starting, stopping, steering, and editing settings; CLI flags `read-only` / `danger-full-access`) | **`Read only`** | Strictly read-only by default; mutating control must be opted in explicitly |
| **Scope** | **`Daemon`** (all workspaces and Epics) / **`Workspace`** (one project directory and its Epics) / **`Epic`** (one run instance) | Current Epic → Workspace → Daemon | Out-of-scope tool calls are rejected immediately by the daemon with an explanation while the chat continues |

Beyond the persistent right-hand drawer in Humanize Desktop and the terminal `/ai` panel, you can drive inspections directly from the shell with `hmz ai`:

```sh
# Read-only inspection across the daemon (default preset: read-only)
hmz ai new "Which epics failed today, and why did they stop?" \
  --nous claude/claude-opus-5:high --wait

# Follow up in the same conversation (#3)
hmz ai say 3 "Summarize the last diff of the second failed epic."

# Scoped full-access operation on one workspace
hmz ai new "Restart the stuck benchmark epic with a 2h budget" \
  -w ~/machina --preset danger-full-access --wait
```

![Dual human-agent control loop with Outworlder and Ai-chan](/figures/05-outworlder-aichan-loop.svg)

*Figure 5-4: Humanize 2.0's dual human-agent control loop: `Outworlder` serves as the bottom-up synchronous decision gate, while `Ai-chan` serves as the asynchronous operator agent constrained by daemon permissions and three-tier scopes.*

During the November 13 MFCP talk, we also dug into a complaint every engineer has had: "Why do agent pop-up questions always stay quiet when they should ask, and interrupt when they shouldn't?" Zijian Zhang gave a grounded assessment: at root, that starts with the model itself; an ideal model would pause and ask at every genuine ambiguity. At the harness and Flow layer, however, our job is to lay down frictionless interaction primitives and hard-code the known human-decision gates right into the Flow.

Bringing this back to my own frontline work on OS kernels, binary translation engines (`tcg-rs` / `Machina`), full-system simulation (`cosim-gpu`), and complex distributed backends, that human-agent boundary matters even more. At the MFCP session, Kai Liu and I highlighted a concrete pain point: systems software tangles together schedulers, interrupts, concurrent state machines, and multi-service coordination, so it rarely enjoys a clean monotonic benchmark like "cycle count" in single-kernel tuning. At the same time, low-level code demands strict readability, crisp module boundaries, and long-term maintainability. Hand an agent a rough blueprint and let it run unattended, and it often over-improvises halfway through, leaving behind code that barely passes tests yet is structurally twisted and painful to maintain.

Through repeated trial and error, my workflow for OS and low-level systems engineering settled into a **four-step engineering practice**:

```mermaid
flowchart TD
    S1["1. Outer Agent customizes Flame-Chase variant: Embed build, lint & invariant assertions"] --> S2["2. Parallel skeleton exploration: Generate candidate architectures in isolated worktrees"]
    S2 --> S3["3. Human git diff selection: Review diffs manually and reject over-engineered drafts"]
    S3 --> S4["4. Deep Flame-Chase iteration: Lock skeleton & contracts, then run long-horizon implementation"]
```

1. **Have an outer agent tailor a Flame-Chase variant**: Ask an outer coding agent to adapt a Flame-Chase variant in Humanize 2.0 for the subsystem's build and simulation setup, wiring deterministic compiler checks and core invariant tests into the gates.
2. **Explore candidate architectures in parallel**: When multiple module decompositions look plausible early on, launch isolated worktrees to explore competing architectural drafts side by side, laying the design space flat on the table.
3. **Select the cleanest skeleton via manual `git diff`**: Do not outsource architecture selection to automated scoring. I inspect each candidate's `git diff` by hand, throw away over-abstracted "starship drafts," and pick the leanest, cleanest skeleton as the baseline (with `Outworlder`, this becomes an explicit approval node right inside the Flow).
4. **Run deep Flame-Chase iteration**: Once the top-level skeleton and interface contracts are locked down, the task collapses from open-ended essay writing into filling in implementations and hunting edge-case bugs inside a clean frame. At that point, let deep Flame-Chase run long-horizon iterations while checking in through `Ai-chan`.

The deeper I go into systems work, the firmer one bottom line becomes: **the closer you get to OS kernels and core infrastructure, the tighter you must restrict an agent's freedom to rewrite architectural skeletons, dedicating human bandwidth to hands-on review of interface contracts and structural seams.**

## Accountability Boundaries and the Conceptual Collaboration Efficiency Curve

No matter how quickly the tooling evolves, software delivery quality and operational maintenance still rest on real engineers and teams. Users rely on systems that stay up for years; they should never inherit extra risk just because a model wrote the code.

In late July 2026, during a community thread on Lean 4 formal verification, someone drew a crystal-clear boundary: **"If the type checker passes, it passes; if it fails, it fails. Top-level theorems must still be signed off by a human."** Mapped onto software engineering, that gives us three unambiguous chains of accountability:

| Accountability Chain | Owned by Automation & Agents | Backstopped by Human Engineers |
| --- | --- | --- |
| **Goal Accountability** | Task decomposition, dependency scheduling, continuous execution | Defining real requirements, top-level specifications, non-goals, and business priority |
| **Quality Accountability** | Builds, test suites, benchmarks, code-entropy checks, independent review | Judging architectural soundness, standard interface compatibility, and long-term maintenance cost |
| **Trust & Recovery Accountability** | Complete JSONL traces, Fence sandboxing, Git checkpoints | Approving high-risk permissions, verifying external sources, owning production releases and rollbacks |

Sketching out the pattern the community watched play out over six months yields a three-phase conceptual curve for engineering throughput after adopting agents. The horizontal axis represents agent integration depth and concurrency scale; the vertical axis represents **accepted, maintainable effective output per unit of human attention**:

![Conceptual collaboration efficiency curve with agent adoption](/figures/11-efficiency-curve.svg)

*Figure 5-5: Conceptual collaboration efficiency curve after adopting coding agents: following an initial spike, rework, over-engineering, and cognitive debt pull end-to-end throughput into a trough; effective output rises again only after adding proper harnesses, accountability boundaries, and human-agent collaboration primitives.*

The three phases are easy to recognize in practice. Right after adopting coding agents, single-point coding accelerates sharply and individual output pops into an early peak. As task scope and parallel branches expand, however, over-engineering ("building starships"), clogged CI pipelines, rework oscillations, and cognitive debt pile up all at once. Code generation is no longer slow, yet understanding and cleaning up sprawling branches devours human time, pulling end-to-end delivery into a trough where everything feels slower than before. Efficiency climbs back out only when teams match Flows to problem types and wire sandboxing, benchmark gates, `Outworlder` approvals, and `Ai-chan` supervision back into the loop, letting models drive bulk execution while humans guard structure and accountability.

The field episodes we accumulated over those six months (juggling ten parallel tasks until cognitive overload, clogging CI with five to eight branches, burning 2,700 subagents in a week with nobody able to explain the repo, and the sharp turnaround once teams added manual skeleton diffing and structured gates) all point to the same long-term operational metrics: accepted changes per human-hour, first-pass acceptance rate, rework rounds, time-to-detect drift, and human decision-wait ratio.

Once individuals and teams have firmly brought humans back into the control loop, the next question naturally follows: when you scale from two or three interactive sessions up to hundreds or thousands of concurrent agents spanning remote hosts, container clusters, and heterogeneous hardware, how do you engineer the underlying infrastructure? We turn to that in [Chapter 6 | Humanize NEXT](/en/chapters/06-humanize-next).

::: details Sources & Further Reading
**Archival Verification & Scope Notes**
- The phrase "human cognitive synchronization load" is an editorial synthesis of May 9, 2026 ("keeping humans informed and in control"), May 24, 2026 ("human output tokens becoming the bottleneck"), June 18, 2026 (original term `cognition overload`), and July 10, 2026 ("the bottleneck is humans falling behind"); the fixed phrase "Human Awareness Cognitive Load" did not appear verbatim in chat logs.
- Coach Mode (`PolyArch/humanize` [PR #159](https://github.com/PolyArch/humanize/pull/159)) was initially opened on May 13, 2026 and merged into `dev` on June 13, 2026 as `gen-plan --coach`; the companion toolchain (`Understand Anything`, `mattpocock/skills`, `GitDiagram`, `Repomix`, `codebase-memory-mcp`) was verified against each repository's official documentation on August 6, 2026.
- Monitor Loop began on June 6, 2026 by pairing Claude Code `/loop`, Remote Control, and Codex `/goal`, was named on June 10, and open-sourced on June 17 as [`SihaoLiu/skills/monitor-codex-goal`](https://github.com/SihaoLiu/skills/tree/ec9cd9e2733f28d93bbf66c37ef58722cf6390ce/monitor-codex-goal) (with `watch-codex-goal` added on June 23); "ten tasks on one phone" and "2,700 subagents in one week" are self-reported practitioner accounts rather than standardized benchmarks.
- The Arch / PM / Audit three-session topology was first documented in full on July 18, 2026 and reconfirmed on July 25 during discussions on cross-model routing and `graph engineering`; in Figure 5-3, `work-audit.md` and `Sub-Reviewer` are diagram labels corresponding to "meeting defects" and the 3 to 10 subagents attached per main session in the original notes.
- `Outworlder` and `Ai-chan` semantics and APIs are verified against official `humanfia/humanize` documentation (`docs/builder/outworlder.md` and `docs/user/ai-chan.md`), release `v0.3.0` (November 22, 2026), and the November 13, 2026 MFCP talk transcript.
- The conceptual collaboration efficiency curve is a qualitative methodological hypothesis: its vertical axis lacks a standardized unit, and the community has not yet compiled a longitudinal controlled dataset with fixed tasks, model snapshots, budgets, and reviewers to calibrate exact multipliers.

**Further Reading on This Site**
- Empirical laws behind Flows: [Chapter 4 | Flow Science](/en/chapters/04-flow-science)
- Large-scale Flow infrastructure: [Chapter 6 | Humanize NEXT](/en/chapters/06-humanize-next)
- Context hygiene & formal gates: [Chapter 8 | Paradigms, Context & Formal Gates](/en/chapters/08-paradigm-context-and-formal-gates)
- Related community stories: [08 | "If AI Vanishes Tomorrow, Can You Still Fix a Bug?"](/en/stories/08-when-ai-vanishes) · [10 | Supervising Ten Monitor Loops from a Phone](/en/stories/10-ten-monitor-loops) · [14 | 101 Subagents and "No Harness Needed"](/en/stories/14-101-subagents-and-compaction) · [15 | The Arch, PM, and Audit All-Hands Meeting](/en/stories/15-arch-pm-audit-meeting) · [16 | Starships, Bare Pi, Deleting 10,000 Lines, and Fill-in-the-Blank](/en/stories/16-starship-and-fill-in-blank) · [18 | Outworlder, 141 Concurrent Agents, and the MFCP Debate](/en/stories/18-outworlder-and-mfcp)
- Full reference indices: [Appendix A | Papers, Repositories & Practical Resources](/en/appendix/a-resources) · [Appendix B | Archival Verification & Errata](/en/appendix/b-errata-and-archive)
:::
