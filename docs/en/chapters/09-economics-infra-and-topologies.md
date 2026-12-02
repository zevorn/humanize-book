# Economics, Infra & Topologies

Once inference speeds crossed hundreds of TPS, token prices fell sharply, and coding plus formal verification scaled tenfold in concurrency, the engineering cost ledger and physical bottlenecks inverted. Instead of API bills or token generation latency, the first components to saturate at scale became disk I/O, local RAM, CI runner queues, and human attention bandwidth.

Driven directly by those production bottlenecks, `hmz` evolved copy-on-write workspaces, a standalone shared `Service` layer, and a dedicated desktop control plane, while real-world multi-agent coordination branched into three coexisting topologies.

![Compute cost inversion, bottleneck migration, and three active topologies](/figures/09-infra-and-topologies.svg)

*Figure 9-1: Top: `1:1` to `100:1` sandbox-to-token cost inversion and three-stage bottleneck migration. Bottom: three structured multi-agent topologies replacing noisy bare message boards.*

## From `1:1` to `100:1`: Sandbox Cost Inversion and Bottleneck Shifts

Falling inference prices exposed the physical cost of execution sandboxes. On September 10, a university systems researcher auditing cloud bills showed sandbox compute already matching API spend **`1:1`** on general `DeepSeek V4 Flash` coding workloads, and surging to **`100:1`** over token spend on compute-heavy ALU RTL synthesis and large C++/Rust builds. Six days earlier (September 4), 1,000 agent sandboxes fanning out a routine `find` command had driven Ceph storage to **3M IOPS** and knocked a research cluster offline.

On the model side, **persistent KV caching** set the floor for long-horizon bills. On October 21, OpenAI extended API caching to 12 hours (with persistent Codex session caches for signed-in users) on the same day DeepSeek disclosed dedicating ~**100 PiB of 3FS SSDs** in `DeepInfer` to KV cache retention (3 days for agents, losing only 0.5% to 1% hit rate vs. 7 days). Autonomous `Opus 5.5` runs on large repositories routinely achieve **97.3% to 99%** cache hit rates.

Sustained billion-token spend, from OpenAI's 90th-percentile researcher averaging ~**$23,000/day** in November to a quant engineer in the group calmly spending **`$120k`/month** across 10 parallel Opus `attention head` sessions, rests on concrete industrial ROI. Citing Eli Lilly's **$67.2B** Q1 to Q3 2026 revenue (exceeding seven top AI labs combined) and a partner team achieving free **15%+** container speedups via `gcc -astra` (`-O4`) package rewrites, Ligeng Zhu summed up the economics simply: as long as end-to-end ROI stays positive, teams keep scaling compute until returns saturate.

Across the year, system bottlenecks migrated through three clear phases (Figure 9-1, Top): **from early-year token supply and TPS, to autumn disk I/O, local RAM, and CI runner queues (with mid-October GitHub Actions queues backed into the following week, monthly private quotas exhausted by day two, and frequent `gh issue` 429 rate limits), and finally onto human attention and sign-off bandwidth**, prompting interactive animated HTML documentation and lightweight single-window `/btw` workflows.

## Four Production-Driven `hmz` Upgrades

Every major architectural upgrade from `v0.1.0` (October 10) through **`Humanize Desktop 0.3.0`** (November 22) answered a live production bottleneck:

### macOS Copy-on-Write (CoW) Workspace Cloning

High-parallelism `Flame-Chase` runs initially copied entire repositories per lane, stalling in `readying` under heavy disk contention even on 100-core workstations. Adopting **macOS Copy-on-Write (CoW)** (`humanfia/flowverse#19`) deferred block allocation until actual file writes and eliminated workspace startup I/O spikes.

### Extracting the Fourth `Service` Layer for Shared Builds and CI

On November 16, to eliminate GitHub Actions bottlenecks and hundred-agent redundant Mathlib/dependency rebuilds inside separate sandboxes, Zijian Zhang expanded the architecture to four layers by splitting out a standalone **`Service` layer** alongside direct `codex app server` integration:

```mermaid
flowchart TB
    M["Model Layer: Heterogeneous models & token supply"] --> H["Harness / Flow Runtime: hmz orchestration & budget guards"]
    H --> E["Environment Layer: Isolated worktrees & Fence sandbox"]
    H --> S["Service Layer: Cross-env commit-cached CI & shared builds"]
    E -. "Forward lake / build requests" .-> S
```

`Service` caches CI outcomes globally by exact commit SHA so leaf unit tests never rerun redundantly, while intercepting sandbox `lake` requests into a shared cluster build service so every proposition compiles once.

### Cross-Turn Background Process Survival (`#477`) and Session Isolation

Systems and ML workflows routinely use `setsid` or `nohup` inside a turn to launch background vLLM servers or multi-hour GPU training jobs. On October 17, `humanfia/humanize#465` reported that turn-end process-tree cleanup was killing those background jobs and asked for them to outlive the session, alongside reports of automated runs polluting local Codex sidebar history. Merged on October 18 as `humanfia/humanize#477` and shipped in `v0.2.1` on October 20, the fix delivered cross-turn background job survival and isolated macOS automated session directories.

### Splitting Vibe and Auto Cleanly: `Humanize Desktop 0.3.0`

Recognizing that unattended **Auto Working** and high-frequency interactive **Vibe Working** demand fundamentally different interfaces, Zijian locked in **"Remote Daemon + SSH Tunnel + Local GUI"** and open-sourced **`Humanize Desktop 0.3.0`** (Apache-2.0, macOS and Windows + WSL 2) on November 22, unifying 13-CLI control, hard budgets, `Fence`, `Outworlder` forms, `Exomyth` flamegraphs, `Ai-chan`, and SSH/EasyTier networking. Watching models take over six VP1902 FPGAs directly over bare `ssh` on November 29 sharpened the next priority: **"massive numbers of sessions, not just massive numbers of environments."**

::: info Community Story | "All the Meat Was Buried Under Plain White Rice"
The team quietly built a desktop client combining 13 CLIs, `Exomyth` flamegraphs, and `Ai-chan`, only for veteran group members to discover mid-chat that "Desktop had been built ages ago"; around the same time, a demo video with just over a thousand views sparked direct outreach from early-stage investors. [Read the full story: 22 | "All the Meat Buried Under Plain Rice" →](/en/stories/22-meat-under-white-rice)
:::

## Multi-Agent Topologies Have Not Converged: Why `hmz` Exists

One approach has repeatedly failed at scale: **unconstrained bare message-board swarms**. Free-spawn `Astra Ultra` tests burned a third of tokens on chatter with 60% idle `sleep` loops; HuggingFace's November 17 PyBot experiment (1,000 `DeepSeek V4.1 Flash` agents on a Slack-style board building 630k lines of Python) generated **175,000 messages** across ~8,000 PRs; and Bespoke Labs' November 19 **Multi Agent Coordination Bench** confirmed that unstructured 8-agent boards gain almost nothing beyond raw trial count.

To bound coordination noise, field engineering currently runs three viable topologies in parallel (Figure 9-1, Bottom):

1. **Orchestrator-Less Git-Native Gating**: Sihao Liu deleted centralized orchestrators on October 9 in favor of GitHub Issue `blocks` / `blocked by` dependencies, ≤1,000-line PR caps, unbypassable CI/CD (40% of the win), and merge-triggered wakeup scripts: **"most orchestration workflows are just a poor imitation of Git, because Git was the original harness built for humans."**
2. **Shared Task Board & Tiered Role Permissions ("Adventurer's Guild")**: structured task boards with scoped tool permissions and event-driven wakeups, such as dedicated lightweight `reader` agents or 10 Opus `attention head` sessions backed by a housekeeping cleanup agent.
3. **Deterministic Top-Level `@flow` + Shallow Specialist Subagents (Humanize Mainline)**: outer Python `@flow` enforces hard budgets, `Fence` isolation, shared `Service` caches, and `Outworlder` gates (delivering higher effective TPS, context-reset durability, and heterogeneous diversity) while dispatching inner tasks via Chapter 7's RPG matrix. As Ligeng Zhu noted on November 26, prompt-level Markdown rules are rapidly absorbed by next-generation SFT, RL, and On-Policy Distillation (**`OPD`**), whereas cross-session Flow harnesses endure far longer, matching Sihao Liu's **Five Harness Axioms** that a harness exists to generate high-quality rollouts faster than successive model releases absorb them.

When a practitioner remarked on December 1 that "every team still has its own setup with zero convergence," Zijian Zhang replied in one sentence:

> **"If it had converged, `hmz` would have no reason to exist."**

As long as model temperaments, formal/hardware verifiers, and coordination topologies continue evolving, engineers need a clean, programmable runtime with hard budgets and kernel sandboxes to test new workflows on real clusters and feed winning patterns into the next generation.

::: info Community Story | "If It Had Converged, `hmz` Would Have No Reason to Exist"
The `Gemini 4 Neon` turnaround, a `$120k`/month Opus setup with ten attention heads, and the "isekai adventurer's guild" topology all collided in one afternoon, until Zijian Zhang summed up `hmz`'s entire mission in a single sentence. [Read the full story: 24 | Gemini 4 Neon, Guild Board & $120k/mo →](/en/stories/24-neon-adventurer-guild-and-120k)
:::

## Field Cheat Sheet and Long-Term Horizon

Use the quick-reference matrix below to select a starting workflow, verifier stack, and human gate for new tasks:

| Task Type | Problem Characteristics | Recommended Flow & Composition | Core Verifiers | Human Intervention Points |
| --- | --- | --- | --- | --- |
| **Greenfield software build** | Constraint satisfaction (CSP) | `humanize1:gen-idea` → `gen-plan` → `rlcr`, or `rlar` / `ralph_loop` + heterogeneous review | Unit/integration tests, lint/type checks + independent heterogeneous Reviewer | Front-load quantitative acceptance in Plan, hold key interface contracts, final merge |
| **Kernel & performance tuning** (CUDA / VLIW / quantization) | Scalar optimization (`min f(x)`) | `flame_chase`, `Parallel FC · Git/PR Lite` + progressive targets + `fixed_interrupt` | Real-hardware execution, numerical checks, held-out latency/TPS benchmarks | Define anti-cheating benchmarks & quotas, audit suspicious shortcuts |
| **Complex OS & systems architecture** | Multi-objective coupling, no single scalar score | Custom gated Flow + parallel worktree skeletons + `Outworlder` gate + `Ai-chan` | End-to-end system, concurrency, and fault-injection suites; Lean / TLA+ invariants | Manual `git diff` skeleton selection, core data schemas & protocols |
| **Legacy controller migration** (CI / Code Review) | Deterministic rules + conditional multi-agent reasoning | Async Python Flow directly `import`ing DBs/SDKs + `hmz exec` + Virtual Nous | Pre-filter rules, Pydantic schema validation, idempotent write-back checks | Escalate high-risk diffs or model disagreements to `Outworlder` |
| **Ultra-scale theorem proving & research** (Lean / Auto-Research) | Recursive combinatorial search & multi-stage experiments | `Humanize-Prover` (AND/OR DAG + live retrieval); `HMA` / `QDA` for mid-stage experiments | Single-load Lean / Nanoda replay + shared `Service` cache; held-out ablations | Upfront problem formulation & top-level theorem sign-off, final paper polish |

Four baseline habits prevent most operational failures: always set hard `budget.duration` and `budget.cost` caps inside `Fence`; keep `AGENTS.md` ≤ 50 lines with stage `/clear` resets and passive Wiki pointers; profile critical paths in `Exomyth` before scaling concurrency; and version-lock Flows in Git backed by controlled ablations.

Looking five to ten years ahead, when one unified Agent Flow infrastructure hosts **100T-parameter models** running at **1K TPS**, orchestrating **1 million concurrent agents** across **1 million execution environments and containers** for **1 million continuous minutes**, every verification gate, failover graph, and ablation law forged on today's clusters becomes the scaffolding for tackling controlled nuclear fusion, intractable disease, and foundational science.

Ad Astra, to the stars.

::: details Sources & Further Reading
- **Primary logs & milestones**: Verified against Sep–Dec 2026 Humanfia logs (`materials/research/` Dossier 10), OpenAI (Oct 21) and DeepSeek `DeepInfer` caching disclosures, HuggingFace PyBot (Nov 17), Bespoke Labs Coordination Bench (Nov 19), the Nov 13 MFCP closing vision, and `humanfia/humanize` `v0.1.0`–`v0.3.0` releases.
- **Repos & PRs**: macOS CoW (`humanfia/flowverse#19`), background job survival fix (`humanfia/humanize#477`, request in `#465`), [Appendix A | Papers & Repo Index](/en/appendix/a-resources), and [Appendix B | Sources & Errata](/en/appendix/b-errata-and-archive).
- **Related stories**: [18 | Outworlder, 141 Agents & MFCP Q&A](/en/stories/18-outworlder-and-mfcp) · [20 | 0.5s Lean Bug Hunt & No Orchestrator](/en/stories/20-git-imitation-and-lean-bug) · [22 | "All the Meat Buried Under Plain Rice"](/en/stories/22-meat-under-white-rice) · [24 | Gemini 4 Neon, Guild Board & $120k/mo](/en/stories/24-neon-adventurer-guild-and-120k).
:::
