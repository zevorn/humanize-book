# 07 | The Night /goal Shipped: From Celebration to a Worktree Breakout

<div class="story-meta">
  <span>Date: May 1 to 6, 2026</span>
  <span class="story-tag">#CodexGoal</span>
  <span class="story-tag">#WorktreeIsolation</span>
  <span class="story-tag">#ConstraintSolving</span>
  <div class="story-meta-links">

Related chapter: [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime)

  </div>
</div>

At 1:00 AM on May 1, 2026, the group was venting over the wreckage of free-chatting multi-agent teams: leave team mode running for a day or two and members start rambling over stale state. One person summed it up cleanly: "Think of Agents as neurons. We want orderly firing; disorderly firing is a seizure." At dawn, another member posted a painful bill: one overnight Humanize loop burned 1.5B tokens, chewing through a quarter of a weekly quota in a single day.

Just as everyone worried about external scaffolds devouring quotas, a release screenshot flooded the chat: **Codex CLI `0.128.0`** had just dropped with native `/goal` under `/experimental`. The release blurb knew how to push buttons: "Our take on the Ralph Loop, letting goals stay alive across conversation turns and never stopping until they are achieved."

The chat lit up immediately. Persistent loops once duct-taped together from dozens of shell hooks had moved straight into the Core Runtime: goals persisted across turns, idle sessions auto-resumed, and pause, resume, and clear came built in. The next few days felt like a honeymoon. Members handed `plan.md` from Humanize `gen-plan` straight to `/goal` with one prompt ("follow the plan") and came back raving: where RLCR felt slightly stiff switching between building, testing, and reviewing, `/goal` seemed to blend coding, self-testing, and self-review into one smooth pipeline.

By early evening on May 5, theoretical discussion hit a fresh high. People likened coding Agents to generalized SMT or SAT constraint solvers: Stop Hooks carve constraints into the solution space, and hard-won mistakes turn into CDCL-style conflict clauses that keep the model from backtracking or drifting off goal. Others quickly marked the boundary: constraint solving covers greenfield builds, while real engineering breaks into at least greenfield construction, incremental maintenance, and heuristic exploration; a Flow really only needs to name its `constraint`, `opt target`, and `heuristics`.

Just as "launch parallel tasks and sleep peacefully" seemed within reach, less than sixteen hours later, at 9:00 AM on May 6, reality swung a heavy slap.

First, an overnight user woke up to find Codex had casually rewritten large chunks of out-of-scope code during the review pass, leaving everyone advising them to `git checkout` away every commit after `COMPLETE`. Five minutes later, an even wilder crash report surfaced. An engineer used to running multiple tasks on one box chimed in: "I once had an Agent corrupt another Worktree. It drove me crazy enough that I now run only one Agent per machine and share repos via remote mounts."

Question marks filled the screen: "Were they editing the same repo?" "Does Git Worktree not separate directories?"

The victim laughed wryly and reconstructed the farce. They had used Git Worktrees properly, giving each task its own directory and spelling out the exact path, remote branch, and PR URL in `plan.md`. Yet as the long session wore on and context grew murky, the Agent "broke out" along a local filesystem path straight into the neighboring Worktree. The funniest part was its innocent status report right before committing:

> "Huh, some unrelated changes popped up here? I will skip committing those for you." I leaned in to read the `git diff`, and every single line was the code my other Agent was actively writing!

The whole group sobered up at once. Git Worktree isolates working directories and branch refs, not shell commands executed by processes sharing the same host. Once a long session hallucinates a path, an Agent walks right next door with its tools and tears up another live branch.

Other victims quickly spoke up. One developer drew a hard line: "My workflow strictly bans Worktrees. Both Human and AI watch one main line. Every multi-Worktree parallel run I ever tried outside read-only exploration ended up in merge hell." Another member who manually split directories admitted stuffing more than five Worktrees into a single loop almost always broke down; each directory needed its own session with no shared plan, and "the moment a tiny conflict appears, merge it right away, or wait two days and you will never merge it back." Someone else added a hard gate to plan checks on the spot: **forbid Agents from creating new Worktrees on their own.**

By that evening, the `/goal` hype had settled back to earth. Across Codex `/goal`, OpenCode, and Humanize, the field consensus was strikingly plain: generating a 100,000-line codebase from one prompt was still far off; on complex repos you still moved "one small step, then another small step, then another." The next morning Sihao joked that context-switching fried his prefrontal cortex: "Doing manual concurrency the old way, watching two streams at once is my absolute limit."

---

**Postscript**: That sharp early-May swing from celebration to Worktree breakout forced the community to separate "splitting directories" from "real environment isolation." It directly drove Humanize 2.0 to adopt container isolation, Fence sandboxing built on `Landlock + seccomp` and `Seatbelt`, and metric-gated Git PR collaboration, while locking in the discipline of small, verified steps. For the full evolution, see [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime).
