# Preface

Modern coding agents already demonstrate strong engineering execution and solid design judgment on small-to-medium coding tasks and personal workflows. Once a project grows into a complex system spanning dozens of modules, relying on a human to hand-craft prompts turn by turn, or steering direction through short single-session Human in the Loop iterations, quickly hits a hard scaling ceiling.

Four structural constraints set the throughput limit of single-session chat:

- **The intrinsic ceiling of context**: as sessions stretch out, compaction, forgetting, and attention dilution steadily drag down effective forward velocity;
- **Divergent model styles and engineering strengths**: models distribute their capabilities unevenly across architectural refactoring, surgical local tuning, and boundary auditing, leaving any single model prone to local optima;
- **Economic constraints**: unstructured trial-and-error burns through token budgets rapidly without delivering commensurate verified output;
- **The scale of real engineering and frontier research**: industrial software and scientific discovery span vast module graphs and multi-day horizons, demanding parallel execution, clear division of labor, and deterministic verification.

Those constraints push us past single-agent chat toward system-level **Agent Flow**: planning the end-to-end process from a workflow perspective that pairs crisp single-agent execution boundaries with multi-agent scheduling, verification gates, and automated failover across tasks ranging from single modules to ultra-scale engineering.

That is the core purpose of *Humanize Book*.

This open-source book chronicles the community discussions, architectural shifts, frontline engineering practices, and empirical research surrounding the Humanize ecosystem, updating roughly every two months:

1. Syncing newly validated engineering problems, benchmark findings, and collaboration methodologies from the community;
2. Tracking architectural evolution across the core runtime and companion toolchains in one verified archive.

Each edition keeps a tight rein on length, compressing or retiring dated transitional details so the design trade-offs, controlled ablation laws, and reusable workflows that survive real production stay sharp and accessible.

## Structure & Attribution Conventions

The book combines chronological progression with deep-dive thematic synthesis across three parts and nine chapters:

- **Part I ([Chapter 1](/en/chapters/01-humanize-1) to [Chapter 3](/en/chapters/03-humanize-2-runtime))**: traces the path from `Humanize 1`'s dual `RLCR` and `Flame-Chase` paradigms, through three architectural detours and one decisive subtraction, to the unified native async Python runtime `Humanize 2.0` (`hmz`) and its results across four frontier domains;
- **Part II ([Chapter 4](/en/chapters/04-flow-science) to [Chapter 6](/en/chapters/06-humanize-next))**: examines three foundational pillars in depth: the controlled empirical laws of `Flow Science`, bringing developers back into the control loop via first-class `Outworlder` and `Ai-chan` primitives, and scaling toward hundred- to million-agent concurrency in `Humanize NEXT`;
- **Part III ([Chapter 7](/en/chapters/07-model-differentiation) to [Chapter 9](/en/chapters/09-economics-infra-and-topologies))**: addresses the new production realities of late 2026: sharp model temperament divergence and role routing, `Manual Coding` alongside the 50-line context rule and Lean 4 formal gates, and sandbox compute cost inversion, the shared `Service` build layer, and three coexisting multi-agent topologies.

To protect privacy, ordinary community members appearing in chat logs are anonymized by engineering role, while core contributors and public authors, including Sihao Liu, Zijian Zhang, Ligeng Zhu, and myself (Chao Liu), retain their real names within the scope of publicly available records.

## Reading Guide

Two mutually reinforcing tracks run through the book:

- **Main Chapters ([Chapter 1](/en/chapters/01-humanize-1) to [Chapter 9](/en/chapters/09-economics-infra-and-topologies))**: present the full architectural arc, empirical ablations, and engineering playbooks, backed by complete repository and paper indices in [Appendix A](/en/appendix/a-resources) and source errata in [Appendix B](/en/appendix/b-errata-and-archive).
- **[Community Stories](/en/stories/) (five volumes)**: distill real midnight experiments, architectural debates, postmortems, and breakthroughs between March and December 2026 into standalone three-minute dispatches cross-linked with each chapter.

Next: [Chapter 1 | Humanize 1 & Dual Paradigms →](/en/chapters/01-humanize-1).
