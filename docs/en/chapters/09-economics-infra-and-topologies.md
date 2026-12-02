# Economics, Infra & Topologies

Once model throughput climbed into the hundreds of TPS, unit token prices kept falling, and coding and verification pipelines scaled concurrency tenfold, the system's cost ledger and physical bottlenecks shifted in ways few people saw coming at the beginning. Earlier, running agents meant worrying above all about runaway API bills or sluggish responses. Once scale actually ramps up, the first components to buckle are usually disk I/O, local RAM, CI runner queues, and human attention bandwidth.

Forced directly by one real production incident after another, the `hmz` runtime grew from a CLI prototype into an architecture with a standalone `Service` layer and desktop client, while multi-agent coordination topologies split into three practical paths evolving in parallel.

---

## From `1:1` to `100:1`: Sandbox Cost Inversion and Three Bottleneck Shifts

Once inference unit prices dropped sharply, the compute ledger inverted quickly.

On September 10, a university systems researcher analyzed real cloud bills and posted a striking comparison: running models in the `DeepSeek V4 Flash` class for automated development already puts cloud sandbox compute costs roughly **`1:1`** with API token spend; move into compute-heavy workloads like automated ALU RTL research with DC synthesis or large C++/Rust builds, and CPU compute costs easily jump to **`100:1`** over token spend. Six days earlier, on September 4, another university researcher managing a research cluster had disclosed a cluster outage: 1,000 agent sandboxes fanned out an ordinary `find` command simultaneously, driving Ceph storage to **3M IOPS** and knocking it offline.

Through this shift, **persistent KV caching** became the key lever keeping long-horizon bills manageable. On October 21, two leading labs unveiled their caching infrastructure on the same day: OpenAI extended API caching to 12 hours and kept Codex session caches permanently warm for logged-in users; DeepSeek disclosed in its `DeepInfer` repository that its inference cluster dedicates roughly **100 PiB of SSDs** (built on 3FS) specifically to KV cache storage, retaining agent caches for 3 days and normal chat caches for 7 days (their measurements showed trimming retention down to 3 days reduced hit rates by only 0.5% to 1%). Running `Opus 5.5` autonomously inside large repositories, frontline engineers measured cache hit rates of **97.3% to 99%**, a single metric that directly sets the order of magnitude of the final bill.

At the same time, token consumption stretched to an unprecedented spread across both ends: on one end, $200/month individual subscribers saw a first where a single project could not finish their weekly quota; on the other, heavy R&D teams moved squarely into billions and tens of billions of tokens per day. Sihao Liu crossed **15B** daily development tokens; on November 21, industry reporting revealed that OpenAI's 90th-percentile researcher burned roughly **$23,000** per day in tokens (up another 105% since September); by December 1, a quantitative engineering heavy user in the group calmly reported **burning `$120k` per month on Opus**, running 10 main sessions in parallel as his own `attention heads`, noting that "a 1M context window still does not saturate one human's attention."

What sustains that level of spend is industrial-grade ROI. On November 9, during a group debate over whether foundation model companies were trapped competing for consumer traffic, **Ligeng Zhu** pulled up pharma giant Eli Lilly's earnings: Eli Lilly made **$67.2 billion** in the first three quarters of 2026, more than the combined revenue of seven top AI labs, remarking that "data eventually expires; ways of thinking and time are the real moat." Two days later, on November 11, he showed a partner team using `gcc -astra` (`-O4`) to rewrite Linux software packages for a free **15%+** container speedup: "As long as ROI is positive, keep going until you saturate."

Looking back over the past half year, engineering bottlenecks moved through three distinct phases:

```mermaid
flowchart LR
    B1["Phase 1: Token supply & inference TPS"] --> B2["Phase 2: Local I/O, RAM & CI queues"]
    B2 --> B3["Phase 3: Human attention & approval bandwidth"]
```

You could feel each shift immediately on the ground. On October 14, Zijian Zhang noticed GitHub Actions runners had become the bottleneck holding back `hmz`'s merge velocity, with CI queues backed up into the next week, forcing him to bundle multiple independent PRs into a single mega-PR to land urgently. On November 16, private repository Actions quota ran out by the 2nd of the month, and high-frequency `gh issue` calls kept hitting GitHub 429 rate limits. Even on my own 48 GB Mac running multiple desktop agent lanes, memory kept maxing out until I adopted a lightweight habit: "temporary split panes in one window + `/btw` side questions + close immediately when finished." To cut human review friction, Sihao Liu even converted project documentation wholesale from plain Markdown to interactive animated HTML, and Zijian animated the `hmz` docs right behind him.

---

## Four `hmz` Evolutions Driven by Production Incidents

From September through late November, `hmz` progressed from `v0.1.0` (October 10) and `v0.2.0` / `v0.2.1` (October 17 to 20) to **`Humanize Desktop 0.3.0`** (November 22). Reviewing that release history, none of the four most solid architectural upgrades came from armchair design; every single one was forced by a real production bottleneck:

### Eliminating High-Concurrency Workspace Copy Bottlenecks with macOS Copy-on-Write (CoW)

On September 11 and October 1, while running high-parallelism `Flame-Chase`, I noticed each exploration lane was making a full isolated copy of the entire repository; as concurrency climbed, jobs stalled in `readying` for long stretches, and another developer on a 100-core workstation confirmed serious disk I/O contention. I submitted a fix using **macOS Copy-on-Write (CoW)** (including `humanfia/flowverse#19`), deferring new block allocation until actual file writes occur and dramatically cutting startup latency for parallel isolated workspaces.

### Extracting a Standalone `Service` Layer for Shared Builds and CI

On November 16, facing GitHub Actions rate limits and the staggering waste of a hundred concurrent agents recompiling Mathlib and heavy dependencies inside separate sandboxes, Zijian Zhang officially expanded the three-layer `Model`, `Harness`, and `Environment` architecture from Chapter 3 into four layers by splitting out a standalone **`Service`** layer.

```mermaid
flowchart TB
    M["Model Layer: Heterogeneous models & token supply"] --> H["Harness / Flow Runtime: hmz orchestration & budget guards"]
    H --> E["Environment Layer: Isolated worktrees & Fence sandbox"]
    H --> S["Service Layer: Cross-env commit-cached CI & shared builds"]
    E -. "Forward lake / build requests" .-> S
```

Once `Service` is split out, CI caches results by exact commit hash, leaf unit tests never rerun redundantly, and system-level tests propagate upward along the task tree. In Lean formalization workflows, it can also intercept `lake` commands and forward them to a shared build service so each proposition builds once across the entire cluster. That same day, `hmz` retired the legacy `codex` CLI wrapper and switched directly to `codex app server`.

### Fixing Turn-End Background Process Kills (`#477`) and Session Directory Isolation

In systems and AI engineering, an agent routinely uses `setsid` or `nohup` to launch a background vLLM server or a multi-hour GPU training job during a turn. On October 17, the community filed `humanfia/humanize#465`, pointing out that `hmz`'s turn-end process-tree cleanup was killing those long-running background jobs and asking for them to outlive the session; I had also reported automated sessions polluting the local Codex sidebar history. Merged on October 18 as `humanfia/humanize#477`, the fix shipped in `v0.2.1` on October 20, which delivered full cross-turn survival for background jobs and isolated automated macOS sessions into a separate directory.

### Splitting Vibe and Auto Cleanly: `Humanize Desktop 0.3.0`

Between October 4 and October 11, Zijian Zhang abandoned the early approach of mixing every task type inside one terminal and drew a hard line: **Vibe Working and Auto Working must be separated completely**. Auto is long-horizon unattended grinding, whereas Vibe is a high-frequency human-machine control problem where a pure terminal TUI has too little information density and lacks notifications across concurrent jobs. That locked in the **"Remote Daemon + SSH Tunnel + Local GUI"** architecture.

After shipping the built-in **`Ai-chan`** operator on November 18, the team open-sourced **`Humanize Desktop 0.3.0`** under Apache-2.0 on November 22 (supporting macOS and Windows + WSL 2), uniting unified control over 13 CLIs, mandatory hard budget circuit breakers, the `Fence` OS-level sandbox (macOS Seatbelt / Linux Landlock and bubblewrap), `Outworlder` structured forms, read-only `/btw` forks, `Exomyth` flamegraphs, the `Ai-chan` operator, and remote connectivity over SSH, pairing codes, and EasyTier inside a single interface. On November 29, after watching frontier models use bare `ssh` to take over six VP1902 FPGAs directly, Zijian quickly recalibrated the next architectural priority: **"The next direction for `hmz` is massive numbers of sessions, not just massive numbers of envs."**

::: info Community Story | "All the Meat Was Buried Under Plain White Rice"
The team quietly built a desktop client combining 13 CLIs, `Exomyth` flamegraphs, and `Ai-chan`, only for veteran group members to discover mid-chat that "Desktop had been built ages ago"; around the same time, a demo video with just over a thousand views sparked direct outreach from early-stage investors. [Read the full story: 22 | "All the Meat Buried Under Plain Rice": Veteran Users Discover Desktop and a 1k-View Video Sparks Inbound Interest →](/en/stories/22-meat-under-white-rice)
:::

---

## Multi-Agent Topologies Have Not Converged: Why `hmz` Still Exists

After walking through models, coding paradigms, compute ledgers, and runtime evolution, one core question remains unavoidable: has multi-agent collaboration converged onto a standard topology?

Start with the approach everyone already tested and ran into a wall with: **unconstrained bare message-board swarms**, where communication overhead and coordination friction rapidly consume any concurrency gains.

On September 6, Sihao Liu tested letting `Astra Ultra` spawn subagents freely to speed up delivery; instead, inter-agent messaging burned roughly one-third of all tokens, about 60% of runs got caught in idle polling loops (`true / echo waiting / sleep 0.1`), and running past a day wove `git log` into more than a dozen tangled merge layers, forcing a blind merge to `main` followed by half a day of `Max` fixing broken tests. On November 17, HuggingFace's PyBot experiment (Lewis Tunstall et al.) put 1,000 `DeepSeek V4.1 Flash` agents on a Slack-like message board to write a 630k-line zero-dependency Python rule bot, generating **175,000 messages** and merging roughly 8,000 PRs. Right afterward, on November 19, Bespoke Labs released **Multi Agent Coordination Bench**, confirming the pattern: 8-agent teams beat a single agent mostly through raw headcount, with negligible coordination gain (only `Opus 5.5` at `0.534` showed positive coordination; `GPT-6.1 Sol` scored `0.406`, and `Gemini 4 Argon` scored `0.319`). The underlying reason is simple: give agents a bare message board with no coordination structure, and noise overwhelms collaboration fast.

In real engineering, teams therefore constrain swarm topologies with explicit mechanisms. Field practice has branched into three independent, viable paths:

```mermaid
flowchart TB
    Root["Multi-Agent Coordination (Bare Message Board Friction Too High)"]
    Root --> R1["Path 1: Orchestrator-less Git Native Gating"]
    Root --> R2["Path 2: Task Board & Role Permissions"]
    Root --> R3["Path 3: Deterministic Top-Level Flow + Shallow Subagents"]

    R1 --> D1["Issue blocks deps + PR merge wakeup scripts + Robust CI/CD"]
    R2 --> D2["Adventurer's Guild task board / Hierarchical Attention Heads + Cleanup Agent"]
    R3 --> D3["Outer Python Flow controls budget & checkpoints + Specialized inner models"]
```

### Path 1: Orchestrator-Less Git-Native Gating

On October 9, Sihao Liu deleted his centralized orchestrator completely, keeping only a few minimal rules in `CONTRIBUTING.md`: open a GitHub Issue before starting work, declare `blocks` and `blocked by` dependencies, and once a PR passes CI and merges into `main`, a deterministic script automatically wakes downstream unblocked issues and launches fresh agents to claim them. The hard prerequisite is keeping single PRs under 1,000 lines backed by unbypassable, rock-solid CI/CD (Sihao calls strong CI/CD "software engineering's test-time scaling," crediting it with 40% of the result). He dropped a verdict that spread rapidly beyond the group: **"It feels like most so-called orchestration workflows are just a poor imitation of Git."** A group member right beside him added the sharpest footnote: "Because Git was always the original harness built for humans."

### Path 2: Task Board and Role Permissions (The "Isekai Adventurer's Guild" Topology)

On December 1, a cross-model practitioner suggested that since bare message boards create too much friction, responsibilities, tool permissions, and review tiers can be cleanly separated on a single shared task board paired with event-driven wakeups, **"just like an isekai adventurer's guild."** Along this path, engineers came up with practical combinations: pairing cheap Sonnet instances as dedicated `reader` agents for retrieval and reading; or the quant developer burning `$120k`/month running 10 independent Opus main sessions as human `attention heads`, each maintaining local task context and spawning subagents to flesh out plans, backed by a dedicated cleanup agent handling housekeeping.

### Path 3: Deterministic Top-Level Flow + Shallow Dynamic Subagents

This has been Humanize 2.0's core track all along. On September 7, Sihao Liu summed it up as "fixed top-level Flow, shallow internal Ultra." On September 27, Zijian Zhang verified through testing that deterministic code workflows remain far more reliable than free-form orchestration. On November 5, Zijian spelled out Flow's three irreplaceable engineering benefits: **higher effective TPS, mitigation of long-context decay, and guaranteed exploration diversity**.

From a post-training standpoint, this layering holds up too. On November 26, Ligeng Zhu split harness lifespans into two tiers: Markdown-level prompt rules get absorbed quickly by the next generation's SFT, RL, and OPD, while cross-session Flow-level harnesses are digested much more slowly and live far longer. Around the same time, Sihao Liu articulated his **Five Axioms of Harnesses**, putting it candidly: the real point of building a harness is to generate high-quality rollouts for post-training and get absorbed by the next generation of models as quickly as possible; no individual Flow is sacred, and the key is evolving new Flows faster than model releases arrive. In concrete orchestration, an outer Python `@flow` enforces hard budgets, `Fence` sandboxes, shared `Service` caches, and `Outworlder` approval checkpoints, while inner steps dispatch extreme optimization, high-concurrency implementation, and strict audits to specialists like `GPT-6.2`, `DeepSeek V4.1 Flash`, or `Gemini 4 Neon` according to the RPG stat sheet.

On the afternoon of December 1, 2026, the developer who proposed the "isekai adventurer's guild" topology remarked in the group: "It feels like there is no converged solution yet; every developer and every team has their own setup."

One minute later, Zijian Zhang typed back a brief reply that naturally answered the central question of this book:

> **"If it had converged, `hmz` would have no reason to exist."**

As long as frontier model temperaments keep diverging, formal and simulation verification environments keep evolving, and multi-agent topologies keep branching out, frontline engineers need a clean, programmable shared runtime with hard budgets and kernel guardrails, so every emerging collaboration idea can be written in code fast, benchmarked on real clusters, and eventually handed back to the next generation of models to absorb.

::: info Community Story | "If It Had Converged, `hmz` Would Have No Reason to Exist"
The `Gemini 4 Neon` turnaround, a `$120k`/month Opus setup with ten attention heads, and the "isekai adventurer's guild" topology all collided in one afternoon, until Zijian Zhang summed up `hmz`'s entire mission in a single sentence. [Read the full story: 24 | "If It Had Converged, `hmz` Would Have No Reason to Exist": Gemini 4 Neon Reversal, Adventurer's Guild, and $120k/Month →](/en/stories/24-neon-adventurer-guild-and-120k)
:::

---

## Field Cheat Sheet: Choosing a Humanize Flow by Task Type

At this point, the entire arc of the book connects end to end: single chats, Humanize 1.0, the 2.0 runtime, Flow Science, `Outworlder` and `Ai-chan`, Humanize NEXT, model differentiation, context hygiene, and topology evolution. When you pick up a new coding task tomorrow, use the quick-reference matrix below to settle on a starting setup:

| Task Type | Problem Characteristics | Recommended Flow & Composition | Core Verifiers | Human Intervention Points |
| --- | --- | --- | --- | --- |
| **Greenfield software build** | Constraint satisfaction problem (CSP) | `humanize1:gen-idea` → `gen-plan` → `rlcr`, or `rlar` / `ralph_loop` + heterogeneous review | Unit tests, integration tests, lint / type checks + independent heterogeneous Reviewer (e.g., Codex reviewing Claude) | Put quantitative acceptance criteria upfront in Plan, hold key interface contracts, final PR merge |
| **Kernel & performance optimization** (CUDA / VLIW / quantization recipes) | Scalar optimization (`min f(x)`) | `flame_chase`, `Parallel FC · Git/PR Lite` + progressive targets + `fixed_interrupt` | Real-hardware compile and run, numerical accuracy checks, hidden benchmark latency/throughput evaluation | Define anti-cheating benchmarks and hardware quotas, review suspicious shortcuts |
| **Complex OS & architecture exploration** | Multi-objective coupling, no single scalar metric | Outer agent customizing Flame-Chase variants + parallel exploration + `Outworlder` checkpoints + `Ai-chan` summaries | End-to-end system tests, concurrency and fault-injection tests, Lean / TLA+ core invariant proofs | Pick architecture across multi-lane `git diff`, sign off on core data structures and module layering |
| **Legacy event-controller migration** (CI / Code Review) | Deterministic rules + conditional multi-agent reasoning | Standard async Python Flow directly importing DBs and internal SDKs + `hmz exec` + Virtual Nous | Deterministic pre-filter rules, Pydantic structured output validation, idempotent write-back checks | Escalate high-risk changes or model disagreements to `Outworlder` |
| **Massive-scale theorem proving & research** (Lean / Auto-Research) | Recursive combinatorial search and multi-stage experiment evolution | `Humanize-Prover` (AND decomposition + OR speculative cancellation + live retrieval); `HMA` / `QDA` for mid-stage research | Lean / Nanoda single-load concurrent replay + shared `Service` cache; held-out validation sets and ablation controls | Upfront problem selection and hypothesis convergence, final academic paper polish |

Before kicking off any run, keep four plain, battle-tested field habits in mind: first, always configure hard `budget.duration` and `budget.cost` caps and run inside the `Fence` sandbox, never betting production safety on verbal prompt promises; second, keep always-loaded `AGENTS.md` strictly under 50 lines, checkpoint to disk and `/clear` at stage boundaries, and replace full-doc injection with passive Wiki index hints; third, inspect the critical path in `Exomyth` before scaling concurrency so you do not amplify single-lane inefficiency dozens of times over; fourth, treat Flows as first-class engineering code tracked in Git at pinned commits, and let real ablation numbers and cost ledgers decide which patterns survive.

All papers, repository URLs, and errata cited across the book are cataloged in [Appendix A | Papers, Repos & Practical Resource Index](/en/appendix/a-resources) and [Appendix B | Primary Source Audit & Version Errata](/en/appendix/b-errata-and-archive).

::: details Sources & Further Reading
- **Primary logs & public milestones**: Facts, dates, and quotes in this chapter are verified against Humanfia community engineering logs from September to December 2026, OpenAI's October 21 caching announcement, DeepSeek's `DeepInfer` 3FS cache disclosure, HuggingFace's PyBot experiment (November 17), Bespoke Labs Multi Agent Coordination Bench (November 19), and `humanfia/humanize` `v0.1.0` through `v0.3.0` release notes, archived in the anonymized primary-source verification log under `materials/research/`.
- **Related repos & PRs**: macOS Copy-on-Write optimization is in `humanfia/flowverse#19`; turn-end background process survival fix is in `humanfia/humanize#477` (request in `#465`); the full repo and paper index lives in [Appendix A](/en/appendix/a-resources).
- **Related stories**: [20 | 0.5s Lean Bug Hunt and the Orchestrator-Less Experiment](/en/stories/20-git-imitation-and-lean-bug) · [22 | "All the Meat Buried Under Plain Rice"](/en/stories/22-meat-under-white-rice) · [24 | "If It Had Converged, `hmz` Would Have No Reason to Exist"](/en/stories/24-neon-adventurer-guild-and-120k) · [18 | Bringing Human Back as a Node in Flow: 141-Agent 4D Kakeya and the MFCP Debate](/en/stories/18-outworlder-and-mfcp).
:::
