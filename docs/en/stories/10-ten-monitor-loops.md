# 10 | "Feeling the Pain of Passing Time": Running Ten Monitor Loops from a Phone

<div class="story-meta">
  <span>Date: June 6 to 10, 2026</span>
  <span class="story-tag">#Monitor-Loop</span>
  <span class="story-tag">#LongRunMonitoring</span>
  <span class="story-tag">#HumanAgentCollab</span>
  <div class="story-meta-links">

Related chapter: [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop)

  </div>
</div>

Past 4:00 AM Beijing time on June 6, 2026, developers across time zones in the group were venting about a bizarre twist: code output had multiplied several times over, yet Humans felt more drained than ever. In the old days, when your brain stalled you could close the laptop and catch a breath; now every ounce of mental energy got squeezed into architectural design and output verification, running flat out from morning to night. At daybreak, a university researcher posted a brutal receipt: they had left a Codex `/goal` running for two days and forgotten to stop it, waking up to a $520.80 bill.

Everyone wanted Agents grinding through heavy overnight work, yet leave them unattended and they either burned your balance inside a rabbit hole or drifted off the main track into bizarre patches nobody asked for. At 7:40 AM that very morning, Sihao Liu dropped a clever trick into the chat: keep Codex `/goal` running inside a background `tmux` pane, then spin up a separate Claude Code session using `/loop 1h` to wake up every hour, giving it the Codex session ID and target `tmux` pane. Each hour, Claude wakes up and inspects the full transcript, repo artifacts, and Git commits; the moment it detects drift or wheel-spinning, it sends an alert to Sihao's phone via Remote Control, waits for Human sign-off, and simulates keystrokes into the `tmux` pane to inject a steer prompt that yanks the worker back onto the rails.

Someone asked immediately: did earlier Humanize not already pair a second Agent to watch the first? What changed here? Sihao pinpointed the difference: classic RLCR was code review poring over line-level defects; this new role was a **progress supervisor**, explicitly forbidden from inspecting implementation code directly or making edits, watching only trajectory and pacing. Something striking emerged:

> "Without a third-party progress supervisor, supervising yourself makes it very hard to feel 'the pain of passing time.' It can let Codex dig down one path for three hours, and by hour five it will come tell me: something is off."

The reason was plain as day. The Worker's context keeps compacting over long runs, naturally rationalizing hours spent obsessing over a minor tangent. The outer monitor session barely compacts at all: across a five-hour test run, Sihao measured Claude Opus's context growing by only 2%. Combine that with `/loop` striking on the hour, and each wakeup carries an honest wall-clock tick: three straight inspections with zero main-line movement immediately trip the supervisor's alarm, far more reliably than a model guessing elapsed time on its own.

![Monitor Loop architecture for long-running tasks](/figures/10-monitor-loop.svg)

The division of labor settled quickly: Human and Claude fold OpenAI's `/goal` cookbook into short, tight directives; Codex leads subagents working heads-down inside `tmux`; a detached Claude `/loop` sits outside doing hourly patrols. Early on June 7, Sihao shared notes from several days of live runs: Codex `/goal` followed instructions steadily, going off course only once every 10 to 12 hours, typically by tunneling into side details instead of pushing the main objective. Multiple times Claude held its nerve for three full hours to see whether Codex would pull itself out, stepping in only on the fourth check; three or four nudges usually steered Codex cleanly back onto the main line.

The change in mental load was immediate. Two weeks earlier, tracking three `/goal` runs at once felt frantic; with this progress supervisor layer in place, Sihao watched ten long-running loops simultaneously from his phone, even joking about wiring up an on-call paging app so the monitoring squad could ring him awake to approve a steer prompt if he fell asleep. The chat fired back immediately: "Just wire up PagerDuty and page yourself a Sev0 at 3 AM."

Community prototypes followed fast: within days someone packaged `humanize-cgcr` (Codex goal with Claude review) with four tiers of steering constraints, and by noon on June 10 the name "Monitor Loop" became official. Everyone also converged on its rule of restraint: most of the time, the Monitor Loop performs "zero injection" and only reports status; even when the Human is unavailable to approve anything, the underlying job degrades gracefully back into standard `/goal` execution. Workers march through the maze, the supervisor stands on the wall watching the clock, and the Human only steps in at the handful of forks that truly decide direction.

---

**Postscript**: Managing ten Monitor Loops from a phone split "high-frequency mechanical patrols" from "Human directional calls" into two clean layers for the first time. That protocol was first published in the community as the `monitor-codex-goal` Skill, and later matured into Humanize 2.0's `Outworlder` (bringing the Human into a Flow as a first-class node) and the chief-of-staff coordinator `Ai-chan`. For the full mechanism and evolution, see [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop).
