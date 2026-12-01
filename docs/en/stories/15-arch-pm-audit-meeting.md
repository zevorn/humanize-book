# 15 | Three Main Sessions in Conference: Arch, PM, and Audit's "Meeting Defects"

<div class="story-meta">
  <span>Date: July 18 to 25, 2026</span>
  <span class="story-tag">#RoleIsolation</span>
  <span class="story-tag">#Arch-PM-Audit</span>
  <span class="story-tag">#ModelRouting</span>
  <div class="story-meta-links">

Related Chapters: [Chapter 5](/en/chapters/05-human-in-the-loop)

  </div>
</div>

Past 2 a.m. on July 18, 2026, Sihao Liu showed off a working setup he had just wired together in the group chat: a three-pane side-by-side `tmux` terminal with `Audit`, `Arch`, and `PM` running as three independent main sessions across the left, middle, and right panes. Beneath each main session sat 3 to 10 subagents, with every code change isolated inside its own Git `worktree`.

One community member took one look at the layout and cracked up: "Why does this sound like the Tang dynasty's Three Departments and Six Ministries? Is history really a circle?"

Splitting a coding agent that used to live in one crowded window into three distinct jobs started out of pure frustration. Previously, whenever a Human hammered out architecture with a single agent, the agent would pause halfway through to dispatch subagents and resolve branch merges. Design discussions tangled with construction-site logs, and the Human spent way too much time sitting idle waiting for one build round to wrap up before thinking through the next step.

Once split into three panes, each main session had a razor-thin mandate and even its own dedicated files:

- **`Arch`**: Only sits in meetings with the Human for brainstorming and Q&A, writing finalized architectural decisions into `meeting-notes.md`;
- **`PM`**: Never enters the meeting room; it watches `meeting-notes.md`, picks out slices with clear designs and clean boundaries, dispatches subagents into isolated `worktree` checkouts to implement them, and merges back to main. Whenever an entry looks vague or self-contradictory, it skips that item outright and is strictly forbidden from guessing on the Human's behalf;
- **`Audit`**: Writes zero business code and never joins design meetings; it inspects `PM`'s execution traces (`session.jsonl`), filters out everything `PM` skipped or where the notes clashed with the codebase, and compiles a list of "meeting defects" (labeled `work-audit.md` in the diagram below).

That split changed the Human's cadence completely. Sihao Liu spent 95% of his day focused solely on the middle pane, working through architecture with `Arch`. Whenever `Audit` surfaced a fresh batch of "meeting defects," he carried that checklist straight back to the `Arch` pane and patched the spec item by item. He compared the feeling to `pre-move` in chess: design, implementation, and auditing moved forward in parallel, freeing the Human from staring at a progress bar waiting for an agent to finish.

> "My core idea is simple: let each agent do one narrowest possible job. That way I can stay in meetings with Arch all day, continuously designing, without waiting for agents to finish."
> (Sihao Liu, July 18, 2026)

![Arch, PM, Audit, and Multi-Model Subagent Collaboration Flow](/figures/12-arch-pm-audit.svg)

*Multi-role collaboration topology evolved between July 18 and 25: `work-audit.md` corresponds to the "meeting defects" document discussed in the chat, and `Contractor` on the right is spun up on demand for urgent tasks.*

At noon that very same day, this three-pane setup got its second upgrade. Kimi K3, released just two days earlier, triggered a wave of hands-on testing in the group, and everyone quickly mapped out each vendor's temperament: GPT-5.6 Sol excelled at meticulous design and review, yet turned overly cautious the moment it wrote implementation code, casually erecting sprawling defensive frameworks; Claude Opus coded decisively, but its quota burn hurt; Kimi K3 plugged into native Kimi Code could run steadily for 12 hours on a single Enter key, worked briskly, and cost a fraction as much.

Sihao Liu simply split "thinking" and "bricklaying" across vendors: all top-level control sessions stayed on Codex + GPT-5.6 Sol for interactive design, parallel dispatch, merging, and review, **strictly barred from building code itself**. Actual implementation went to `PM`'s subagents routed to Kimi K3, Claude, or GLM, with a temporary `Contractor` spun up whenever an urgent task cut the line.

In the early hours of July 25, Claude Opus 5 dropped out of nowhere and kicked off a price war. Sihao Liu posted a billing snapshot from his self-built tracker `ai-usage`: over the same multi-model stretch, Claude accounted for 16% of his tokens but 20% of his bill, while Kimi accounted for 8% of his tokens and only 4% of his bill. He distilled four routing rules on the spot: GPT holds the crown for review and gatekeeping, Claude edges out Kimi on raw coding, Kimi leads cost-performance by a wide margin, and routing dynamically across providers based on remaining quota cuts total spend in half.

Looking at the cross-model diagram, one community member blurted out: "People are calling this `graph engineering` now." Sihao Liu immediately offered a grounded correction: what actually needs orchestration are stateful agents equipped with tools; chaining plain LLM calls into a graph takes just a few lines of ordinary code. Almost at that exact moment (8:20 a.m. on July 25), Zijian Zhang shared `humanfia/flowjanus`, the minimal abstraction prototype that would grow into Humanize 2. Manual role routing scattered across three `tmux` panes was about to crystallize into a unified programmable runtime.

---

**Postscript**: Arch / PM / Audit cleanly separated design authority, execution dispatch, and trace auditing through `meeting-notes.md` and `work-audit.md`, turning role-based model routing into community consensus. This field practice directly shaped Humanize 2.0's `Nous` multi-model configuration and `Outworlder`'s Human-Agent collaboration model. See [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop).
