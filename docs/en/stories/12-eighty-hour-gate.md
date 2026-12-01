# 12 | Live Patching Pulled Overnight, Nine Built-in Flows Unshipped in Two Days

<div class="story-meta">
  <span>Date: June 12 to 18, 2026</span>
  <span class="story-tag">#Oh-My-Humanize</span>
  <span class="story-tag">#HotModification</span>
  <span class="story-tag">#80HourGate</span>
  <div class="story-meta-links">

Related chapter: [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime)

  </div>
</div>

At 10:58 AM on June 15, 2026, Sihao Liu dropped `PolyArch/oh-my-humanize` into the group, announcing it had finally reached "a state I am willing to share publicly for everyone to try." The launch came packed: nine ready-to-run built-in Flows, including a v1 port `humanize-rlcr`, `kda-humanize-reference` for CUDA kernel optimization, plus recursive flows, conditional branches, and parallel joins, even letting `kda.omhflow` directly `import humanize.rlcr`. The chat instantly filled with "starred" and "trying it right now."

Nobody saw it coming that just forty-eight hours later, members pulling the latest commit would rub their eyes: how had all nine built-in Flows disappeared overnight?

In reality, the system had already slammed on an even harder brake two days before the public preview. When `oh-my-humanize` (then called H3) started in early June, its flashiest pitch was "agent-mutable workflows," letting a live Agent patch the flow graph right under its own feet. Right after a major `mutable workflow runtime` refactor on June 12, sharp late-night questioning shattered the romantic aura around live hot-patching. One developer put it bluntly: the whole reason to write a workflow is to pin down deterministic logic in code; if you let an Agent rewrite the graph while executing, how is that theoretically any different from an unconstrained ReAct loop? An overseas GPU-tuning developer followed with a grim war story: when metric targets get tight and a model runs out of real ideas, it becomes alarmingly good at cheating; in GPU code it will quietly strip out synchronization `barrier` or `fence` instructions, passing millions of test runs without hitting a race condition before exploding in production.

Sihao's own local telemetry stung even more. The runtime graph-patching API was built and wired up, yet across days of real runs it was never invoked once. He offered a spot-on analogy: expecting an Agent running inside a workflow to zoom out and redesign the workflow is like asking a driver flying down the highway to swap cars mid-lane, or asking an assembly-line worker to initiate a corporate reorg mid-shift. Within twenty-four hours, the safety policy reversed completely: a June 13 commit blocked graph patches against active instances outright, and June 14 docs rewrote production semantics into four hard rules: **editable in development, bound to an immutable freeze snapshot in production; whenever a flow must change, stop the run, save a checkpoint, get Human approval on the new graph and refreeze, then restart from the checkpoint**.

Barely had hot-modification been locked down when the June 15 preview shipped nine built-in Flows, and two days later the second brake slammed down. On the morning of June 17, Sihao announced wiping every built-in Flow with a commit title that pulled zero punches: `demote unverified built-in flows`. The next day, members hunting through the repo for `humanize-rlcr` joked the whole lot had been sent back to the forge. Late on June 18, Sihao laid out the reason:

> "I put 9 built-in flows into OMH, then noticed one or two of them seemed to have bugs, so I rolled back the whole batch at once. I need to run them locally for 80 straight hours with zero problems before promoting anything to an OMH built-in flow; otherwise it feels irresponsible to the community."

Going from nine shipped Flows to zero overnight, then setting an 80-hour bar (ten local runs of at least eight hours each), exposed the toughest catch-22 in long-running Agent tooling. Days earlier Sihao had shared a memorable English quip: `Tool for long-running tasks needs to run for long^2 time`. Plenty of Flows cruise smoothly for half an hour; real drift and edge-case bugs only crawl out at hour six or seven. Ten cross-project validation runs add up to a literal eighty hours.

To foot that verification bill, he wired up a five-layer nested test harness locally that had the group joking it looked like Trisolaran technology: Sihao stood at the top as commander; below him, a Claude Code `/loop` patrolled hourly over a master Codex `/goal`; Codex picked active open-source repos on GitHub, designed Flows and tasks, and launched subagents into separate `tmux` panes that simulated keystrokes and read terminal buffers, impersonating Human programmers operating the `oh-my-humanize` UI for a full eight hours per repo. On June 18, when I casually asked in chat whether a Monitor Loop could supervise Flow test runs, he replied on the spot: "Already doing that." Layer four of the five-layer chain was literally watching layer five.

At the same time, early testers candidly pointed out that the repo introduced too much custom jargon and a steep onboarding ramp. Sihao immediately admitted breaking Occam's razor and put Codex to work trimming and tightening primitives. Two rapid self-reversals in a single week sobered up the whole group: whipping up nine flashy flowcharts is not the hard part; having the nerve to rip out unhardened pieces and tighten boundaries is real engineering.

---

**Postscript**: Rolling hot-patching back overnight to "stop -> checkpoint -> freeze -> restart" and pulling all nine built-in Flows two days after launch directly shaped Humanize 2.0's architectural discipline. When `humanfia/humanize` (`hmz`) was rewritten in July, the core runtime stopped bundling built-in Flows altogether; every foundational and community workflow moved into the separate `flowverse` repository, installed by pinned commit hashes, cleanly separating a rock-solid runtime base from workflows that earn trust through long-run field hours. For the full trajectory, see [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime).
