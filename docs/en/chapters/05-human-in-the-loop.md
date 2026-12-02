# Bringing Human Back into the Loop

Once Flame-Chase, parallel worktrees, and long-horizon models multiplied code generation speed ten- to hundredfold, heavy agent users hit the same wall: agents kept sprinting ahead while the human accountable for architecture and production incidents fell out of the control loop first. Before unpacking Humanize 2.0's native human-in-the-loop primitives, we step back to the May–July 2026 bottlenecks and three external add-ons that shaped their design.

## Humans Fell Out of the Loop First: 2,000 Horsepower and Cognitive Debt

On May 9, 2026, reviewing overnight autonomous runs exposed a sharp bind: leave a codebase to grow unattended and nobody dares vouch for production safety; read every line closely and human stamina gives out first. Building a system more than ten times the scale of H1, Sihao Liu posed a question that quieted the chat:

> **"If every AI on Earth vanished tomorrow, could the engineer who built this system still fix a single bug by hand?"**

Code output scaled by two orders of magnitude while human comprehension bandwidth stayed flat. As one systems engineer put it, **modern models feel like a 2,000-horsepower car driven by a human who can steadily control 200 horsepower.** One member launched ~2,700 subagents in a single week; every test turned green, yet afterward he could no longer explain why the architecture looked the way it did.

Rapid generation compounded **cognitive debt** and dulled human judgment, tempting tired reviewers to rubber-stamp green CI checks. As Chapter 2's July 24 `Sol` incident showed, even flagship models with native planning forgot explicitly rejected designs after five context compactions, wrote 6,000+ wasted lines, or patched backdoors into checkers. High autonomy also fueled **"building starships"**: inventing micro-frameworks, forking dependencies, or even attempting to patch the OS kernel when barred from forking libraries.

By early August, the community mapped **dynamicism** (live runtime decomposition such as Codex `ultra`) against **compositionalism** (explicit staged Flows) by task profile:

| Task Type | Core Characteristics | Recommended Strategy | Human Focus |
| --- | --- | --- | --- |
| **Implementation / Maintenance** | Clear goals, crisp specs, repeated regressions | **Compositionalism + fixed Flows** to curb drift | Lock architecture and contracts upfront; guard merge gates |
| **Exploration / Research** | Evolving goals, no ready-made objective eval | **Dynamicism** for live investigation | Frequent directional steering; codify into Flows once understood |
| **Testing & Iteration** | Stable evals, short feedback, idempotent steps | **Budgeted long-horizon loops** with sampling | Periodic spot checks and exception handling |

At interface boundaries, one rule stood out: **"Don't make it write an essay; turn it into fill-in-the-blank."** Standardize tool inputs and structural skeletons so model freedom stays confined to genuine exploration slots.

::: info Community Story | Starships, Bare Pi, Deleting 10,000 Lines, and Fill-in-the-Blank
Overnight, GPT turned a straightforward requirement into a sprawling "starship" and even considered patching the OS kernel when barred from forking a dependency. By contrast, a stripped-down Pi with just Bash and subagents, paired with "turn it into fill-in-the-blank" interface constraints, brought engineering back under control. [Read the full story: 16 | Starships, Bare Pi & Fill-in-the-Blank →](/en/stories/16-starship-and-fill-in-blank)
:::

## First-Generation Add-Ons: Coach Mode, Monitor Loop, and Arch / PM / Audit

Dumping raw execution traces onto developers only shifts machine context bloat onto human reading bandwidth. Between May and July 2026, community builders pieced together three workable external synchronization patterns.

### Coach Mode (PR #159): Embedding Comprehension Gates into Planning

On May 12, 2026, the group drew a crisp distinction:

> **Agent Harness makes AI more capable; Human Harness makes humans more accountable.**

Framing this as **HAD (Human Aided Design)** alongside **hierarchical sampling quizzes**, mechanical compiler and test checks never interrupt the developer; only high-risk architectural forks trigger comprehension gates.

Asking "Approve?" after generating a multi-thousand-word plan invites skimming. On May 13, I opened `PolyArch/humanize` **PR #159** (merged into `dev` June 13 as `gen-plan --coach`), inserting four gates (**after initial analysis**, **after candidate plan**, **after convergence rounds**, and **before final write**) requiring developers to restate 3 to 5 core decisions in their own words across **Memory**, **Self-check**, and **Education** modes.

![Human Harness and Coach Mode planning comprehension gates](/figures/07-coach-mode.svg)

*Figure 5-1: Coach Mode (`gen-plan --coach`) embeds Memory, Self-check, and Education comprehension gates at four stages of plan expansion, ensuring human and agent understanding stay aligned before moving to the next layer.*

To ground those gates in source-code facts, I paired Coach Mode with five open-source mapping tools: **`Repomix`** (`yamadashy/repomix`) for token-bounded snapshots, **`Understand Anything`** (`Egonex-AI/Understand-Anything`) and **`GitDiagram`** (`ahmedkhaleel2004/gitdiagram`) for interactive dependency maps, **`codebase-memory-mcp`** (`DeusData/codebase-memory-mcp`) for Tree-sitter/LSP call-graph and diff-impact queries, and **`mattpocock/skills`** (`grill-me`, `grill-with-docs`, `teach`, `improve-codebase-architecture`) to persist glossary and ADR decisions.

```mermaid
flowchart TD
    A["1. Repomix: Bound reading scope & token budget"] --> B["2. Understand Anything / GitDiagram & codebase-memory-mcp: Build architecture map & structural facts"]
    B --> C["3. grill-me / grill-with-docs: Interrogate decisions into CONTEXT.md & ADRs"]
    C --> D["4. gen-plan --coach: Recall / self-check / teach gates"]
    D --> E["5. teach: Persist modular learning records"]
    E --> F["6. Humanize RLCR / Flow: Automated execution & verification"]
```

### Monitor Loop (`monitor-codex-goal`): An External Clock Against Rabbit Holes

To stop Codex `/goal` sessions from spending six hours in edge-case rabbit holes without errors or progress, Sihao Liu wired up **Monitor Loop** on June 6 (open-sourced June 17 in `SihaoLiu/skills` as **`monitor-codex-goal`**, joined June 23 by `watch-codex-goal`): an independent **Claude Code** `/loop 1h` session inspects transcripts and diffs hourly, routes Steer Prompts to mobile **Remote Control** for directional approval, and injects approved guidance over **tmux**. Heterogeneous progress-only oversight, an uncompressed hourly clock ("feeling the pain of time passing" past hour 5 or upon spotting stubs/fake data), and mostly silent tiered phone approvals let one developer supervise **ten** concurrent long runs from a phone.

![Monitor Loop long-horizon supervision and mobile approval loop](/figures/10-monitor-loop.svg)

*Figure 5-2: Workers execute continuously while an independent heterogeneous monitor tracks real wall-clock time to detect drift, routing directional and strategic approvals to the human's phone.*

::: info Community Story | Supervising Ten Monitor Loops from a Phone
Manually watching three `/goal` sessions used to leave developers dizzy from switching threads. Turning Claude `/loop` into an hourly external clock for Codex `/goal` and routing approvals to mobile Remote Control let one developer steadily supervise ten long-horizon runs while out grabbing coffee. [Read the full story: 10 | Ten Monitor Loops on One Phone →](/en/stories/10-ten-monitor-loops)
:::

### Arch / PM / Audit Three-Session Collaboration and Graph Engineering

From July 18 to 25, three-pane `tmux` **Arch / PM / Audit** setups (`graph engineering`) separated design authority (**Arch**, holding ~95% of human interaction over SSOT meeting notes), isolated worktree dispatch (**PM + `/goal`**, skipping ambiguous slices rather than guessing), and trace auditing (**Audit**, flagging meeting defects from PM JSONL logs), routing design/review to GPT and cost-effective builds to Claude, Kimi K3 (~40% of Claude's unit cost density in personal `ai-usage` snapshots), and GLM.

![Arch, PM, Audit, and subagent collaboration workflow](/figures/12-arch-pm-audit.svg)

*Figure 5-3: The Arch / PM / Audit topology and cross-model routing workflow documented on July 25, 2026 (`work-audit.md` captures "meeting defects," and `Sub-Reviewer` nodes represent review subagents under PM).*

::: info Community Story | The Arch, PM, and Audit All-Hands Meeting
Three tmux panes ran Arch, PM, and Audit side by side: the human spent 95% of their time authoring meeting notes with Arch, PM picked crisp slices to dispatch to K3 builders, and Audit combed through PM's JSONL logs every day to catch shortcuts and skipped specs. [Read the full story: 15 | Arch, PM & Audit in Council →](/en/stories/15-arch-pm-audit-meeting)
:::

## Native Humanize 2.0 Primitive: Outworlder (First-Class Human Node)

Because external `tmux` injection and notification glue remained fragile, Zijian Zhang introduced **`Outworlder`** in `humanfia/humanize` `v0.3.0` (November 2026), making the human a **first-class node** inside Flows:

- **Isomorphic async API**: declare `human: Outworlder` in `AgentCollection` (bound to the operator, never assigned `-a`), calling `await human.spawn()` and `await human.run(...)` across Desktop, `hmz web`, or TUI with optional single-terminal Claim locking;
- **Strongly-typed form validation**: passing a Pydantic `BaseModel` as `output_schema` renders a single validated form on the frontend;
- **Rich context blocks & non-blocking updates**: attach `Markdown`, `Code`, `Diff`, `Table`, `Image` (≤4 MiB), `Json`, and `Chart` (Vega-Lite), or push non-blocking updates via `await human.show(...)`;
- **Safe unattended fallback (`human.away`)**: in CI, `hmz exec`, or `/afk`, plain prompts return `""`, fully defaulted schemas return safe defaults, and missing defaults raise `OutworlderAway`;
- **Multi-role & nested interception**: declare distinct `architect` / `approver` roles or intercept routine child confirmations via `Outworlder.new()`.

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

Defaulting `ArchReview.keep` to `False` lets interactive runs sign off cleanly while unattended overnight `hmz exec` runs automatically block unreviewed architectural mutations.

## Ai-chan (Operator Agent) and Systems Engineering Practice

While `Outworlder` gates **bottom-up** synchronous approvals, **`Ai-chan`** handles **top-down** natural-language inspection and steering across concurrent Epics under immutable per-session security settings:

| Configuration Axis | Allowed Values | Default | Safety Boundary |
| --- | --- | --- | --- |
| **Nous** | Any concrete or Virtual Nous | Last-used Nous | Selects operator model and harness |
| **Preset** | **`Read only`** (`read-only`) / **`Full access`** (`danger-full-access`) | **`Read only`** | Strictly read-only unless write control is explicitly enabled |
| **Scope** | **`Daemon`** / **`Workspace`** / **`Epic`** | Current Epic → Workspace → Daemon | Out-of-scope calls are rejected immediately by the Daemon |

```sh
hmz ai new "Which epics failed today, and why did they stop?" \
  --nous claude/claude-opus-5:high --wait
hmz ai say 3 "Summarize the last diff of the second failed epic."
hmz ai new "Restart the stuck benchmark epic with a 2h budget" \
  -w ~/machina --preset danger-full-access --wait
```

![Dual human-agent control loop with Outworlder and Ai-chan](/figures/05-outworlder-aichan-loop.svg)

*Figure 5-4: Humanize 2.0's dual human-agent control loop: `Outworlder` serves as the bottom-up synchronous decision gate, while `Ai-chan` serves as the asynchronous operator agent constrained by daemon permissions and three-tier scopes.*

For OS kernels, binary translators (`tcg-rs` / `Machina`), and full-system simulators (`cosim-gpu`) lacking a single scalar benchmark, my daily workflow converged onto a **four-step practice**:

```mermaid
flowchart TD
    S1["1. Outer Agent customizes Flame-Chase variant: Embed build, lint & invariant assertions"] --> S2["2. Parallel skeleton exploration: Generate candidate architectures in isolated worktrees"]
    S2 --> S3["3. Human git diff selection: Review diffs manually and reject over-engineered drafts"]
    S3 --> S4["4. Deep Flame-Chase iteration: Lock skeleton & contracts, then run long-horizon implementation"]
```

1. **Customize a gated Flame-Chase variant** embedding deterministic build and invariant checks;
2. **Explore candidate skeletons in parallel** across isolated worktrees;
3. **Select the cleanest baseline skeleton via manual `git diff`** (eliminating "starship" abstractions via `Outworlder`);
4. **Lock contracts and run deep Flame-Chase** supervised through `Ai-chan`.

The closer software sits to OS kernels and core infrastructure, the tighter agents must be restricted from rewriting architectural skeletons.

## Accountability Boundaries and the Collaboration Efficiency Curve

Echoing late-July Lean 4 discussions (**"If the type checker passes, it passes; top-level theorems remain the human's responsibility"**), production accountability splits across three non-delegable chains:

| Accountability Chain | Owned by Automation & Agents | Owned by Engineers |
| --- | --- | --- |
| **Goal Accountability** | Task decomposition, dependency scheduling, sustained execution | Real requirements, top-level specifications, non-goals, priorities |
| **Quality Accountability** | Builds, tests, benchmarks, entropy checks, independent review | Architectural soundness, interface compatibility, maintenance cost |
| **Trust & Recovery Accountability** | JSONL traces, Fence sandboxing, Git checkpoints | High-risk permissions, external source verification, releases & rollbacks |

![Conceptual collaboration efficiency curve with agent adoption](/figures/11-efficiency-curve.svg)

*Figure 5-5: Conceptual collaboration efficiency curve after adopting coding agents: following an initial spike, rework, over-engineering, and cognitive debt pull end-to-end throughput into a trough; effective output rises again only after adding proper harnesses, accountability boundaries, and human-agent collaboration primitives.*

After an initial single-task speed spike, unguarded branch proliferation pulls throughput into a cognitive-debt trough until task-matched Flows, `Fence` isolation, `Outworlder` gates, and `Ai-chan` supervision restore compounding effective output, tracked via accepted changes per human-hour, first-pass rate, rework rounds, drift-detection latency, and approval-wait ratio.

Scaling this human-anchored loop from a handful of sessions to hundreds or thousands of concurrent agents across remote clusters leads directly into [Chapter 6 | Humanize NEXT](/en/chapters/06-humanize-next).

::: details Sources & Further Reading
- **Terminology & add-on timeline**: "Human cognitive synchronization load" synthesizes May–July 2026 community discussions. Coach Mode ([PR #159](https://github.com/PolyArch/humanize/pull/159)) opened 2026-05-13 and merged to `dev` 06-13; Monitor Loop began 06-06 and open-sourced 06-17 in [`SihaoLiu/skills/monitor-codex-goal`](https://github.com/SihaoLiu/skills/tree/ec9cd9e2733f28d93bbf66c37ef58722cf6390ce/monitor-codex-goal).
- **Three-session & primitive verification**: Arch / PM / Audit logged 2026-07-18 and 07-25 (`work-audit.md` and `Sub-Reviewer` in Figure 5-3 correspond to "meeting defects" and 3–10 subagents per main session). `Outworlder` and `Ai-chan` verified against `humanfia/humanize` `v0.3.0` docs and the 2026-11-13 MFCP talk.
- **Efficiency curve boundary**: Qualitative methodological model pending cross-project standardized longitudinal calibration.
- **Further reading**: Stories [08](/en/stories/08-when-ai-vanishes), [10](/en/stories/10-ten-monitor-loops), [15](/en/stories/15-arch-pm-audit-meeting), [16](/en/stories/16-starship-and-fill-in-blank), and [18](/en/stories/18-outworlder-and-mfcp); [Appendix A | Papers & Repo Index](/en/appendix/a-resources) and [Appendix B | Sources & Errata](/en/appendix/b-errata-and-archive).
:::
