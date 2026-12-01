# 11 | The Mistake Notebook We Deleted Ourselves: Huge Speedups Often Hide Next to Failures

<div class="story-meta">
  <span>Date: May 8 & June 10, 2026</span>
  <span class="story-tag">#MemorySystems</span>
  <span class="story-tag">#MistakeNotebook</span>
  <span class="story-tag">#SearchPruning</span>
  <div class="story-meta-links">

Related chapter: [Chapter 4 | Flow Science](/en/chapters/04-flow-science)

  </div>
</div>

At 5:00 AM on May 8, 2026, a chat about Claude Code's newly launched auto-memory and `auto-dream` features rapidly turned into a support group for casualties. Just as one member excitedly wired up multi-agent dreaming to consolidate memory, Sihao Liu poured cold water on it: turn it off right away, because `auto-memory` had already wrecked his `CLAUDE.md` files across multiple projects.

A developer brought up Christopher Nolan's film *Inception*: inside a coding Agent, `CLAUDE.md` holds constitution-level top priority, so letting an Agent silently rewrite it in the background means a single off-base turn poisons your highest rules while the Human sleeps. By 10:00 AM, the thread expanded to flashy external memory plugins: vector databases, knowledge graphs, and `ClaudeMem`. One engineer who had tripped over all of them shrugged and gave the blunt verdict: after wrestling with GraphRAG, when you actually sit down to write code, the thing that really works is keeping a few Markdown files and searching them live with `grep` and `rg`.

Everyone quickly spotted the root issue: recording lessons is trivial, while judging which old lesson has expired is brutal. Training a model to delete its own constitution-level instructions is practically training it to jailbreak itself. That morning, the chat arrived at what looked like a bulletproof compromise: keep global configuration lean, and maintain one disposable scratchpad per task (such as `findings.md` in `planning-with-files`, `Surprise & Findings` in OpenAI ExecPlan, or `bitlesson.md` in Humanize) so root rules stay clean.

Logging stumbles in a per-task "mistake notebook" to warn the Agent not to step in the same hole twice looked like textbook engineering. Barely a month later, a kernel-optimization experiment blew that conventional wisdom apart.

At noon on June 10, Sihao Liu walked the group through an ablation on `humanize:opt`. The initial loop design was dead simple: whenever an iteration regressed performance, jot it down in a local mistake notebook so later rounds would not retry it. Yet in the controlled comparison, deleting that carefully curated mistake notebook completely made the final performance jump sharply:

> "What genuinely surprised me is that when you do not maintain that 'mistake notebook,' results get dramatically better, because massive performance gains often sit right next to a failed attempt."

That single line lit up every performance engineer in the room. When writing low-level GPU kernels, plenty of theoretically sound ideas regress on the first shot only because one register tuning knob was slightly off or the benchmark script had a quirk. A Human expert checks the theoretical speed of light and debugs what went wrong in the run. Newer models, however, follow instructions with extreme literalism: once the mistake notebook states a direction failed, the model treats that sentence as absolute law and prunes away the entire goldmine sitting adjacent to the misstep, steering clear of it forever.

A veteran kernel tuner nodded immediately, recalling how often a model poked at an approach once, hit a snag, and sentenced the whole family of ideas to death. Another member piled on: even without a mistake notebook, a Human steering note sent hours earlier would survive several context compactions, with the model still parroting it verbatim long after the problem had shifted.

Someone on the thread quickly sketched a theoretical remedy. A systems developer pointed to the paper *Runtime Governance for AI Agents* (`arXiv:2603.16586`) and worked out a quick table by hand: a raw mistake notebook turns toxic because it treats every misstep as an equal-weight, permanent scarlet letter. If you keep memory at all, you must attach an `evidence score` and a `decay rate`, turning it into a leaky integrator that forgets over time. Pick a decay factor of `γ = 0.8` so old entries lose 20% weight each step (halving roughly every three steps): single exploratory misses do not draw harsh penalties, sustained drift triggers a response, and returning to the right track lets old marks fade out.

The formula looked sleek, yet when it came time to make the engineering call, Sihao took an even sharper cut: the model's own context window and compaction already introduce implicit decay, whereas bolting an explicit decaying scorer on the outside is tricky to tune and still risks premature pruning. So the mistake notebook in `humanize:opt` was deleted outright, handing freedom of exploration back to the codebase and real hardware benchmarks.

---

**Postscript**: Deleting that mistake notebook taught the team the hidden cost of letting externalized memory lock down the search space. In Humanize 2.0's Flow Science experiments, that lesson hardened into two strict rules: terminate stale long sessions decisively and keep only benchmark-verified code in the workspace, while rotating heterogeneous models (Flame-Chase) to inject fresh diversity so no single memory trail prematurely kills a real breakthrough. For the experiments and full dataset, see [Chapter 4 | Flow Science](/en/chapters/04-flow-science).
