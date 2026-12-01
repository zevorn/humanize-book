# 05 | Spending 80% of the Time Pleasing Codex: Long-Tail Whack-a-Mole and Folk PID

<div class="story-meta">
  <span>Date: April 10 to 14, 2026</span>
  <span class="story-tag">#LongTailConvergence</span>
  <span class="story-tag">#Cybernetics</span>
  <span class="story-tag">#PIDAnalogy</span>
  <div class="story-meta-links">

Related chapter: [Chapter 1 | Humanize 1 & Dual Paradigms](/en/chapters/01-humanize-1)

  </div>
</div>

At 8:18 AM on April 11, a member dropped a screenshot of a halted terminal into the chat, completely baffled: "The task is not even done yet. Why did it just stop at round 42?"

The night before, someone else had posted a play-by-play of sending a subagent to escort an RLCR run: grinding from round 6 through round 11 with a clean branch and landed patches, only to slam into a Codex server-capacity warning right before the round 11 review prompt. By mid-April, as people pushed Humanize 1.0 onto larger real-world repositories overnight and across multi-day runs, everyone hit the same invisible wall: the loop spun up like a perpetual-motion machine, yet struggled miserably to land cleanly.

The auto-sanitized methodology Issues collected earlier in April had already caught the symptoms on tape. `Issue #54` logged four straight rounds patching the same subsystem: squash one local bug, and the next review uncovered a new flaw right beside it, burning over half the implementation rounds for minimal net progress. `Issue #57` was even rougher: after 19 rounds, the post-mortem showed all acceptance criteria were done in the first 4 rounds, while the remaining 15 rounds cycled endlessly through "fix -> regress -> fix again" inside the same resource lifecycle.

Between April 11 and 14, the group boiled that frustration down into two catchphrases that stuck: **"long-tail whack-a-mole"** and the **80/20 rule**. During the first 20% of wall-clock time, the Builder sweeps across the repo laying down features and scaffolding, burning tokens like an open floodgate. Once the backbone is in place and P0/P1 defects are gone, only P2/P3 edge cases remain. The Builder edits a handful of lines per round, while Codex peers through a magnifying glass and always manages to pull one more nit out of the cracks. Do the math and roughly 20% of the time finishes the core task, while a full 80% goes into "coaxing Codex into signing off."

> "The 80/20 split across the whole RLCR loop is unmistakable: in the first 20% of the time, the Builder burns 80% of the tokens; in the last 80% of the time, the Builder burns just 20% of the tokens."

![Long-tail convergence curve of Builder and Reviewer](/figures/04-long-tail-curve.svg)

How do you climb out of this long-tail bog? At noon on April 11, the chat erupted into a heated brainstorm. One member joked that Humanize felt just like OpenReview at an academic conference with endless back-and-forth rebuttals, and proposed keeping the same Codex session alive instead of reviewing from scratch every round. Others shot that down fast: chatting repeatedly with the same Reviewer lets Claude learn its tendencies and smooth-talk Codex into a rubber stamp (reward hacking).

Another faction pushed in the opposite direction: since a single Reviewer staring only at the latest commit suffers from tunnel vision, run five heterogeneous Reviewers from different angles each round, let them critique and run a structured rebuttal, and spend more tokens per round in exchange for faster overall convergence. A control-engineering veteran brought in cybernetics: treat Reviewers as sensors; reaching steady state requires feedback, and multiple orthogonal sensors stabilize a system much faster. Another hands-on member went straight to the prompt, forcing the Reviewer to inspect git history so that a wall of tiny patches immediately tripped an alarm for local oscillation.

Once the control-theory frame landed, the metaphor snowballed. On April 10 someone asked whether a PID controller could speed up convergence; by April 14 the group had diagnosed this "chaotic dynamical system." Letting Builder and Reviewer ping-pong back and forth invites binary local oscillation unless you add damping and integral memory of past trajectory.

That day we updated Humanize with this "folk PID" design and opened **PR #81**, feeding cumulative commits plus the last three rounds of Summaries and Reviews into the Reviewer's context. The PR description earnestly assigned each letter a job: the gap between the Goal Tracker and acceptance criteria served as the proportional term `P`, multi-round history as the integral term `I`, and the current round's delta as the derivative term `D`.

A great twist followed almost immediately. Two days later in the early hours of April 16, Sihao Liu turned PID into a quant-trading gag, proclaiming Humanize was actually a "mid-frequency PID arbitrage algorithm" harvesting productivity spread between Builder (ask) and Reviewer (bid), leaving the group laughing so hard people could barely breathe. Looking back two months later, everyone reassigned which component mapped to P, I, and D all over again. By late May, Sihao's real-world stop-loss policy shrank to one plain sentence: **once the Reviewer only has P2s left, the Human calls stop.**

Going full circle cleared everyone's head: LLM-driven workflows are probabilistic systems. "Folk PID" worked nicely as shared engineering shorthand for oscillation, history memory, and convergence speed, not as a precision-tunable industrial controller. The real fix meant stepping outside a single hardcoded loop and matching different problem types to different Flows.

---

**Postscript**: This tug-of-war over long-tail whack-a-mole and "folk PID" drew a crisp outline around Humanize 1.0's limits: RLCR excels at driving clear requirements over an acceptance line, yet it cannot decide for the Human when to stop, nor does it transfer cleanly to open-ended performance tuning. It directly inspired later Flame-Chase heterogeneous relays and lighter workflow designs; see [Chapter 1 | Humanize 1 & Dual Paradigms](/en/chapters/01-humanize-1) for the full progression.
