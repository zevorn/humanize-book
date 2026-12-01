# Humanize 2.0 Runtime

After dropping both custom DSLs and a custom terminal agent, [humanfia/humanize](https://github.com/humanfia/humanize) (CLI binary `hmz`, Apache-2.0), created on July 24, 2026, took a disciplined, restrained engineering path. Zijian Zhang led core implementation alongside Sihao Liu, Ligeng Zhu, and community contributors. Releases landed at a steady cadence: `v0.1.0` on October 10, `v0.2.0` on October 17, and `v0.3.0` on November 22, rounding out `Outworlder`, `Ai-chan`, and the web and desktop frontends.

## Three-Layer Architecture and the Black-Box Native CLI Principle

Structurally, Humanize 2.0 splits any complex long-horizon coding run into three clean layers with distinct responsibilities:

1. **Model Layer**: supplies underlying reasoning and tokens, spanning OpenAI (`GPT-6 Astra`, `GPT-5.6 Sol`), Anthropic (`Claude Fable 5.1`, `Claude Opus 5`), and models such as `Kimi K3`, `DeepSeek-V4 Pro`, and `GLM-5.3` wired through official endpoints, OpenRouter, or LiteLLM.
2. **Harness & Flow Runtime Layer (`hmz`)**: loads native async Python Flows from `Flowverse` or local directories; a per-user local `Daemon` manages each `Epic`'s lifecycle, budget guardrails, model routing, and failovers, orchestrates individual agent CLI nodes from the outside, and brings humans back into the loop at key decision points.
3. **Environment Layer**: the directories and compute targets where agents actually read and edit files, compile code, and run tests, covering local directories, Git worktrees, `SSH` hosts, `Docker` containers, `Docker Swarm`, `Apple container`, and `Slurm` clusters. Paired with OS-level `Fence` sandboxing (`Landlock + seccomp` or `bubblewrap` on Linux; `Seatbelt` on macOS) and `CogAnchor` remote execution mapping, "where the harness runs" stays cleanly decoupled from "where the code runs."

![Humanize 2.0 three-layer architecture and core glossary diagram](/figures/03-hmz-architecture.svg)

*Figure 3-1: Four frontend surfaces connect to a unified Daemon, where the `hmz` runtime dispatches native async Python Flows onto 13 native CLIs across local, remote, and containerized environments.*

Compared with most multi-agent frameworks on the market, Humanize 2.0 makes one defining trade-off: **never re-implement the low-level tool-calling loop; treat every vendor's native agent CLI strictly as a black-box node.**

Plenty of frameworks call raw LLM APIs directly and rebuild file editors, patch appliers, bash runners, context compaction, and command approvals from scratch. After stepping on those rakes twice in `h2-dev` and `oh-my-humanize`, we did the engineering math and found three concrete reasons to stick with native CLIs:

- **Preserve vendor joint-training stability**: Anthropic post-trains specifically around Claude Code's tool schema, thinking cadence, and context management; OpenAI tunes patch application, sandboxing, and multi-turn continuation specifically around Codex CLI. The exact same weights consistently run far more reliably inside their vendor's official CLI than inside a generic third-party tool loop.
- **Avoid endless compatibility-layer churn**: model APIs, reasoning parameters, and prompt-caching rules shift every few weeks. Maintaining a full low-level loop outside the lab traps you in perpetual compatibility fixes instead of studying cross-session, cross-model, cross-environment orchestration and Flow dynamics.
- **Stay cleanly inside account compliance boundaries**: launching already-authenticated local official CLIs without storing API keys or running OAuth reverse proxies avoids vendor anti-abuse triggers and account bans from day one.

Once each individual agent CLI sits behind a black-box boundary, Humanize 2.0's own job becomes crystal clear: expose clean async Python orchestration primitives upward, and nail environment isolation, permission enforcement, rate-limit failover, and observability downward.

## Core Glossary

To keep behavior identical across every entry point, `hmz` ties the whole system together with ten well-defined concepts. Whether you work in the desktop app, browser, terminal TUI, or headless CLI, every term means the exact same thing:

| Concept | Definition & Engineering Role |
| --- | --- |
| **Flow** | A native async Python program specifying who to ask, in what order, and when to stop. **`hmz` ships with zero bundled Flows**; install them on demand from Flowverse or drop them under `.hmz/flows/` and invoke them as `@local/<flow>`. |
| **Flowverse** | A Git-hosted Flow manifest index (official index: `humanfia/flowverse`, created 2026-08-12). It stores no Flow source code itself; each `flow.yaml` pins a semantic version to an exact source repository `commit` hash for reproducible runs across machines. |
| **Epic** | One complete Flow execution governed by budget guardrails (duration, cost, or output tokens). Finished `Epic`s cannot be reopened; resumable Flows start a fresh `Epic` from the previous checkpoint. (A single-agent conversation without a Flow or budget is called a `Chat`.) |
| **Nous** | The four-part configuration backing an agent's reasoning: `HARNESS[@ACCOUNT]/MODEL[:EFFORT]` (for example `claude@work/claude-opus-5:high`; omitting `@ACCOUNT` reuses your `Local` login, omitting `:EFFORT` uses the default effort tier). Each `Nous` accepts retry counts, backoff delays, and timeouts; a **Virtual Nous** wraps a multi-node retry graph, weighted load balancing (`Shuffle`, `Round robin`, `Least busy`, `Fastest`, `Least used`, `Cheapest`), and cross-model, cross-CLI failover chains behind a short alias like `careful`. |
| **Environment** | The working directory where a turn reads/writes code and runs commands. Defaults to the current project directory, or can target an isolated temporary workspace in Desktop, or map to remote hosts and containers via `-e ROLE=BACKEND[@RUNTIME][/WORKDIR]`. |
| **Runtime** | A saved, pre-checked compute target: local (`This machine`), `SSH` servers, `Docker` containers (ephemeral or attached to an existing container), `Docker Swarm`, `Apple container`, and `Slurm` clusters, with per-role CPU, GPU, and memory quotas. An `Environment` is simply a directory on a `Runtime`. |
| **Daemon** | One background process per user per machine, started automatically to supervise all `Epic`s and `Chat`s. Close your terminal or desktop window, and long-horizon jobs keep running uninterrupted. |
| **Outworlder** | Declares the human as a first-class agent role inside a Flow. It pushes rich context (`Markdown`, `Diff`, `Table`, `Code`, `Image`, `Json`, `Chart`) and renders a Pydantic `output_schema` into one complete form to collect structured decisions; in unattended runs like `hmz exec`, it automatically reports `away` and falls back safely to field defaults (see [Chapter 5](/en/chapters/05-human-in-the-loop)). |
| **Ai-chan** | An Operator Agent attached to the `Daemon`, letting you inspect `Epic` status, read trajectories, or launch, steer, and terminate runs in natural language within granted permissions. Every session locks one of two presets (`Read only` / `Full access`) and one of three scopes (`Daemon` / `Workspace` / `Epic`), enforced call by call inside the Daemon. |
| **Four Frontends** | Four surfaces connected to the same `Daemon`: terminal TUI (`hmz`), desktop app (**Humanize Desktop**), browser UI (`hmz web`), and scriptable CLI (`hmz exec` / `hmz ai`). Multiple frontends can attach to and take over the same live `Epic` simultaneously. |

Separating **Agent Role from Nous** pays off constantly on long runs. Inside a Flow, you only declare logical roles such as `actor` and `reviewer`. Out in the field, vendor endpoints regularly throw 429 rate limits or timeouts; if model choices were hardcoded inside the Flow, recovering would be a chore. With roles decoupled from `Nous`, you wire up a Virtual Nous on the command line without touching a single character of Flow code:

```sh
# Scan models supported by locally installed CLIs and configure retries plus cross-CLI failover
hmz nous list --concrete
hmz nous set claude/claude-opus-5:high --tries 3 --timeout 600
hmz nous set careful --graph codex/gpt-5.6-sol --graph claude/claude-opus-5:high

# Bind logical roles to the Virtual Nous at run time
hmz exec -f rlar \
  -a actor=careful,reviewer=claude/claude-opus-5:high \
  -p budget.cost=5 \
  "Add a discount code to checkout"
```

(The `hmz nous` subcommand is not in the `v0.3.0` release yet; it needs a newer build from `main`.)

With that in place, if Codex hits a rate limit, the Daemon backs off cleanly and, when needed, fails the current turn over to Claude Code while recording every transition in the logs.

Two production details stand out as well. First, sandboxing: any restricted role launches inside an OS-level `Fence` sandbox wrapping its entire process tree (Linux prefers `Landlock + seccomp` and falls back to `bubblewrap`; macOS uses `Seatbelt`). When a Flow sets `network=False` on a role, the local proxy allows only the hosts required for that model and login session; even if the agent tries `curl` to hit external sites or fetch third-party packages, it immediately gets a `403`. Second, multi-job observability: when several `Epic`s run concurrently in the background, you do not need to cycle through terminal panes grepping logs. Pop open `Ai-chan` from the Desktop sidebar, `/ai` in the TUI, or `hmz ai new "Which epics failed today?" --wait` in your shell. Under the default `Read only` preset, she only queries status, reads logs, and summarizes; the Daemon only permits writes like launching, steering, or stopping runs once you explicitly grant `Full access` within a bounded scope.

## From 118 Glue Files Down to 7

How much engineering complexity did moving from plugin shell scripts to a native async Python runtime actually remove? Putting the exact same Humanize 1.0 workflow side by side across the old and new repositories makes the drop unmistakable:

| Dimension | Legacy `PolyArch/humanize` | New `humanfia/humanize1-flow` |
| --- | --- | --- |
| Total files | **118 files** | **7 files** (**94%** reduction) |
| Breakdown | 14 hooks, 22 scripts, 64 prompt templates, 6 skills, 5 commands, 4 agent configs, 2 config files | **1 Python Flow file + 6 prompt templates** |
| Representative script size | `setup-rlcr-loop.sh` (**1,541 lines**), `loop-codex-stop-hook.sh` (**2,221 lines**) | All orchestration, round tracking, and gating consolidated into one async Python file |
| Interception & state wiring | `bash` + `jq` + JSON state files + regex scraping + env vars + cross-process signals | Native Python runtime APIs, e.g. one line `builder.on_permission_request(guard)` replacing an entire shell hook |

Anyone who maintained legacy `PolyArch/humanize` remembers those multi-thousand-line shell scripts vividly. One missing quote escape, one tiny flag difference between macOS and Linux coreutils, or one dropped child-process signal, and an overnight run would silently hang or crash at 3 a.m. Back in May, when I submitted Coach Mode in `PR #159`, just threading state files and exit codes across plan-check layers meant editing half a dozen scripts and prompt templates in lockstep.

Once ported to Humanize 2.0 in `humanfia/humanize1-flow`, the exact same three-stage pipeline (`gen-idea`, `gen-plan`, and `rlcr`) collapsed into **1 Python Flow file plus 6 prompt templates**. Permission interception, round counters, result validation, and stopping logic that used to live inside a 2,200-line shell hook became ordinary Python control flow paired with one-line API hooks like `builder.on_permission_request(guard)`. The code itself is the workflow; time to read and understand a complex Flow dropped from half a day to around ten minutes.

![Architectural subtraction from 118 glue files down to 7](/figures/03-118-to-7.svg)

*Figure 3-2: Dropping cross-process shell glue for native async Python orchestration cut the exact same Humanize 1.0 workflow from 118 files down to 7.*

::: info Community Story | Cutting 118 Glue Files to 7: The 2.0 Pivot and the 864-Cycle Leaderboard Night
Archiving `oh-my-humanize` and collapsing thousands of lines of shell scripts into 7 files dramatically accelerated experimental turnaround. Riding the new runtime, community members drove Anthropic's performance challenge down to 864 cycles, taking 5 of the 9 tied first-place slots on `vliw-challenge`. [Read the full story: Cutting 118 Glue Files to 7: The 2.0 Pivot and the 864-Cycle Leaderboard Night →](/en/stories/17-from-118-to-7-and-864-cycles)
:::

## Five-Step Hands-On Walkthrough

Once the architecture and glossary click, the fastest way to get comfortable with `hmz` is to run it yourself. Going from installation to writing and executing your first custom Flow takes five steps.

### Step 1: Install and Reuse Native Logins

`hmz` is published on PyPI and installs in one `uv` command:

```sh
# Install the core CLI and Daemon
uv tool install hmz

# Optional: include DeepSeek Harness (dsh), Kimi Code (kimi), and LiteLLM backends
uv tool install 'hmz[all]'
```

If you prefer a GUI, download **Humanize Desktop** directly from the GitHub Releases page of `humanfia/humanize`.

As of `v0.3.0`, `hmz` natively drives **13 coding agent CLIs**: `claude`, `codex`, `cursor-agent`, `agy`, `grok`, `kimi`, `qwen`, `opencode`, `dsh`, `mimo`, `mcode`, `pi`, and `omp`. Keep logging into those tools in your terminal the way you already do: the runtime never holds your API keys or intercepts OAuth flows, saving you from copying secrets around and keeping accounts safe from anti-abuse flags.

### Step 2: First Interactive Run and Budget Guardrails

`cd` into any project root and run `hmz` for the terminal TUI, `hmz web` for the browser UI, or open **Humanize Desktop**. All three connect to the same background `Daemon` with consistent forms and controls:

1. Type `/flow` in the terminal and pick an installed workflow (such as `ralph_loop`);
2. Assign a `Nous` to each role declared by the Flow (for example `claude/claude-opus-5:high`);
3. **Set budget guardrails first**, such as a `20m` duration cap and a `$0.50` cost cap. Every `Epic` requires budget parameters; it is the cheapest safety net you can put on autonomous runs;
4. Save, enter your task prompt, and press Enter. The job runs inside the Daemon; press `Ctrl+C` twice anytime to stop it, then inspect workspace changes line by line with `git diff`.

### Step 3: Unattended Runs and CI Integration

When you are ready to run batch ablations, overnight jobs, or CI pipelines, switch to the headless `hmz exec` command:

```sh
hmz exec -f ralph_loop \
  -a agent=claude/claude-opus-5:high \
  -p budget.duration=2h,budget.cost=10 \
  "$(cat TASK.md)"
```

Need the work executed on a remote GPU host or inside a container? Add `-e ROLE=BACKEND[@RUNTIME][/WORKDIR]` (for example `-e workspace=ssh@gpu-box` or `-e workspace=docker@sandbox`). Headless mode slots cleanly into `cron` for scheduled audits and makes it trivial for a local coordinator agent to kick off experiments across multiple machines over SSH. Wiring it into GitHub Actions or internal CI follows four standard steps:

1. Install `hmz` and the target native agent CLI(s) on the CI runner;
2. Inject the required account or API credentials from CI secrets;
3. Execute `hmz exec` with strict duration and cost budgets;
4. Push the resulting branch and open a Pull Request into human or automated merge gates.

### Step 4: Reusing the `Flowverse` Ecosystem

Once writing and testing Flows became cheap, official and community workflows quickly accumulated in [humanfia/flowverse](https://github.com/humanfia/flowverse):

| Category | Representative Flows | Core Mechanism |
| --- | --- | --- |
| **Official base Flows** | `ralph_loop`, `stateful_ralph`, `continue_loop`, `goal`, `flame_chase`, `rlar` | Fresh-context loops, stateful loops, continuous resume, heterogeneous model relays, and independent review |
| **Humanize 1 three-stage** | `humanize1:gen-idea`, `humanize1:gen-plan`, `humanize1:rlcr` | Split into three standalone 2.0 Flows handing drafts and plans across workspace files |
| **Flame-Chase variants** | `agent_cleanup_ralph_loop`, `agent_cleanup_flame_chase`, `fixed_interrupt`, `parallel_git_pr`, `parallel` | Periodic workspace cleanup, fixed-interval forced interrupts to reset context and curb drift, parallel exploration with benchmark-gated Git PR merges |
| **Meta-Flow & math proving** | `aot`, `recursive_lean_prover` | A meta-workflow that writes, smoke-tests, and reviews new Flows; recursive planning, proving, comparison, and auditing of Lean theorems |

For package management, `Flowverse` borrows `winget-pkgs`'s manifest governance model: the index repo holds no Flow source code, only immutable `flow.yaml` files per version pinning each semantic release to an exact source `commit` hash. Updates require publishing a new version rather than mutating historical manifests in place. Here is the real manifest for `recursive_lean_prover`:

```yaml
name: recursive_lean_prover
version: 0.1.0
description: Recursively plan, prove, compare, review and catalogue Lean theorems.
repo: humanfia/recursive-lean-prover-flow
ref: v0.1.0
commit: 6cfb688a5a38b51965b641fed8ad7aa063ae197f
subdir: recursive_lean_prover
license: Apache-2.0
dependencies:
  humanize1: ">=0.1.0,<0.2.0"
```

Open `/flow` → `Install more…` inside `hmz` to browse and install. For a quick trial or exact pinning inside scripts, skip installation altogether and launch straight from a `git+https://...` ref:

```sh
hmz exec \
  -f "git+https://github.com/humanfia/humanize1-flow@v0.2.0#humanize1:gen-idea" \
  -a drafter=claude/claude-opus-5:high \
  -p budget.duration=30m \
  "Design a lock-free ring buffer for the telemetry pipeline"
```

### Step 5: Writing Your Own Flow

To write a custom Flow tailored to your team, create `.hmz/flows/twice/__init__.py` inside your project. These 25-odd lines of plain async Python build `twice`, a complete Flow that implements a task in round one and reviews and fixes it inside the same session in round two:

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


class Agents(AgentCollection):
    builder: Agent


class Envs(EnvCollection):
    workspace: LocalEnv


@flow(agents=Agents, envs=Envs, params=FlowParams)
async def twice(
    task: str, *, agents: Agents, envs: Envs, params: FlowParams, ctx: FlowContext
) -> None:
    """Implement the task, then review and fix it in the same session."""
    builder = agents["builder"]
    workspace = envs["workspace"]
    session = await builder.spawn()
    await builder.run(task, session=session, env=workspace)
    await builder.run(
        "Now review what you just did. Check edge cases, run tests, and fix any issues.",
        session=session,
        env=workspace,
    )
```

Save the file and it goes live immediately with no build step and no Daemon restart; both the CLI and Desktop dropdown pick up `@local/twice` right away:

```sh
hmz exec -f @local/twice \
  -a builder=claude/claude-opus-5:high \
  -p budget.duration=15m \
  "Add exponential backoff to the webhook dispatcher"
```

Want to make the review round count configurable at runtime? Subclass `FlowParams` with typed fields and drop it into a loop:

```python
class Params(FlowParams):
    rounds: int = 2
```

Swap `FlowParams` for `Params` in the decorator and signature, wrap the second call in `for _ in range(params.rounds):`, and pass `-p rounds=3` at launch. One small touch that saves real money: if you typo `-p round=3`, Pydantic catches and rejects it before the job ever starts, so you never burn budget on misconfigured runs. Alongside duration and cost, budget guardrails also enforce exact output-token caps (such as `-p budget.output_tokens=20000`), which is handy for automated regression suites and batch cost control.

As for enterprise integration, during the November 13 MFCP session, Kai Liu raised a question many engineering teams hit immediately: "We already have a deterministic code-review controller wired into internal databases and APIs. If we move to Humanize, do we have to stand up another glue service around it?" Zijian Zhang's answer was direct: **a Flow is just a regular Python file.** `import` your MySQL driver, internal SDK, or enterprise API client and call them as usual; agent sessions and environments are ordinary `async` calls right beside them, so the whole review pipeline lives inside one Flow. Conversely, whenever a commit or architectural fork needs a human engineer to sign off, simply add `human: Outworlder` to `AgentCollection` and push `git diff` via `Diff(patch=...)` alongside a test-results table, without jumping out to a separate approval system.

## Frontier Field Results (June to November 2026)

Once building, modifying, and validating a Flow got cheap, the cross-institutional Humanfia team led by Ligeng Zhu and Sihao Liu (around ten core contributors including Zijian Zhang) used this same runtime platform over five months (June through November 2026) to post concrete results across four frontier domains:

| Domain | Representative Projects / Papers | Verified Core Results |
| --- | --- | --- |
| **Mathematics & Formal Proofs** | `HOA`, `Humanize-Prover`, `arXiv:2610.13897` | **Lean-Eval** #1 at 266/304 (30 first solves on `LeanEval v1` for #1; 170/171 on Archive); **PutnamBench** 100% solved (672/672, tied #1 officially); **IMO 2026** perfect 6/6; formalized the **Hamilton-Perelman Geometrization Conjecture** proof; first formalization of the **4D Kakeya Conjecture** among 8 OpenAI challenge problems |
| **Science Olympiads & Reasoning** | `HOA` (`arXiv:2610.13632`) | **IOI 2026** perfect 6/6 (evaluated on Codeforces); **IPhO 2026** theory 23/23 (30.00/30.00, 41 sub-parts formalized with zero `sorry`); **IChO 2026** all 68 sub-questions formalized (68/68); **IBO 2024** perfect theory score (100 questions / 400 verdicts all correct); Quantum Algorithms & Quantum Information Theory both **100%**; **Physics Cup 80%**, **HLE 63%**, **SuperChem 62.4%** |
| **Kernels & Systems Performance** | `KDA`, `QDA` (`arXiv:2611.23388`) | **MLSys 2026 FlashInfer** beat human SOTA across all tracks (Full-Agent track: #1 MoE, #2 DSA, #3 GDN); #1 on **SOLExecBench L1** with **71 leaderboard-topping kernels**; **MSA Prefill** up to **14×** speedup, **VAE decode 2.7×**; optimized **40+ SGLang kernels** and fixed a subtle **cuDNN** bug; open-sourced **QDA** LLM quantization recipe designer on November 18 |
| **Machine Learning Engineering** | `HMA` (`arXiv:2610.13494`) | **MLE-bench** (75 tasks, 6-hour budget): **78.2% medal rate** (#1 among five compared systems) and **53.8% gold rate**, beating the human median on **90.7%** of tasks; across 6 model pairings, outperformed respective single-agent averages by **+6.4 percentage points**; predecessor placed **top 5 on the final leaderboard 3 times** across **39 live Kaggle competitions** |

Unpacking those four scorecards yields four sharp engineering takeaways.

**First, in mathematics and formal proofs, an objective kernel judge keeps long-horizon loops rock-steady, shifting the next phase of competition squarely to cost.** The Lean 4 compiler is a deterministic verifier that cannot hallucinate, so a loop where a Worker writes proofs, Lean plus a Comparator checks them, and an independent Reviewer invokes AXLE to adjudicate can run safely for hours. On a 50-problem PutnamBench slice, the Humanfia team ran a clean three-tier ablation holding the exact same GPT model fixed: raw API calls solved **2**; wrapping it in the vendor CLI with shell and compiler access solved **18**; placing that same CLI inside a Humanize Flow solved all **50/50**. Once four teams tied at 672/672 on full PutnamBench, the team candidly noted that competition had shifted to cost per proof (Humanfia averaged $44.50/problem, while rivals using cheaper model mixes had already cut per-problem cost by an order of magnitude), making token efficiency a first-class goal in Flow design.

**Second, in science Olympiads and disciplinary reasoning, independent review closes the slackness gap of single sessions.** Take formalizing all 68 theory sub-questions of IChO 2026: running native `/goal`, `GPT-5.6 Sol` passed only 32 and `Kimi K3` passed only 31. Put inside a Humanize loop gated by both formalization review and proof review, both models hit **68/68**. The Flow changed zero model weights; it fixed the tendency of a single session to quit early or wrap up sloppily.

**Third, in kernels and systems performance, empirical feedback loops carried straight from competitions into upstream inference engines and quantization design.** Wiring real hardware compilation and benchmark feedback into the optimization loop let `KDA` (Kernel Design Agents) achieve up to a 2.96× geometric-mean speedup over FlashKDA on Kimi Delta Attention. An NVFP4 GEMM kernel merged into SGLang main (PR `#36865`) lifted single-concurrency output throughput on Qwen3.5-4B by 8.73%; a GB10 QSA decode kernel (PR `#36845`) fixed a silent long-context numerical bug while speeding up 2.07× and registered the `KernelBackend.KDA` provenance tag upstream. Open-sourced on November 18, [humanfia/qda](https://github.com/humanfia/qda) (Quantization Design Agents) brought the exact same loop to 3/4-bit LLM quantization: the agent proposes quantization recipes, QDA builds them in minutes, scores KL divergence on a holdout prompt set hidden from the agent, runs long-generation anti-repetition checks, and outputs drop-in weights loadable directly by stock `vLLM` and `llama.cpp` without code changes. The paper reports +0.9 to +2.2 percentage points over the strongest public recipes across four reasoning models, with GLM-5.3-Flash NVFP4 retaining 98.3% of FP8 accuracy (versus 96.9% vendor best) and dual-H100 GPTQ builds running 2.95× to 10.69× faster than `llm-compressor 0.15`.

**Fourth, in ML engineering, preserving artifacts on disk while proactively wiping stale context often beats nursing one marathon session.** `HMA` (Humanize MLE Agents) looks counterintuitive at first glance, yet its mechanism is remarkably clean: inside a shared workspace with a 6-hour budget, `Claude Opus 5` and `GPT-5.6-sol` take turns, capping each turn at 5 valid submissions before terminating the session immediately. All code, trained models, and candidate submissions stay on disk, while the ever-growing reasoning transcript gets wiped clean so the next runner enters with fresh context; the final 15 minutes select the best candidate. Combining context refreshes with complementary heterogeneous exploration styles delivered a **78.2%** medal rate, well ahead of either model running solo for 6 hours (**72.4%** and **68.0%**).

Looking across four wildly different domains all posting hard results on the same runtime raises a deeper question: were those high-performing Flows just lucky one-off recipes, or do measurable, transferable empirical laws sit underneath them? In [Chapter 4 | Flow Science](/en/chapters/04-flow-science), we let controlled ablation data answer that directly.

::: details Sources & Further Reading
1. **Repository and release timeline**: `humanfia/humanize` was created on 2026-07-24 (Apache-2.0), with `v0.1.0` released 2026-10-10, `v0.2.0` on 2026-10-17, and `v0.3.0` on 2026-11-22; `humanfia/flowverse` was created on 2026-08-12; `humanfia/qda` was open-sourced on 2026-11-18.
2. **Evaluation standards and self-reported benchmarks**:
   - Science Olympiad scores (IPhO 2026, IChO 2026, IBO 2024, Quantum Information Theory) come from Humanfia's public repositories evaluated against official rubrics, answer keys, or the Lean 4 kernel plus automated semantic auditing (IOI 2026 was graded on Codeforces), rather than on-site official Olympiad juries.
   - The **Lean-Eval** leaderboard split problems in August 2026 into frozen `LeanEval v1` (128 problems; Humanfia placed #1 in first solves with 30 and 79 total solved) and `Archive` (171 problems; 170/171 tied #1); as the bank expanded, cumulative passes reached 266/304 in October to November reports.
   - **PutnamBench** 672/672 corresponds to the official `lean-wsolution` column, merged via `trishullab/PutnamBench#350` (2026-09-01), tied for #1 with Aleph Prover, NEAR AI, and Forall; Humanfia reported an average cost of ~$44.50/problem.
   - **HMA**'s 78.2% medal rate and 53.8% gold rate on MLE-bench come from self-reported experiments in `humanfia/hma` and `arXiv:2610.13494`.
   - **SGLang kernels**: As of the October 1, 2026 official blog post, 6 core KDA PRs had merged into SGLang main (with one `Flash-KMeans` PR merged and reverted the next day); by the November 13 MFCP talk, cumulative optimized SGLang kernels exceeded 40.
3. **Key source and documentation references**: Concepts and CLI syntax were verified against `humanfia/humanize/docs/user/concepts.md`, `nous.md`, `outworlder.md`, `ai-chan.md`, `runtimes.md`, `sandbox.md`, and `docs/tutorials/first-flow.md`. Complete repository and paper indices are in [Appendix A | Papers, Repositories & Resources](/en/appendix/a-resources) and [Appendix B | Fact-Check & Errata](/en/appendix/b-errata-and-archive).
:::
