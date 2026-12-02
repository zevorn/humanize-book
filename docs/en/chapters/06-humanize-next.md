# Humanize NEXT

In the second half of 2026, `Claude Fable 5.1`, `Claude Opus 5`, `GPT-5.6 Sol`, and `GPT-6 Astra` steadily absorbed single-machine two- or three-agent loops into their native harnesses. Frontier scientific discovery and ultra-large software engineering, however, operate well past single-workstation limits: OpenAI scheduled **10,000 agents** when attacking Navier-Stokes problems, and Anthropic mobilized **1,000 agents** while formalizing Fermat's Last Theorem.

Across AI infrastructure, industry investment concentrates heavily on **Serving Infra** (KV cache optimization, CUDA kernels, and single-model throughput), while **Agent Flow Infra** for coordinating, racing, verifying, and rolling back hundreds to millions of agents over dynamic task graphs remains largely unbuilt. Building on the unified runtime in Chapter 3, the empirical laws in Chapter 4, and the human control primitives in Chapter 5, **Humanize NEXT** extends the architecture into large-scale dynamic DAG concurrency.

## Four System-Level Requirements Derived from Flow Science

At hundred-way concurrency, each empirical law from Chapter 4 translates directly into hard runtime requirements:

| Flow Science Empirical Law | Underlying System Requirement | Humanize 2.0 / NEXT Implementation |
| --- | --- | --- |
| Single-session thinking budgets shrink 29.8%–45.0%; resets retain 86.4% | Ultra-lightweight disposable sessions, workspace-resident state, instant rollback | Fast `spawn` / `run`, Git worktrees + `reflink`, `git ref` snapshot rollback, append-only logs & checkpoints |
| Heterogeneous alternation raises ceilings; single models stall locally | Unified heterogeneous routing with jittered backoff, weighted balancing, and cross-CLI failover | 13 native CLIs + LiteLLM, 4-tuple `Nous`, and programmable `Virtual Nous` failover graphs |
| AND decomposition and OR racing win; naive parallelism wastes 3×+ tokens | Dynamic DAG scheduler with speculative racing, nested budgets, and remote process-tree cancellation | Native `asyncio` call trees (`gather`, `TaskGroup`), nested budgets, and upper-layer DAG controller |
| High concurrency shifts the bottleneck to builds, tests, and kernel checks | Horizontally scalable execution/verification hosts with per-role quotas and overflow queues | Six Runtime backends: `local`, `ssh`, `docker`, `swarm`, `slurm`, and `apple-container` |

### Lightweight Disposable Sessions and Copy-on-Write Rollback

Destroying stale sessions frequently across dozens of parallel branches saturates disk I/O if directories are copied eagerly. Humanize combines **Git worktrees** with copy-on-write **`reflink`** filesystems and **`git ref` snapshot rollback**: degrading branches revert instantaneously by ref without polluting `main`, while aborted Epics seal read-only so replacement Epics resume cleanly from append-only checkpoints.

### High-Concurrency `Virtual Nous` Jittered Backoff and Traffic Balancing

Under hundred-lane runs, upstream rate limits, quota exhaustion, and transient network drops are constant. Extending Chapter 3's 4-tuple `Nous`, **Virtual Nous** encapsulates fault tolerance outside Flow code via per-node retry caps and thundering-herd-safe backoff curves (`Exponential with jitter`, `Fibonacci`, `Linear`), six weighted `balance` policies (`Shuffle`, `Round robin`, `Least busy`, `Fastest`, `Least used`, `Cheapest`), and automatic failover across accounts, CLIs, and model families.

### Dynamic DAG Scheduling with AND/OR Speculative Cancellation

Following `Parason` (`arXiv:2608.24658`), **AND parallelism** decomposes goals into required concurrent subtasks while **OR parallelism** races diverse models or strategies against the same verifier. Built over `asyncio.gather`, `asyncio.TaskGroup`, and nested duration/cost/token budgets, the DAG controller cancels every sibling branch the instant the first OR racer passes verification, tearing down both sub-sessions and remote container or host process trees immediately.

### Horizontal Scale Across Six Execution `Runtime`s

Configured in `~/.config/humanize/settings.toml`, six **Runtime** backends distribute build, benchmark, and formal-verification load horizontally:

| Runtime Backend | Identifier | Resource Model & Lifecycle |
| --- | --- | --- |
| Local host | `This machine` | Built-in default using local directories and processes |
| SSH host | `ssh` | Auto-deploys helper binary to remote hosts; imports `~/.ssh/config` |
| Docker container | `docker` | Per-run isolated container mounting workspace (or attaches to existing containers) |
| Docker Swarm | `swarm` | Schedules single-task services onto idle cluster nodes; torn down on exit |
| Apple Container | `apple-container` | Launches lightweight Linux VMs on macOS via Apple `container`; deleted on exit |
| Slurm cluster | `slurm` | Submits jobs via `sbatch` (`srun` or `tcp`) and runs `scancel` automatically on exit |

Each Runtime enforces per-role `CPUs`, `Memory, GiB`, `GPUs`, `GPU memory, GiB`, and concurrency caps (`Max containers` / `Max tasks` / `Max jobs`), backed by `Falls back to` overflow queues (e.g., `ssh:build-1, docker:sandbox`), pre-flight `Check` validation, and automatic orphan container reaping.

## Three Core Foundation Technologies: Exomyth, CogAnchor, and Fence

Approaching two hundred concurrent sessions surfaces three systems bottlenecks: opaque multi-layer latency, target hardware unable to install heavy coding CLIs, and unguarded child process trees. Humanize NEXT addresses them with **Exomyth**, **CogAnchor**, and **Fence**.

![Exomyth four-layer timeline flamegraph and CogAnchor cross-environment session migration architecture](/figures/06-exomyth-coganchor.svg)

*Figure 6-1: Exomyth's four-layer timeline flamegraph and CogAnchor's cross-environment session migration architecture.*

### Exomyth: Systems-Level Profiling for Executing Agent Flows

Because an executing Agent Flow is a concurrent program, **Exomyth** aligns top-level orchestration down to OS child processes along one unified four-layer timeline:

`EPIC → SESSION → LANE → SPAN`

Appending two non-intrusive read-only sidecar flags enables fine-grained sampling without ever risking Epic failure:

```sh
hmz exec -f rlar \
  -a actor=claude/claude-opus-5:high \
  -a reviewer=codex/gpt-5.6-sol \
  -p budget.output_tokens=200000 \
  --profile-flow --profile-environment \
  "Refactor scheduler and verify full test suite"
```

`--profile-flow` samples Python call frames every **1 ms**, while `--profile-environment` samples external child processes and threads every **50 ms**. Synchronized **Timeline**, **Flame** (switchable across `Time`, `Tokens in`, `Tokens out`, `Count` with `Merge sessions` and `Bottom up`), and **Slices** (up to 200 span categories with P50/P95/Max and token breakdowns) views across Desktop, `hmz web` (2s refresh), and TUI (`ctrl+e`, 3s refresh) smoothly render **50,000 spans**.

### CogAnchor: Hook Interception and Cross-Environment Session Migration

For air-gapped intranet hosts, minimal containers, or FPGA boards where heavy CLIs and vendor credentials cannot live, **CogAnchor** intercepts CLI file and shell requests via a control-host **CogAnchor Hook** and forwards them transparently (with on-demand syscall mirroring, NAT traversal, and **EasyTier** mesh networking) to a lightweight remote **CogAnchor Worker**. This enables both **zero-credential access to restricted hardware** and **live cross-environment session migration**: for example, running heavy FPGA synthesis on a multi-core build server, re-anchoring the exact same live session to a board-attached host to flash bitstreams and capture waveforms, and switching straight back to patch RTL.

### Fence Sandbox and the 194-Session Single-Host Benchmark

**Fence** encloses each CLI and its entire child process tree inside an OS kernel boundary:

- **Linux**: **`Landlock + seccomp`** (kernel 5.13+ filesystem, 6.7+ network, 6.12+ cross-sandbox signal and abstract Unix socket isolation), falling back automatically to **`bubblewrap` (`bwrap`)**;
- **macOS**: native **`Seatbelt`**.

Fence fails closed before turn one if requested isolation cannot be satisfied, overrides `sandbox.native = ["codex"]` whenever cross-host or tighter path rules apply, blocks untrusted `.codex/config.toml` hooks and MCP servers, and routes `network=False` roles through a **unified local `HTTPS_PROXY`** allowlisting only model/auth endpoints while returning `403` to external requests like `curl` (refusing server-side web-search CLIs `cursor-agent` and `mcode` on offline roles). Atop lightweight sessions, the DAG controller, and Fence isolation, Humanize has verified **194 concurrent sessions** running cleanly on a single physical host.

## Ultra-Scale Case Study: Humanize-Prover and the 4D Kakeya Conjecture

**Humanize-Prover** stress-tested this stack on frontier formal mathematics through four coupled modules: **(A) recursive lemma AND decomposition**, **(B) multi-model OR speculation with speculative parent drafting**, **(C) a 3.5M-lemma real-time retrieval engine** spanning five latency tiers from **4.9 ms (`instant`)** to **4.3 s (`best`)**, and **(D) single-load concurrent Lean / Nanoda kernel replay** with subtree merging and module caching to eliminate Mathlib cold starts.

![Humanize-Prover AND/OR concurrent architecture and 94x speedup on the 4D Kakeya Conjecture](/figures/06-humanize-prover-kakeya.svg)

*Figure 6-2: Humanize-Prover's AND/OR concurrent architecture and the 94× speedup comparison on the 4D Kakeya Conjecture.*

Completing the **first Lean formalization of the 4D Kakeya Conjecture (OpenAI Problem 074)** (`humanfia/kakeya-four-dimensions-lean`) produced the following ledger:

| Core Metric | Humanize-Prover Measured Result | Equivalent Reference & Comparison |
| --- | --- | --- |
| Peak concurrency | **141 agents** | Single host verified up to 194 concurrent sessions |
| End-to-end wall-clock time | **40.6 hours** | Full formalization completed in under two days |
| Lemmas decomposed & proved | **296 lemmas** decomposed, **241 proved** | Dynamic convergence via AND decomposition + OR racing |
| Final proof output | **1.38 million lines of Lean proofs** | Fully verified by the Lean / Nanoda kernels |
| Equivalent total generation | ~**1.38 billion tokens** | Estimated at ~1,000 tokens per line including exploration |
| Effective speedup | ~**94×** faster than a single agent | Domain mathematician (200 tokens/min non-stop): ~**13 years**; solo `Opus 5.5` (100 tokens/s): ~**160 days** |

::: info Community Story | Outworlder, 141 Concurrent Agents, and the MFCP Debate
On the evening of November 13, 2026 at the MFCP open-source practice talk, right after Zijian Zhang walked through the 141-agent, 40.6-hour 4D Kakeya Conjecture curves, the Q&A lit up with pointed frontline questions: once 194 concurrent sessions run smoothly on one machine, how do you bring humans back into the loop for systems engineering projects that have no single scalar score? [Read the full story: 18 | Outworlder, 141 Agents & MFCP Q&A →](/en/stories/18-outworlder-and-mfcp)
:::

## Million-Agent Roadmap and Community Co-Building

Scaling from 194 sessions on one host toward million-agent clusters centers on four **Flow-level Scaling Law** milestones: **first-class native DAG and speculation primitives**, **cross-datacenter global token and compute scheduling**, **pre-warmed sub-second container and verification caches**, and **distributed multi-host Exomyth trace streaming**. Open community tracks across [`humanfia/humanize`](https://github.com/humanfia/humanize), [`humanfia/flowverse`](https://github.com/humanfia/flowverse), and the MFCP task board prioritize **mobile monitoring and `Outworlder` approval UIs**, **Tailscale / EasyTier mesh daemon connectivity**, and **vertical Flows for 3D/video creation and large-scale C/C++-to-Rust migrations**.

Putting this runtime and concurrency stack into daily production across late 2026 immediately surfaced three frontline shifts: sharp divergence across frontier models, reworked specification and context governance backed by Lean 4 gates, and inverted compute ledgers alongside pluralistic multi-agent topologies. Part III begins in [Chapter 7 | Model Differentiation & Roles](/en/chapters/07-model-differentiation).

::: details Sources & Further Reading
- **Public sources**: November 13, 2026 MFCP talk ([blog](https://missionhub-oss.github.io/mfcp/blogs/humanize-runtime-and-flow-science/), [Bilibili video](https://www.bilibili.com/video/BV1eyWB6FEkn/), [slides PDF](https://missionhub-oss.github.io/mfcp/slides/humanize-agent-flow-infra-2026-11-13.pdf)) and `humanfia/humanize/docs/user/` (`tracing.md`, `sandbox.md`, `runtimes.md`, `nous.md`).
- **4D Kakeya estimates**: Hosted at `github.com/humanfia/kakeya-four-dimensions-lean` (created 2026-10-27; *Humanize-Prover* in submission), using ~1,000 exploration-inclusive tokens per Lean line.
- **Related references**: `Parason` (`arXiv:2608.24658`), [Appendix A | Papers & Repo Index](/en/appendix/a-resources), and [Appendix B | Sources & Errata](/en/appendix/b-errata-and-archive).
:::
