# 20 | "Most Orchestration Workflows Are Just Clumsy Imitations of Git": 0.5-Second Lean Bug Hunting and the Orchestrator-Free Experiment

<div class="story-meta">
  <span>Date: October 4 to October 14, 2026</span>
  <span class="story-tag">#LeanVerification</span>
  <span class="story-tag">#OrchestratorFree</span>
  <span class="story-tag">#GitHubIssues</span>
  <div class="story-meta-links">

Related Chapters: [Chapter 8](/en/chapters/08-paradigm-context-and-formal-gates) · [Chapter 9](/en/chapters/09-economics-infra-and-topologies)

  </div>
</div>

In the early hours of October 5, 2026, Ligeng Zhu announced in the group that Humanize had reclaimed first place on the `Lean-Eval` formal verification leaderboard using its updated distributed DAG workflow. Everyone was still celebrating when I checked my phone that morning, until just past 9 a.m., when Sihao Liu dropped a set of numbers that left the whole chat stunned.

A few days earlier, Claude Code creator Boris Cherny had publicly demonstrated verifying the Claude Agent SDK with `Opus 5.5`, Lean, and TLA+, pulling 16 bug-fix PRs out of a handful of short prompts. Following that thread, Sihao Liu spent five hours having `Opus 5.5` model his hand-written orchestration workflow in Lean 4 to hunt for defects. As soon as the run finished, he typed one line into the chat:

> "Lean reproduced in 0.5 seconds a bug that took Astra 71 minutes of review to find, and uncovered 5 more bugs Astra missed. I am genuinely stunned in my chair."

Half a second against 71 minutes, plus five bugs that had slipped right past review. A heavy automation user copied the playbook immediately, produced four compiling Lean files, and caught serious bugs in his own concurrent state machine on the first try. The chat lit up; a university computer systems instructor joked about putting Lean into elementary school textbooks, and Ligeng Zhu didn't miss a beat: "Kid, what is 3 + 4? Kid answers: I don't know, but I know it equals 4 + 3. Kindergarten taught abelian groups today."

An even more telling moment happened that same afternoon. Sihao Liu ran `Opus 5.5` through multi-round iterations with Astra reviewing, without any hardcoded external stop hook. After 12 rounds, the model voluntarily halted on its own and calmly reported back to the Human: "Although Astra can still find a few high-risk issues, the trend has converged on rare compound edge cases; pushing further will hurt development efficiency." Reading that log, Ligeng Zhu remarked that the model had touched "a whole new level of understanding."

While the broader industry was busy designing nested multi-agent master brains and self-organizing swarms, Sihao Liu swung the axe the other way. On October 4, he drew a hard line: "A good CI/CD pipeline is test-time compute scaling for software engineering." Development, testing, and production clusters were cleanly decoupled, every PR stayed under 1,000 lines, and gates were strictly non-bypassable. By October 9, he deleted his complex centralized Orchestrator altogether and wrote just a few stark rules into the repository's `CONTRIBUTING.md`: before doing work, open a GitHub Issue with explicit `blocks` and `blocked by` dependencies; whenever a PR passes CI and merges into main, a small deterministic script wakes up the newly unblocked downstream issues and launches fresh agents to claim them.

No central scheduler carried a bloated global context issuing orders from above. Each subagent only read its own Issue and the current repo state, yet the commit history naturally grew clean parallel branches. Sihao Liu dropped a hot take in the group that went viral immediately:

> "I feel like most so-called orchestration workflows are just clumsy imitations of Git."

Someone right beside him added the punchline: "Because Git was the harness built for Humans." He also shared a practical tip: when fanning out concurrent PRs, task a supervising agent solely with watching for "friction" between subagents and patching the workflow scripts on the spot wherever things snag.

Once this stripped-down mechanical setup collided with `Opus 5.5`'s hundred-token-per-second throughput, however, the bottleneck simply moved somewhere else and exploded. Just five days later, on October 14, Zijian Zhang reported a comical new choke point: what slowed down `hmz` merges was no longer the models at all, but **GitHub Actions Runners**. The CI queue backed up into the following week, forcing them to squash a pile of independent PRs into one mega-PR just to land on main, while high-frequency `gh issue` calls started tripping platform rate limits. Two days later, Sihao Liu summed up the ten-day lesson with a hardware analogy: "A clever microarchitecture loses to cranking the clock speed up 10x." First you run out of tokens, then you run out of sandbox machines, and then you jam the CI queue solid. Watching that orchestrator-free experiment unfold drove home a real truth: handing deterministic state transitions back to mechanical scripts and Git often lets you hit real-world throughput ceilings far sooner than stacking another master brain on top.

---

**Postscript**: From 0.5-second formal bug detection to replacing a centralized orchestrator with `CONTRIBUTING.md`, those ten days pushed deterministic mechanical control and feedback speed to the limit. For full breakdowns of formal gates and orchestrator-free Git-native scheduling, see [Chapter 8 | Paradigms, Context & Formal Gates](/en/chapters/08-paradigm-context-and-formal-gates) and [Chapter 9 | Economics, Infra & Topologies](/en/chapters/09-economics-infra-and-topologies).
