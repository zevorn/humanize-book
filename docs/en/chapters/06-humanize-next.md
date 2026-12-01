# Humanize NEXT

## After Single-Machine Flows Are Absorbed by Models: Toward Agent Flow Infra

In the second half of 2026, a blunt question started coming up everywhere in the community: `Claude Fable 5.1`, `Claude Opus 5`, `GPT-5.6 Sol`, and `GPT-6 Astra` have already baked early-year Wishful Coding loops straight into their own weights and official harnesses; if a single prompt can handle most single-machine coding tasks end to end, how much room is left for Humanize?

Shift your lens from a single developer laptop to frontier engineering and the answer becomes obvious. Two or three agents taking turns editing code on one workstation really are being absorbed by native model capabilities. The concurrency required for hard scientific discovery and mega-scale software engineering, however, left single-machine limits behind long ago: OpenAI scheduled **10,000 agents** when tackling Navier-Stokes problems, and Anthropic mobilized **1,000 agents** while formalizing Fermat's Last Theorem.

Look across the AI infrastructure ecosystem today and a glaring imbalance stands out. Whenever engineers say "AI Infra," they almost always mean **Serving Infra**: optimizing KV caches, writing faster CUDA kernels, and squeezing higher inference throughput out of a single model. Another equally critical layer still barely has a shared engineering discipline: **when you need to run hundreds, thousands, or millions of agents concurrently, letting them collaborate, race, verify, and roll back across a dynamically evolving task graph, how do you actually build that Agent Flow Infra?**

Following the arc from the unified Python runtime in [Chapter 3](/en/chapters/03-humanize-2-runtime) and the proof that Flow is an independent scaling axis in [Chapter 4](/en/chapters/04-flow-science), **Humanize NEXT** takes the next step: moving from single-machine, two-agent `Flame-Chase` relays to large-scale dynamic DAG concurrent infrastructure.

---

## Four System-Level Requirements Derived from Flow Science

Every empirical law established in Flow Science translates directly into concrete architectural requirements for the underlying runtime:

| Flow Science Empirical Law | Underlying System Requirement | Current Humanize 2.0 / NEXT Implementation |
| --- | --- | --- |
| Single-session thinking budgets shrink 29.8% to 45.0%; context resets retain 86.4% | Sessions must be ultra-lightweight and disposable, keeping state in the workspace with cheap rollback | Lightweight `spawn` / `run` sessions, Git worktrees with `reflink`, `git ref` snapshot rollback, append-only logs, and checkpoint resume |
| Heterogeneous model alternation raises the ceiling; single models stall in local optima | Unified abstraction over heterogeneous model pools with built-in retries, load balancing, and cross-vendor failover | 13 native CLIs + LiteLLM, 4-tuple `Nous`, and programmable `Virtual Nous` balancing/failover graphs |
| AND decomposition and OR racing pay off; naive parallelism wastes 3×+ tokens | Dynamic DAG scheduler supporting speculative execution, pausing, nested budgets, and instant cancellation | Native Python `asyncio` call trees (`gather`, `TaskGroup`), nested budgets, and an upper-layer DAG controller |
| At high concurrency, compilation, tests, and kernel verification immediately bottleneck throughput | Execution and verification environments scale out horizontally with strict per-role quotas | Six Runtime backends: `local`, `ssh`, `docker`, `swarm`, `slurm`, and `apple-container` |

### Lightweight, Disposable Sessions and Cheap Rollback

The long-horizon ablation data leaves no ambiguity: stretch a single session past ten hours and per-reply output collapses while performance curves go flat. Because you have to destroy old sessions frequently and spin up clean replacements, `spawn` and `run` startup overhead must stay minimal, and all durable state belongs on disk in the code workspace.

Once concurrency reaches dozens or hundreds of parallel exploratory branches, copying full project directories quickly saturates disk I/O. Humanize pairs **Git worktrees** with copy-on-write **`reflink`** filesystems at the workspace layer, backed by **`git ref` snapshots and rollback**. Whenever an exploratory branch degrades a metric or drifts off track, it rolls back immediately by ref without contaminating main. Each Epic writes to an append-only event log; if a run aborts mid-flight, the old Epic seals as read-only and a new Epic picks up directly from the last checkpoint.

### Unified Heterogeneous Nous Pool and Failover Graphs

Alternating heterogeneous models beats single-model loops by forty to sixty cycles in ablations, yet running hundred-way concurrency for hours immediately surfaces operational headaches: rate limits, depleted account quotas, and transient network blips. Scatter retry loops and model-switching code inside every Flow, and your workflows drown in exception-handling glue all over again.

To decouple reliability from workflow logic, Humanize abstracts reasoning capacity into a 4-tuple **`Nous`**, `HARNESS[@ACCOUNT]/MODEL[:EFFORT]`, spanning 13 native CLIs (`claude`, `codex`, `cursor-agent`, `agy`, `grok`, `kimi`, `qwen`, `opencode`, `dsh`, `mimo`, `mcode`, `pi`, `omp`) plus the LiteLLM gateway. On top of that, **Virtual Nous** composes multiple concrete `Nous` instances into a directed execution graph with retries, load balancing, and failover edges:

- Each node configures its own retry count, total timeout, and backoff policy (such as thundering-herd-safe `Exponential with jitter`, `Fibonacci`, or `Linear`).
- `balance` nodes distribute traffic by weight using six built-in scheduling policies: `Shuffle`, `Round robin`, `Least busy`, `Fastest`, `Least used`, and `Cheapest`.
- When a node exhausts its retries or hits failures like `throttled`, the runtime automatically routes along fallback edges or a `then` graph across CLIs, accounts, and models.

```sh
hmz nous set claude/claude-opus-5:high --tries 3 --timeout 600
hmz nous set resilient --graph codex/gpt-5.6-sol --graph claude/claude-opus-5:high
hmz exec -f flame_chase -a first_chaser=resilient,second_chaser=claude/claude-fable-5 \
  -p budget.duration=12h,budget.cost=80 "$(cat TASK.md)"
```

Flow authors write strictly against abstract roles; upstream flakiness and rate limits stay encapsulated inside the `Nous` layer.

### Dynamic DAG Scheduling with AND/OR Speculative Cancellation

Both `Parason` (`arXiv:2608.24658`) and large-scale formal verification point to two complementary modes of parallelism: **AND parallelism** splits a large objective into required subtasks executed concurrently, whereas **OR parallelism** dispatches multiple strategies or models to race on the exact same node, with the first branch passing the verifier taking the win.

Humanize builds directly on Python's native async model, using **`asyncio.gather` and `asyncio.TaskGroup` to construct dynamic call trees**, wrapping wall-clock duration, dollar cost, and output tokens into nestable budgets, and letting an upper-layer DAG controller coordinate pausing and speculative cancellation. When multiple OR racers attack the same node, the instant the first verified answer returns, the controller cancels every sibling task: their sub-sessions terminate immediately, and their process trees on remote hosts or containers are torn down right alongside them. That stops the classic runaway cost where an answer is already in hand while neighboring branches keep burning dozens of dollars.

### Scaling Execution and Verification Throughput Horizontally

Cross a few dozen concurrent branches and compilation, unit tests, GPU kernel benchmarking, and formal kernel checks become the bottleneck of the entire pipeline. Humanize abstracts compute targets as **Runtimes** stored in `~/.config/humanize/settings.toml`; passing `-e ROLE=BACKEND[@RUNTIME][/WORKDIR]` on the CLI binds any role's working directory to a remote host, container, or cluster across six native backends:

| Runtime Backend | Identifier | Resource Model & Lifecycle |
| --- | --- | --- |
| Local host | `This machine` | Built-in default using local directories and processes |
| SSH host | `ssh` | Auto-deploys a helper binary to remote machines; supports importing `~/.ssh/config` |
| Docker container | `docker` | Spins up an isolated container per run mounting the workspace and tears it down on exit; also supports attaching to existing containers |
| Docker Swarm | `swarm` | Schedules single-task services onto idle cluster nodes and removes them on exit |
| Apple Container | `apple-container` | Launches lightweight Linux VMs on macOS via Apple's `container` tool and deletes them on exit |
| Slurm cluster | `slurm` | Submits single-node jobs via `sbatch` (over `srun` or `tcp`) and runs `scancel` automatically on exit |

Every Runtime supports explicit quotas for `CPUs`, `Memory, GiB`, `GPUs`, `GPU memory, GiB`, and concurrency caps (`Max containers` / `Max tasks` / `Max jobs`), alongside `Falls back to` overflow queues (for example, spilling over to `ssh:build-1, docker:sandbox` whenever the primary cluster fills up). One-click health checks (`Check`) validate free cores, GPU memory, and node status ahead of launch, and stray containers are reaped automatically if a run exits abnormally.

---

## Three Core Foundation Technologies: Exomyth, CogAnchor, and Fence

Push concurrency toward two hundred parallel sessions and three concrete systems problems surface fast: you cannot see which layer is eating wall-clock time, target hardware cannot install heavy coding CLIs, and unattended process trees can read or write outside their bounds. To solve all three, Humanize NEXT built three foundational subsystems: **Exomyth**, **CogAnchor**, and **Fence**.

![Exomyth four-layer timeline flamegraph and CogAnchor cross-environment session migration architecture](/figures/06-exomyth-coganchor.svg)

*Figure 6-1: Exomyth's four-layer timeline flamegraph and CogAnchor's cross-environment session migration architecture.*

### Exomyth: Profiling Agent Execution Like a Systems Program

Zijian Zhang noted at the MFCP talk that DeepSeek Harness later introduced a similar visual tracer, though Humanfia had built **Exomyth** considerably earlier. Its premise is refreshingly straightforward: **an executing Agent Flow is a program, and because it is a program, you can apply real systems-level performance profiling to it.**

Exomyth places the entire execution chain, from top-level orchestration all the way down to OS child processes, on one unified four-layer timeline:

`EPIC → SESSION → LANE → SPAN`

Top-level Flow and sub-Flow invocations sit across the top. Drill down into each role (such as builder `claude` or reviewer `codex`) and `session`, `turn`, model reasoning (`llm`), tool invocations (`tool`, e.g., `Bash`, `Edit`), and events (`message`, `event`) unfold with color coding. Drill one layer deeper and the real OS child processes launched by those tools (how long `pytest -q` or `bench.py` ran, and which thread stalled where) align on the exact same time axis.

Every Epic captures baseline traces by default; when you need deeper profiling, append two read-only sidecar flags to `hmz exec` (sampling runs strictly out of band and never causes an Epic to fail):

```sh
hmz exec -f rlar \
  -a actor=claude/claude-opus-5:high \
  -a reviewer=codex/gpt-5.6-sol \
  -p budget.output_tokens=200000 \
  --profile-flow --profile-environment \
  "Refactor scheduler and verify full test suite"
```

- `--profile-flow` samples the Flow's Python call frames every **1 ms** (rendered as a `python` process and `sample` spans).
- `--profile-environment` samples external programs and individual threads spawned by agents every **50 ms**.

Across Humanize Desktop, `hmz web` (refreshing every 2 seconds while running), and the terminal UI (press `ctrl+e` on the monitor page, refreshing every 3 seconds), Exomyth exposes three synchronized views: **Timeline**, **Flame**, and **Slices**. You can zoom, pan, drag-select time windows to aggregate tokens, and filter by name. The Flame view switches metrics across `Time`, `Tokens in`, `Tokens out`, and `Count`, with toggles for `Merge sessions` and `Bottom up`. The Slices table breaks down up to 200 span categories by `Count`, `Total`, `Self`, `Avg`, `P50`, `P95`, `Max`, and input/output tokens. The viewer has been verified rendering **50,000 spans** smoothly, making it immediately obvious where a large Flow stalls or which environments sit idle.

### CogAnchor: Hook Interception and Cross-Environment Session Migration

Humanize 2.0 intentionally treats each vendor's native agent CLI as a black box. In real systems engineering, though, target code frequently lives on air-gapped intranet hosts, barebones containers, or FPGA development boards that cannot host bulky coding CLIs and should never store vendor login credentials.

**CogAnchor** decouples the harness from the execution environment. A **CogAnchor Hook** on the control host intercepts every action and observation request from the agent CLI, forwards it transparently to a lightweight **CogAnchor Worker** running on the remote host or container, and streams the result straight back to the CLI. The model never notices the network hop in between and interacts as if it were typing directly into the target terminal.

This unlocks two high-value workflows:

1. **Reaching air-gapped and constrained hardware**: Target machines need neither coding CLIs nor saved API credentials; paired with on-demand syscall mirroring, NAT traversal, and **EasyTier** mesh networking, cross-subnet links stay reliable.
2. **Seamless cross-environment session migration**: Take FPGA development as a concrete example. One single session anchors first to a beefy multi-core build server to run heavy synthesis and bitstream generation; keeping its full conversation context intact, it re-anchors to a small host wired to a physical FPGA board to flash the bitstream and capture live waveforms; then it switches straight back to the build server to patch RTL and rebuild. Context stays unbroken while compute matches each phase.

### Fence Sandbox and the 194-Session Single-Host Benchmark

Unattended long-horizon runs cannot wait on pop-up dialogs for human permission; privilege boundaries have to be enforced by the OS kernel. The **Fence** sandbox wraps the agent CLI together with its entire child process tree (including any scripts the agent writes and executes on the fly) inside a kernel-enforced boundary:

- **Linux**: Prefers kernel **`Landlock + seccomp`** (5.13+ for filesystem restrictions, 6.7+ for network isolation, 6.12+ for blocking cross-sandbox signals and abstract Unix sockets), falling back automatically to **`bubblewrap` (`bwrap`)** when kernel support is absent, or pinned explicitly via `sandbox.backend` in `settings.toml`.
- **macOS**: Uses native **`Seatbelt`**.

If the target machine cannot instantiate a sandbox meeting the requested policy, Humanize fails closed before the very first turn rather than silently relaxing permissions. Users can opt into Codex's built-in sandbox via `sandbox.native = ["codex"]` in `settings.toml`, but that is an explicit trade-off: Codex's native sandbox restricts only the subprocesses it spawns, leaving the Codex process itself along with its MCP servers and hooks unconstrained. Whenever cross-host execution or tighter path boundaries are requested, Humanize enforces full Fence isolation regardless.

When a role runs offline (`network=False`), Fence routes traffic through a built-in **unified local proxy** (`HTTPS_PROXY`) that allowlists only model providers, auth endpoints, and cloud gateways (Bedrock, Vertex, Foundry), disables CLI web search, and returns `403` to all other outbound traffic (such as `curl`). CLIs whose web search runs server-side where local isolation cannot block it (`cursor-agent`, `mcode`) are refused outright for offline roles. During cross-host execution (`Harness runs on` set to `local` while the repository sits remotely), both the control host and remote host run inside separate kernel sandboxes, and the runtime blocks untrusted `.codex/config.toml` `hooks` or MCP servers to shut down host code injection.

Built atop lightweight sessions, Fence sandboxing, and the DAG controller, Humanize's single-host runtime has been verified running **194 concurrent sessions** on a single physical machine, driving nearly two hundred isolated agents simultaneously on long-horizon work without cross-interference.

---

## Ultra-Scale Concurrency Case Study: Humanize-Prover and the 4D Kakeya Conjecture

The first workload to stress-test this infrastructure at ultra-high concurrency was **Humanize-Prover**, built for frontier formal theorem proving. Translating a modern research paper completely into Lean 4 routinely involves hundreds of lemmas and over a million lines of proof code, far beyond what any single session can carry. Humanize-Prover splits the job across four tightly coupled components:

- **(A) Lemma AND decomposition**: Recursively breaks the main theorem into a dependency tree of sub-lemmas, advancing every independent branch in parallel.
- **(B) Multi-branch OR speculation and early drafting**: For any given lemma, races "decompose further" against direct proof attempts by multiple models such as `GPT-6.1-Sol` and `Fable 5.1`. The first branch verified by the kernel wins immediately and cancels all siblings; meanwhile, parent theorems begin drafting speculatively assuming child lemmas hold, overlapping cross-layer latency.
- **(C) Real-time lemma retrieval engine**: Indexes over **3.5 million** existing lemmas plus freshly proved lemmas from the active run, offering five latency-accuracy tiers from **4.9 ms (`instant`)** to **4.3 s (`best`)**. A lemma proved on one branch becomes searchable and reusable across all concurrent agents within seconds.
- **(D) Lean core and infra optimizations**: Adds subtree/chain merging, Master/Worker queue scheduling, compiled module caching, and a verified constant ledger, alongside single-load concurrent kernel replay for both **Lean** and **Nanoda** verifiers, wiping out the massive cold-start Mathlib overhead that otherwise cripples hundred-way concurrency.

![Humanize-Prover AND/OR concurrent architecture and 94x speedup on the 4D Kakeya Conjecture](/figures/06-humanize-prover-kakeya.svg)

*Figure 6-2: Humanize-Prover's AND/OR concurrent architecture and the 94× speedup comparison on the 4D Kakeya Conjecture.*

The system completed the **first Lean formalization of the 4D Kakeya Conjecture (OpenAI Problem 074)** (open-sourced at `humanfia/kakeya-four-dimensions-lean`). Here is the measured run ledger:

| Core Metric | Humanize-Prover Measured Result | Equivalent Reference & Comparison |
| --- | --- | --- |
| Peak concurrency | **141 agents** | Single host verified up to 194 concurrent sessions |
| End-to-end wall-clock time | **40.6 hours** | Full formalization completed in under two days |
| Lemmas decomposed & proved | **296 lemmas** decomposed, **241 proved** | Dynamic convergence via AND decomposition + OR racing |
| Final proof output | **1.38 million lines of Lean proofs** | Fully verified by the Lean / Nanoda kernels |
| Equivalent total generation | ~**1.38 billion tokens** | Estimated at ~1,000 tokens per line including exploration |
| Effective speedup | ~**94×** faster than a single agent | Human expert (200 tokens/min non-stop): ~**13 years**; single `Opus 5.5` (100 tokens/s non-stop): ~**160 days** |

Looking back at that run, 141 concurrent agents fanned out across an AND/OR topology, 3.5 million live-indexed lemmas cut redundant search, OR speculative cancellation protected the budget, and single-load kernel replay absorbed high-frequency verification load. For the first time on a frontier mathematics problem, Agent Flow Infra demonstrated with hard numbers how organization and scheduling trade compute for wall-clock time.

::: info Community Story | Outworlder, 141 Concurrent Agents, and the MFCP Debate
On the evening of November 13, 2026 at the MFCP open-source practice talk, right after Zijian Zhang walked through the 141-agent, 40.6-hour 4D Kakeya Conjecture curves, the Q&A lit up with pointed frontline questions: once 194 concurrent sessions run smoothly on one machine, how do you bring humans back into the loop for systems engineering projects that have no single scalar score? [Read the full story: Outworlder, 141 Concurrent Agents, and the MFCP Debate →](/en/stories/18-outworlder-and-mfcp)
:::

---

## Roadmap, Community Collaboration, and Long-Term Vision

Running 194 concurrent sessions on one machine is already plenty for individual developers and small teams. Pushing this architecture toward million-agent scale is where Humanize NEXT aims next, targeting **Flow-level Scaling Laws** across four core capabilities:

1. **Native DAG and speculation primitives**: Promote dynamic DAG scheduling and OR speculative cancellation into first-class runtime primitives.
2. **Cross-host and cross-datacenter global scheduling**: Orchestrate work globally across account token quotas and cluster compute budgets.
3. **Cloud-native warm environment pools and cross-run caching**: Pre-warm containers, dependency trees, and verification caches so high-frequency `spawn` setup drops below a second.
4. **Multi-host distributed logging and cross-cluster control plane**: Stream thousands or tens of thousands of cross-host sessions into a single unified trace feed for real-time profiling in Exomyth.

During the MFCP talk, the Humanfia team also called out three areas where community contributions have the highest immediate leverage:

- **UI/UX and mobile supervision**: Long-horizon runs stretch past ten hours; developers want a crisp mobile interface so you can pull out your phone at the gym, check experiment progress and budget burn at a glance, and sign off on waiting `Outworlder` cards.
- **Cross-network client-server connectivity**: Integrate mesh tools like **Tailscale** and **EasyTier** so you can connect securely to remote daemons from anywhere while laying the networking foundation for multi-host clusters.
- **Vertical domain Flows**: Multimodal production such as 3D modeling, video, and anime workflows, plus large-scale cross-language software migrations (like porting legacy C/C++ subsystems to Rust), all urgently need reusable community-built Flows.

The core runtime is open-sourced under Apache-2.0 at [`github.com/humanfia/humanize`](https://github.com/humanfia/humanize), welcoming PRs and well-scoped issues; standalone community Flows can be submitted via PR to [`github.com/humanfia/flowverse`](https://github.com/humanfia/flowverse); and newcomers looking for scoped starter tasks can claim decomposed items directly from the MFCP task board.

On the final slide of the November 13 talk, Zijian Zhang sketched a picture five to ten years out: running **100T-parameter models** at **1K TPS** on one unified Flow infrastructure, orchestrating **1 million concurrent agents** across **1 million execution environments and containers** collaborating continuously for **1 million minutes** to push on problems like controlled nuclear fusion or curing cancer.

As the closing line of that slide put it: Ad Astra, to the stars.

Once this runtime and concurrent infrastructure hit daily production, developers immediately ran into the next defining reality of late 2026: frontier models diverged sharply in speed, subscription economics, safety guardrails, and long-horizon temperament. In [Chapter 7 | Model Differentiation & Roles](/en/chapters/07-model-differentiation), we unpack how frontline engineers pair these very different models by playing to each one's strengths.

::: details Sources & Further Reading
- **Public sources**: November 13, 2026 MFCP open-source practice talk *Humanize: Taking AI Agents from Single Tasks to Complex Engineering Collaboration* ([recap blog](https://missionhub-oss.github.io/mfcp/blogs/humanize-runtime-and-flow-science/), [full Bilibili recording](https://www.bilibili.com/video/BV1eyWB6FEkn/), [original slides PDF](https://missionhub-oss.github.io/mfcp/slides/humanize-agent-flow-infra-2026-11-13.pdf)).
- **Technical documentation verification**: Exomyth sampling flags and view capabilities are verified against `docs/user/tracing.md` in `humanfia/humanize`; Fence kernel thresholds (Linux Landlock 5.13 / 6.7 / 6.12, bubblewrap, macOS Seatbelt) and local proxy details against `docs/user/sandbox.md`; the six Runtime backends against `docs/user/runtimes.md`; and Virtual Nous graphs and balancing policies against `docs/user/nous.md`.
- **4D Kakeya Conjecture estimation methodology**: The code repository lives at `github.com/humanfia/kakeya-four-dimensions-lean` (created October 27, 2026); the *Humanize-Prover* paper is under submission. The reported 1.38 billion tokens, ~13 human-expert years (at 200 tokens/min non-stop), and ~160 days for a single `Opus 5.5` agent (at 100 tokens/s non-stop) are public estimates published by the Humanfia team based on ~1,000 tokens per line of Lean proof including exploration.
- **Related references**: See `Parason` (`arXiv:2608.24658`) for AND/OR parallelism analysis; see [Appendix A | Papers, Repositories & Practical Resources](/en/appendix/a-resources) and [Appendix B | Archival Verification & Errata](/en/appendix/b-errata-and-archive) for the complete index of papers and repositories.
:::
