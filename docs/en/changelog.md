# Changelog

This page logs every major structural revision, content addition, terminology calibration, and pruning pass for *Humanize Book*. As outlined in the [Preface](/en/chapters/00-preface), I plan to ship a fresh iteration roughly every two months, with each release documented in its own section below.

---

## v2.0.0 (2026-12-01)

Rebuilt from the single-file August 2026 community chronicle into a dual-track open-source e-book covering **Humanize 1 -> Humanize 2.0 -> Flow Science -> Humanize NEXT -> late-autumn to early-winter 2026 community consensus**, rewritten throughout in direct, first-person engineering prose.

### Added
- **Dual-track e-book site architecture**: Adopted `VitePress` and `vitepress-plugin-mermaid` with chapter sidebar navigation, on-page outlines, local full-text search, light/dark appearance switching, and automated GitHub Pages deployment.
- **Main text expanded to Preface + 9 Chapters + 2 Appendices**:
  - [Preface](/en/chapters/00-preface): Explains the four ceilings of single-prompt chats once projects scale up, why we moved toward Agent Flows, and the bi-monthly pruning cadence.
  - [Chapter 3 | Humanize 2.0 Runtime](/en/chapters/03-humanize-2-runtime): Breaks down the four-layer architecture of `humanfia/humanize` (`hmz`), core vocabulary, the subtraction from 118 glue files to 7, five-step hands-on code across 13 native CLIs, and public results across four frontier domains (including `QDA`).
  - [Chapter 4 | Flow Science](/en/chapters/04-flow-science): Adds the six-class mathematical taxonomy of tasks, six ablation axes, and five empirical laws (four-benchmark ablations, heterogeneous diversity, Git/PR test-gated parallelism, progressive goals with `fixed_interrupt`, and the 29.8% to 45.0% long-horizon thinking-budget collapse).
  - [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop): Connects `Coach Mode`, `Monitor Loop`, and `Arch / PM / Audit` straight into Humanize 2.0's native primitives `Outworlder` and `Ai-chan`.
  - [Chapter 6 | Humanize NEXT](/en/chapters/06-humanize-next): Covers the four system-level requirements, `Exomyth` flamegraphs, `CogAnchor` cross-environment session migration, `Fence` sandboxing at 194 concurrent sessions on one host, and the `Humanize-Prover` 4D Kakeya case study (141 peak concurrency, 40.6 hours, 1.38 million lines of Lean, ~94x speedup).
  - [Chapter 7 | Model Differentiation & Roles](/en/chapters/07-model-differentiation): Dissects `Opus 5.5`'s throughput leap and three boundaries, `GPT-6 Astra` / `GPT-6.2` rate cuts, over-defensive code, and the Minecraft redstone reversal, `Gemini 4 Neon`'s reputation turnaround and `Antigravity` compliance boundary, fast Chinese model lineups, and an RPG-style role matrix.
  - [Chapter 8 | Paradigms, Context & Formal Gates](/en/chapters/08-paradigm-context-and-formal-gates): Traces the shift away from upfront perfect specs toward `Manual Coding`, `Reference Coding`, and intermediate contract layers; "beta-amyloid" context buildup and auto-memory limits; the 50-line `AGENTS.md` rule and passive Wiki indexing; plus 0.5-second Lean bug hunting, `Proof Factory`, and `lean spec coding`.
  - [Chapter 9 | Economics, Infra & Topologies](/en/chapters/09-economics-infra-and-topologies): Examines the `1:1` to `100:1` sandbox cost inversion, KV Cache economics, and three bottleneck migrations; four production milestones in `hmz` (CoW, standalone `Service` layer, `#477`, and `Humanize Desktop 0.3.0`); three unconverged practical multi-agent topologies; and a task-to-Flow quick reference table.
  - [Appendix A](/en/appendix/a-resources) & [Appendix B](/en/appendix/b-errata-and-archive): Indexes 13 official repositories, 6 core papers, talks, and podcasts alongside version lineage and terminology errata.
- **All-new [Community Stories](/en/stories/) (5 Acts, 26 Stories)**: Turns community experiments, architecture arguments, production blowups, and open-source launches from March to December 1, 2026 into 26 standalone field chronicles bidirectionally linked with the main chapters.
- **23 unified English vector SVG diagrams and 3 new primary research dossiers**: Full architectural and empirical SVG coverage across Chapters 1 to 9 plus primary audit notes `materials/research/08`, `09`, and `10`.

### Structure & Style Changes
- Repurposed the root `README.md` into the repository cover page, major-release summary, and direct index to every chapter and story act.
- Clarified the actual lineage connecting the May `h2-dev` HTML PoC, June's `oh-my-humanize` (archived October 5), and the official Humanize 2.0 (`humanfia/humanize`) started in July.
- Calibrated the entire manuscript into plain, continuous, first-person engineering prose; standardized `Human` and coding-task terminology; stripped dashes, buzzwords, and hype; moved archival verification boundaries into end-of-chapter collapsible boxes and Appendix B; attributed core contributors by real name while anonymizing ordinary community members by role.

### Trimmed & Removed
- Removed outdated early H2/H3 roadmaps and replaced them with the full-year 2026 architectural subtraction and Humanize NEXT lineage diagram.
- Stripped defensive citation disclaimers and local absolute file paths scattered inside the main prose.

---

## v1.0.0 (2026-08-05 to 2026-09-09)

Initial release of *Humanize Book*, published as a single root `README.md` documenting the early evolution and primary-source verification of the Humanize community from January to August 5, 2026.

### Highlights
- Completed the Preface, four original chapters (Birth of Humanize, From One Loop to a Flow, Keeping Humans in Sync with Agents, Harness as a Methodology), and Appendix A.
- Established the `materials/` archive with redacted high-recall group logs from March to July 2026, key milestone timelines, a link citation index, primary audit dossiers `00` through `07` and `99`, and 11 first-edition charts.
- Between August 6 and September 9, 2026, added community field cases, the Arch / PM / Audit workflow diagram, initial `Human` terminology normalization, and structural paragraph cleanup.
