# Preface

Current agent tools already show impressive engineering ability and real aesthetic judgment on day-to-day coding and personal tasks. Once projects grow larger and business scenarios get more complex, however, relying on a human to hand-write prompts or run short human-in-the-loop iterations inside a single session stops scaling for industrial-grade software development.

Put differently, when we try to use agents to produce industrial-grade code at scale, the familiar workflow of chatting back and forth, tweaking prompts by hand, and continuously steering execution runs straight into a ceiling.

Several stubborn constraints sit behind that ceiling:

- **The hard ceiling of context**: as sessions stretch out, compaction, forgetting, and attention dilution gradually drag down real forward progress;
- **Differences in model style and engineering execution**: different models distribute their strengths unevenly across architectural refactoring, fine-grained tuning, and edge-case review, so a single model easily gets stuck in a local optimum;
- **Economic constraints**: blind trial-and-error without structured orchestration burns through token budgets fast without delivering matching output;
- **The intrinsic need to scale**: real engineering and frontier scientific problems span huge numbers of modules and long timelines, naturally demanding parallel execution, division of labor, and objective verification.

These constraints push us toward **Agent Flow**: stepping up from single-agent chat to multi-agent system collaboration, planning the end-to-end process from a higher Flow perspective that balances how a single agent is used with how multiple agents are orchestrated, covering everything from quick tasks to large-scale engineering.

That is the core goal of *Humanize Book*.

This handbook records my notes on the community discussions, technical evolution, real-world engineering practices, experimental attempts, and research judgments surrounding the Humanize project. It evolves iteratively, with a planned update cycle roughly every two months:

1. Syncing the latest questions and methodologies the community cares about;
2. Tracking the project's latest architectural shifts and reflections in one organized archive.

Every update keeps a tight rein on length, trimming and retiring material that has gone stale or no longer warrants attention, so the community's latest observations, agent workflows, practical solutions, research features, and field results stay sharp and clear.

## Style & Conventions

For now, the book is told in linear chronological order. As more material piles up, I will further compress earlier sections to distill what truly matters and drop whatever has become outdated.

To protect privacy, ordinary community members mentioned in group records are anonymized or omitted by name, while core Humanize authors retain their real names within the bounds of publicly available information.

To keep the narrative moving smoothly across chapters, the text often opens each phase with an interesting or pivotal discussion from Sihao Liu (creator of Humanize) to introduce the key developments that follow.

## Reading Guide

The book is organized around two mutually reinforcing tracks:

- **Main Chapters ([Chapter 1](/en/chapters/01-humanize-1) to [Chapter 9](/en/chapters/09-economics-infra-and-topologies))**: unfolding sequentially across `Humanize 1` and its dual paradigms, the architectural subtraction toward `2.0`, the `Humanize 2.0` runtime, `Flow Science`, bringing humans back into the loop (`Coach Mode` → `Outworlder` / `Ai-chan`), `Humanize NEXT`, model differentiation and role assignment, paradigm and context governance alongside formal gates, and finally compute economics, infrastructure evolution, and multi-agent topologies. Papers, repositories, and historical errata are gathered in [Appendix A](/en/appendix/a-resources) and [Appendix B](/en/appendix/b-errata-and-archive).
- **[Community Stories](/en/stories/) (26 pivotal dispatches across five volumes)**: turning real experiments, debates, blowups, and breakthroughs from the community between March and December 2026 into standalone three-minute reads, cross-linked in both directions with the main chapters.

Let's head into [Chapter 1 | Humanize 1 & Dual Paradigms →](/en/chapters/01-humanize-1).
