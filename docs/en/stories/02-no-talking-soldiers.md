# 02 | "Foot Soldiers Do Not Need to Talk": After 22 Agents Ran Full Tilt for 3.5 Hours

<div class="story-meta">
  <span>Date: March 20 to 24, 2026</span>
  <span class="story-tag">#MultiAgentTopology</span>
  <span class="story-tag">#Subagent</span>
  <span class="story-tag">#PermissionIsolation</span>
  <div class="story-meta-links">

Related chapters: [Chapter 1 | Humanize 1 & Dual Paradigms](/en/chapters/01-humanize-1) · [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop)

  </div>
</div>

At 11:49 AM on March 23, before lunch even started, Sihao Liu dropped a remarkably specific claim in the chat: "I am 76% confident that Agent Teams is a useless design." Less than a minute later, he added the follow-up that set the room on fire:

> "Foot soldiers doing the actual work do not need to talk to each other. Talking straight to the boss produces the exact same result."

At the time, that sounded completely backwards. Six weeks earlier, Anthropic researcher Nicholas Carlini had run 16 parallel Claudes across nearly 2,000 sessions to build a C compiler (CCC) capable of compiling Linux 6.9, turning "swarm collaboration" into the industry's favorite buzzword. Just three days prior on March 20, the group had been groaning over a week of "barely runs" Codex output and summed up a Harness as "cybernetics": the Human guards external interfaces and evaluations while Agents operate inside the black box. By Monday noon, the real architectural split hit the table: should parallel Agents behave like a flat startup where workers freely chat with one another (Agent Teams), or should a central Leader deal out tasks and collect results through files (Subagent plus `/batch`)?

The group immediately split into two camps. The centralized-scheduling side joked about bringing back the imperial Three Departments and Six Ministries. Zijian Zhang jumped in with the systems bottleneck: dump everything onto one Leader and its context window and I/O saturate immediately, while stacking hierarchical tiers causes leaf-to-leaf latency to spike. Members quickly backed that up from experience, noting that when messages flood in, the main Agent drops details and forgets pending work. Someone else pushed further: "What about 10,000 Agents? Still managed by one Leader?"

On the other side, Ligeng Zhu unpacked the cultural intuition behind both designs: Anthropic built Agent Teams so Agents could collaborate directly like a flat, transparent company. Sihao Liu saw only management chaos: foot soldiers chatting behind the Leader's back left the controller blind while burning context on circular debates. A systems developer threw in a sharp counter-question: "You have the entire codebase sitting right there. Why ignore the source code to ask a coworker? And if you do not even know what part of the codebase does what, how do you know which coworker to ask?" Others drew a steadier boundary: deterministic implementation tasks fit sealed Subagents well, whereas open-ended exploration may not.

When debate reached a standstill, Sihao Liu put his freshly run ledger on the table.

He admitted he had bought into the CCC "swarm" hype earlier and paid painful tuition: a prior high-bounty attempt had to be aborted midway, burning cash and needing constant Human firefighting. To be fair, he also cited a counterexample of his own: migrating `gem5` to CMake and Bazel used Humanize with Agent Teams. This time, though, he tried the exact opposite approach. First he turned off every loop and spent a week interactively hand-building an ~80,000-line 0-to-1 MVP. Once the remaining work was clearly repetitive 1-to-100 expansion, he spent two to three hours in one afternoon working with AI to split out 1 Master Plan (specifying only parallelism and dependencies) and 21 sub-plans (1,000 to 3,000 net-new lines each), every one reviewed by a Human. Next he wrote two iron rules into a hand-authored `CLAUDE.md` (pin workers to Opus so the runtime does not silently swap in a lightweight model, and require subagents to report back via files) and dispatched everything through `worktree`-isolated `/batch`.

The outcome shocked even him: 22 Subagents launched in one wave produced roughly 47,000 lines of net-new code in 3.5 hours, compiled on the first try, and passed spot checks on every key design point. Whenever a sub-plan finished or hit a snag, the Leader summoned Codex for a review. By early morning on March 24, the same pipeline pushed steadily to nearly 60,000 lines with zero context compactions. Sihao bumped his confidence from 76% to 77%, announced removing Agent Teams from Humanize in favor of `/batch`, and wrote down the compact orchestration formula: `harness {/batch {build-review}}`.

![Collaboration topologies: Subagent vs. Agent Teams](/figures/03-agent-topology.svg)

At 1:30 PM that afternoon, Sihao observed that the genuinely tricky problem was "how to stop two Agents from talking," wishing he could carve it alongside "Planners must not write code" as engineering commandments. At 3:21 PM, Zijian Zhang settled the matter, shifting the conversation from prompt crafting to runtime permission design:

> "Just strip the Agent's tools: give the Planner no code-writing tools, and give foot soldiers no tools to gossip with each other."

Right after that, three hard boundaries clicked into place: foot soldiers report only to the Manager, serial handoffs pass through explicit artifacts, and isolation is enforced via tool pruning and `worktree`. Early the next morning Sihao left one open question: attaching independent review to every worker gets bogged down in minutiae too early, while saving review for the top level risks missing bugs in massive diffs; deciding which layer owns review still required more field runs.

---

**Postscript**: That debate moved the community's focus on multi-agent systems away from "how many can run at once" toward "communication topology, context isolation, and tool permissions," directly paving the way for metric-gated `Git/PR` parallel collaboration and Human dispatch interfaces. For the underlying mechanisms and evolution, see [Chapter 1 | Humanize 1 & Dual Paradigms](/en/chapters/01-humanize-1) and [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop).
