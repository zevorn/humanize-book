# Humanize 2.0 Runtime

Created on July 24, 2026 after retiring custom DSLs and terminal forks, [humanfia/humanize](https://github.com/humanfia/humanize) (`hmz`, Apache-2.0) established a lean, modular runtime led by Zijian Zhang alongside Sihao Liu, Ligeng Zhu, and community contributors. Steady autumn releases (`v0.1.0` on October 10, `v0.2.0` on October 17, and `v0.3.0` on November 22) delivered `Outworlder`, `Ai-chan`, the shared `Service` layer, and web and desktop interfaces.

## Layered Architecture and the Black-Box Native CLI Principle

Humanize 2.0 separates long-horizon coding execution across four cleanly bounded layers:

1. **Model Layer**: supplies reasoning and tokens across OpenAI (`GPT-6 Astra`, `GPT-5.6 Sol`), Anthropic (`Claude Fable 5.1`, `Claude Opus 5`), and models such as `Kimi K3`, `DeepSeek-V4 Pro`, and `GLM-5.3` via official endpoints, OpenRouter, or LiteLLM.
2. **Harness & Flow Runtime Layer (`hmz`)**: loads native async Python Flows from `Flowverse` or local directories; a per-user background `Daemon` enforces `Epic` lifecycles, hard budgets, model routing, and failovers while scheduling black-box coding nodes and routing critical forks to humans.
3. **Environment Layer**: hosts working directories and compute targets across local paths, Git worktrees, `SSH` servers, `Docker`, `Docker Swarm`, `Apple container`, and `Slurm` clusters, paired with OS-level `Fence` sandboxes and `CogAnchor` remote execution mapping to decouple where the harness runs from where code executes (detailed in [Chapter 6](/en/chapters/06-humanize-next)).
4. **Service Layer**: extracted as a fourth layer in mid-November to eliminate hundred-way redundant builds and CI throttling, providing cross-environment commit-cached CI results and shared heavy build services such as `lake` (production context in [Chapter 9](/en/chapters/09-economics-infra-and-topologies)).

![Humanize 2.0 layered architecture and core glossary diagram](/figures/03-hmz-architecture.svg)

*Figure 3-1: Four frontends connect to one unified Daemon, dispatching native async Python Flows across 13 native CLIs (or official app servers), six execution runtimes, and the shared build/CI Service Layer.*

Unlike frameworks that re-implement file editing and shell loops over raw model APIs, Humanize 2.0 **treats every vendor's native agent CLI (or official service endpoint such as `codex app server`) strictly as a black-box node** for three practical reasons:

- **Preserving vendor joint post-training**: Anthropic and OpenAI co-train tool formats, diff patching, and context compaction tightly with Claude Code and Codex; identical model weights run substantially more reliably inside their native toolchains than inside generic third-party loops.
- **Eliminating compatibility churn**: vendor APIs, reasoning flags, and prompt-caching rules shift every few weeks; delegating low-level tool loops frees engineering focus for cross-session, cross-model Flow design.
- **Staying cleanly inside account compliance**: invoking locally authenticated official tools without custodying API keys or proxying OAuth avoids anti-abuse bans by construction.

## Core Glossary

Ten consistently defined concepts unify behavior across the desktop app, web UI, terminal TUI, and headless CLI:

| Concept | Definition & Engineering Role |
| --- | --- |
| **Flow** | A native async Python program governing who to ask, in what order, and when to stop. **`hmz` bundles zero Flows**; install from Flowverse or place under `.hmz/flows/` as `@local/<flow>`. |
| **Flowverse** | Git-hosted manifest index (`humanfia/flowverse`, created 2026-08-12) pinning each semantic version via `flow.yaml` to an exact source `commit` hash without storing Flow source code. |
| **Epic** | One complete Flow run governed by mandatory hard budgets (duration, cost, or output tokens). Finished `Epic`s seal read-only; resumable Flows launch a new `Epic` from checkpoints (unbudgeted single-agent chats are `Chat`s). |
| **Nous** | Four-tuple reasoning descriptor `HARNESS[@ACCOUNT]/MODEL[:EFFORT]` (e.g., `claude@work/claude-opus-5:high`). **Virtual Nous** wraps retry graphs, weighted load balancing, and cross-CLI failover behind an alias like `careful`. |
| **Environment** | Working directory where a turn edits code and runs commands, mapped locally or remotely via `-e ROLE=BACKEND[@RUNTIME][/WORKDIR]`. |
| **Runtime** | Pre-checked compute target spanning `This machine`, `SSH`, `Docker`, `Docker Swarm`, `Apple container`, and `Slurm`, with per-role CPU, GPU, and RAM quotas. |
| **Daemon** | Single background process per user per host supervising all `Epic`s and `Chat`s independently of open UI windows. |
| **Outworlder** | Declares the human as a first-class Flow role receiving rich `Markdown`, `Diff`, `Table`, `Image`, and `Chart` blocks alongside validated Pydantic `output_schema` forms, degrading safely via `away` defaults in unattended runs (see [Chapter 5](/en/chapters/05-human-in-the-loop)). |
| **Ai-chan** | Built-in Operator Agent on the `Daemon` for querying trajectories or steering runs in natural language under locked `Read only` / `Full access` presets and three-tier scopes (see [Chapter 5](/en/chapters/05-human-in-the-loop)). |
| **Four Frontends** | Terminal TUI (`hmz`), **Humanize Desktop**, browser UI (`hmz web`), and headless CLI (`hmz exec` / `hmz ai`), all attachable simultaneously to live `Epic`s. |

Decoupling **logical roles from `Nous`** absorbs mid-run 429 rate limits and outages without editing Flow code:

```sh
hmz nous list --concrete
hmz nous set claude/claude-opus-5:high --tries 3 --timeout 600
hmz nous set careful --graph codex/gpt-5.6-sol --graph claude/claude-opus-5:high

# Run RLAR (Ralph Loop with Agent Review, generalizing RLCR to any Nous reviewer)
hmz exec -f rlar \
  -a actor=careful,reviewer=claude/claude-opus-5:high \
  -p budget.cost=5 \
  "Add a discount code to checkout"
```

(The `hmz nous` subcommand is not in the `v0.3.0` release yet; it needs a newer build from `main`.)

When `codex` hits rate limits, the Daemon backs off and fails over to `claude` automatically with full audit logging. Restricted roles execute inside OS-level `Fence` sandboxes, while concurrent background `Epic`s can be inspected anytime via `hmz ai new "Which epics failed today?" --wait`.

## From 118 Glue Files Down to 7

Porting the exact same Humanize 1.0 pipeline from legacy shell hooks to native async Python illustrates the concrete reduction in complexity:

| Dimension | Legacy `PolyArch/humanize` | New `humanfia/humanize1-flow` |
| --- | --- | --- |
| Total files | **118 files** | **7 files** (**94%** reduction) |
| Breakdown | 14 hooks, 22 scripts, 64 prompt templates, 6 skills, 5 commands, 4 agent configs, 2 config files | **1 Python Flow file + 6 prompt templates** |
| Representative script size | `setup-rlcr-loop.sh` (**1,541 lines**), `loop-codex-stop-hook.sh` (**2,221 lines**) | All orchestration, round tracking, and gating in one async Python file |
| Interception & state wiring | `bash` + `jq` + JSON state files + regex scraping + env vars + signals | Native Python APIs such as `builder.on_permission_request(guard)` |

Legacy multi-thousand-line shell hooks routinely hung at 3 a.m. over subtle quote escapes, macOS/Linux flag differences, or missed child signals. Consolidating `gen-idea`, `gen-plan`, and `rlcr` into **1 Python Flow plus 6 prompt templates** turned workflow logic back into ordinary readable Python, cutting comprehension time from half a day to ten minutes.

![Architectural subtraction from 118 glue files down to 7](/figures/03-118-to-7.svg)

*Figure 3-2: Dropping cross-process shell glue for native async Python orchestration cut the exact same Humanize 1.0 workflow from 118 files down to 7.*

::: info Community Story | Cutting 118 Glue Files to 7: The 2.0 Pivot and the 864-Cycle Leaderboard Night
Archiving `oh-my-humanize` and collapsing thousands of lines of shell scripts into 7 files dramatically accelerated experimental turnaround. Riding the new runtime, community members drove Anthropic's performance challenge down to 864 cycles, taking 5 of the 9 tied first-place slots on `vliw-challenge`. [Read the full story: 17 | 118 Files to 7 & 864 Cycles Night →](/en/stories/17-from-118-to-7-and-864-cycles)
:::

## From Installation to Custom Python Flows

### Install, Reuse Native Logins, and Enforce Hard Budgets

Install via `uv tool install hmz` (or `uv tool install 'hmz[all]'` with `dsh`, `kimi`, and LiteLLM extras), or download **Humanize Desktop**. As of `v0.3.0`, `hmz` natively drives **13 coding CLIs** (`claude`, `codex`, `cursor-agent`, `agy`, `grok`, `kimi`, `qwen`, `opencode`, `dsh`, `mimo`, `mcode`, `pi`, `omp`) using existing local terminal logins. Every interactive or headless `Epic` requires explicit budget guardrails (`budget.duration`, `budget.cost`, or `budget.output_tokens`):

```sh
hmz exec -f ralph_loop \
  -a agent=claude/claude-opus-5:high \
  -p budget.duration=2h,budget.cost=10 \
  -e workspace=ssh@gpu-box \
  "$(cat TASK.md)"
```

In GitHub Actions or internal CI, runners install `hmz` and target CLIs, inject secrets, execute budgeted `hmz exec`, and open a Pull Request into merge gates.

### Reuse the Commit-Pinned `Flowverse` Ecosystem

Reusable official and community Flows are indexed in [humanfia/flowverse](https://github.com/humanfia/flowverse):

| Category | Representative Flows | Core Mechanism |
| --- | --- | --- |
| **Official base Flows** | `ralph_loop`, `stateful_ralph`, `continue_loop`, `goal`, `flame_chase`, `rlar` | Fresh-context loops, stateful loops, continuous resume, heterogeneous relays, and agent review |
| **Humanize 1 three-stage** | `humanize1:gen-idea`, `humanize1:gen-plan`, `humanize1:rlcr` | Three standalone 2.0 Flows exchanging drafts and plans via workspace files |
| **Flame-Chase variants** | `agent_cleanup_ralph_loop`, `agent_cleanup_flame_chase`, `fixed_interrupt`, `parallel_git_pr`, `parallel` | Periodic cleanup, timed context-reset interrupts, and benchmark-gated parallel Git PR merges |
| **Meta-Flow & math proving** | `aot`, `recursive_lean_prover` | Meta-workflow authoring/testing new Flows; recursive Lean theorem planning and proof auditing |

Following `winget-pkgs` governance, each immutable `flow.yaml` locks a semantic version to an exact source `commit` SHA (e.g., `recursive_lean_prover 0.1.0` pinned to `6cfb688a...`), and workflows can also be invoked directly without prior installation via `git+https://github.com/humanfia/humanize1-flow@v0.2.0#humanize1:gen-idea`.

### Custom Async Python Flows and In-Process Enterprise Integration

Dropping `.hmz/flows/twice/__init__.py` into a repository defines a typed, hot-detected `@local/twice` workflow in roughly twenty-five lines of standard Python:

```python
from hmz.flows import (
    Agent,
    AgentCollection,
    EnvCollection,
    FlowContext,
    FlowParams,
    LocalEnv,
    flow,
)


class Params(FlowParams):
    rounds: int = 2


class Agents(AgentCollection):
    builder: Agent


class Envs(EnvCollection):
    workspace: LocalEnv


@flow(agents=Agents, envs=Envs, params=Params)
async def twice(
    task: str, *, agents: Agents, envs: Envs, params: Params, ctx: FlowContext
) -> None:
    builder, workspace = agents["builder"], envs["workspace"]
    session = await builder.spawn()
    await builder.run(task, session=session, env=workspace)
    for _ in range(params.rounds):
        await builder.run(
            "Review your changes, check edge cases, run tests, and fix any issues.",
            session=session,
            env=workspace,
        )
```

Pydantic validates `-p rounds=3` before launch, catching typos like `-p round=3` before a single token is spent. As Zijian Zhang highlighted during the November 13 MFCP Q&A with Kai Liu, because a Flow is simply a Python module, enterprise teams can `import` internal MySQL drivers, SDKs, and review controllers directly alongside `Agent` and `Outworlder` calls without standing up external glue services.

## Frontier Field Results (June to November 2026)

Between June and November 2026, the cross-institutional Humanfia team led by Ligeng Zhu and Sihao Liu (around ten core contributors including Zijian Zhang) used this unified runtime to post verified results across four frontier domains:

| Domain | Representative Projects / Papers | Verified Core Results |
| --- | --- | --- |
| **Mathematics & Formal Proofs** | `HOA`, `Humanize-Prover`, `arXiv:2610.13897` | **Lean-Eval** #1 at 266/304 (30 first solves on `LeanEval v1`; 170/171 on Archive); **PutnamBench** 100% (672/672, tied #1); **IMO 2026** 6/6; formalized **Hamilton-Perelman Geometrization**; first formalization of **4D Kakeya** among 8 OpenAI challenges |
| **Science Olympiads & Reasoning** | `HOA` (`arXiv:2610.13632`) | **IOI 2026** 6/6 (Codeforces); **IPhO 2026** theory 23/23 (41 sub-parts zero-`sorry`); **IChO 2026** 68/68 formalized; **IBO 2024** 100/100 (400 verdicts); Quantum Algorithms & Info Theory **100%**; **Physics Cup 80%**, **HLE 63%**, **SuperChem 62.4%** |
| **Kernels & Systems Performance** | `KDA`, `QDA` (`arXiv:2611.23388`) | **MLSys 2026 FlashInfer** beat human SOTA across all tracks (Full-Agent: #1 MoE, #2 DSA, #3 GDN); #1 **SOLExecBench L1** (**71 top kernels**); **MSA Prefill 14×**, **VAE decode 2.7×**; **40+ SGLang kernels** & **cuDNN** bug fix; open-sourced **QDA** quantization designer (Nov 18) |
| **Machine Learning Engineering** | `HMA` (`arXiv:2610.13494`) | **MLE-bench** (75 tasks, 6h): **78.2% medal rate** (#1 of 5 systems) and **53.8% gold rate**, beating the human competitor median on **90.7%** of tasks; predecessor placed **top 5 three times** across **39 live Kaggle competitions** |

Four cross-cutting lessons stand out across these domains:

**First, deterministic kernel verification eliminates proof hallucination and shifts competition to unit cost.** Pairing Lean 4 kernel checks with Comparator and the automated Lean proof-auditing tool `AXLE` kept multi-day loops rock-solid; once four teams tied at 672/672 on PutnamBench, competition moved to cost per proof (Humanfia averaged ~$44.50/problem while cheaper model mixes cut cost by an order of magnitude), elevating token efficiency to a primary Flow metric.

**Second, dual-stage independent review closes single-session slackness.** On IChO 2026's 68 theory sub-questions, native `/goal` passed only 32 (`GPT-5.6 Sol`) and 31 (`Kimi K3`); gated by formalization alignment and proof review inside a Humanize Flow, both reached **68/68** with zero weight changes.

**Third, hardware-in-the-loop optimization scales from contests into production inference engines and quantization search.** `KDA` reached up to 2.96× geomean speedup on Kimi Delta Attention, landed upstream SGLang kernels (`#36865` lifting Qwen3.5-4B throughput +8.73%; `#36845` fixing silent long-context errors with a 2.07× speedup under `KernelBackend.KDA`), and inspired [humanfia/qda](https://github.com/humanfia/qda) for 3/4-bit quantization, beating top public recipes by +0.9 to +2.2 points across four reasoning models (98.3% FP8 retention on GLM-5.3-Flash NVFP4) while building GPTQ 2.95× to 10.69× faster than `llm-compressor 0.15` for stock `vLLM` and `llama.cpp`.

**Fourth, persisting workspace artifacts while wiping stale chat context outperforms marathon single sessions.** Capping each alternating model turn at 5 valid submissions before resetting context enabled `HMA` to reach its **78.2%** medal rate well ahead of 6-hour solo runs.

Whether these domain wins reflect generalizable quantitative laws is the subject of [Chapter 4 | Flow Science](/en/chapters/04-flow-science).

::: details Sources & Further Reading
1. **Release timeline**: `humanfia/humanize` created 2026-07-24 (`v0.1.0` 10-10, `v0.2.0` 10-17, `v0.3.0` 11-22); `humanfia/flowverse` created 2026-08-12; `humanfia/qda` open-sourced 2026-11-18.
2. **Evaluation notes**: Science Olympiad results were evaluated against official rubrics, Lean 4 kernels, or Codeforces (IOI 2026) rather than on-site juries; `Lean-Eval` split into `LeanEval v1` (30 first solves, #1) and `Archive` (170/171) in August 2026 before reaching 266/304 cumulatively; PutnamBench 672/672 (`lean-wsolution`) merged via `trishullab/PutnamBench#350` (2026-09-01); `HMA` results from `arXiv:2610.13494`; SGLang kernels totaled 6 merged PRs by Oct 1 and 40+ optimized kernels by Nov 13.
3. **References**: Verified against `humanfia/humanize/docs/` user guides, [Appendix A | Papers & Repo Index](/en/appendix/a-resources), and [Appendix B | Sources & Errata](/en/appendix/b-errata-and-archive).
:::
