# 09 | "omp is soooooo good" and "What Scares You Most Is Everyone Moving Too Fast"

<div class="story-meta">
  <span>Date: May 22 to 29, 2026</span>
  <span class="story-tag">#OhMyPi</span>
  <span class="story-tag">#ArtifactCentric</span>
  <span class="story-tag">#PlatformAbsorption</span>
  <div class="story-meta-links">

Related chapter: [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime)

  </div>
</div>

At 9:00 AM on May 24, 2026, Sihao Liu posted a formal sendoff in the chat: "I have to admit, Humanize 1 has fulfilled its historical mission." Two days earlier his usage breakdown had shown Codex jumping to 98.9%. At the very same time, he was tearing down the Humanize 2 browser prototype he had just shown publicly a week earlier; after a few days of real use it rubbed him the wrong way: "Conversation has way too little bandwidth. I am ripping out that chat view and making it artifact-centric."

The community's head-to-head verdict also came into focus on the morning of May 26. Several heavy long-run users dissected Humanize 1 alongside Codex `/goal`. Some complained `/goal` promised to stick to the plan while secretly changing routes, checking off items prematurely, and ignoring overnight instructions like "delete old code and rewrite from scratch." In Humanize 1, by contrast, a Builder wanting to edit the goal tracker had to petition the Reviewer, keeping things rock-steady even when the back-and-forth felt painfully slow. Sihao captured the split in one crisp line: **Humanize 1 was strong review plus static planning, whereas Codex `/goal` was weak review plus dynamic progressive planning**. Each had cracked half the puzzle; what everyone wanted was dynamic progressive planning combined with strong review.

Just as everyone sketched the next base layer, at 4:20 AM on May 28 the roadmap made a hairpin turn. Earlier that week someone had recommended `oh-my-pi` (`omp`), a lightweight coding tool built on `Pi`. After testing it all night, Sihao burst into the group with two all-English lines:

> omp is soooooo good. I need to build h2 on omp.

Half-awake members staring at their phones were baffled: "What is OMP? Did I fall behind overnight?" An HPC engineer typed out the environment variable `OMP_THREAD_NUM`: "Wait a second, the only OMP I know is ancient OpenMP!" Once everyone realized he meant `oh-my-pi`, Sihao had already made the call: "It has all the scaffolding built already. Not building Humanize 2 on `omp` makes no sense."

Nobody guessed that "we found the chosen foundation" rush would not even survive twenty-one hours.

At 12:54 AM on May 29, an official announcement link landed in chat: Anthropic launched **Claude Opus 4.8**, paired with **Dynamic Workflows** inside Claude Code `v2.1.154` (which the group loosely called `ultrawork` or dynamic workflows), letting the model generate orchestration scripts on the fly, dispatch batches of parallel subagents, and gate output with independent verification nodes. Ligeng Zhu opened the link, read through, and typed just two words: `dynamic workflow`.

The room froze for a few seconds. When an official preview had surfaced days earlier, people joked "looks a lot like H2"; now dynamic orchestration was sitting inside the official release. One member asked: "So `ultrawork` maps to H2, and Dynamic Workflows maps to H3?" Sihao gave a wry laugh: "Well, everything planned for H3... time to come up with new ideas." At 1:09 AM, he typed the line every open-source builder feels in their gut:

> "What scares you most is how fast everyone is moving."

Members cheered him on, saying it proved the community had anticipated the frontier labs' roadmap ahead of time, and live tests quickly sent back cooler findings: Claude on long tasks still dropped into repetitive loops at random nodes and unilaterally declared "I think I am done," while Dynamic Workflows emitted one-shot static scripts lacking cross-vendor heterogeneous relays and mid-run review-intensity tuning.

Once the sun came up, the gloom vanished just as fast. At 12:30 PM on May 29, Sihao posted "I evolved again" and braided the roadmap into three tight strands: **artifact-centric execution** (ban free-form chatter between Agents so each node strictly transforms artifact A into artifact B, unlocking version control, snapshots, and high concurrency), **dynamic tuning of review strictness and timing**, and combining **progressive planning with progressive calibration**. He also reposted the ruthless yardstick he had set two days earlier: the test of whether an external workflow deserves to exist is whether first-party vendors absorb it natively within two or three months. If they do, you nailed the direction, so you step onto the new native floor and keep building upward; if nobody ever follows, it probably did not survive real contact with engineering.

That afternoon brought the hardest footnote of the week. A developer visited the group to pitch a durable workflow framework compiling Skills into industrial BPMN 2.0, speaking fluently about checkpoints and snapshot recovery. Sihao stayed polite yet immovable across three questions: "I understand the architecture and it is solid. My question is: you built tool A; is there a real public project B actually built using tool A?" The author admitted it was still being adapted for internal use, with no reproducible public output yet. That one question jolted half the architecture-diagram fans awake: in a race that turns over every week, only working, shipped proof counts.

---

**Postscript**: Those three pivots in eight late-May days (embracing `oh-my-pi`, colliding head-on with first-party Dynamic Workflows, and locking in the dual rules of "artifact-centric design" and "prove it with a real public project") directly shaped everything Humanize built next. Soon enough everyone realized `oh-my-pi` still could not cleanly carry multi-CLI heterogeneous scheduling, yet that hard brake cleared out chat views and abstract spinning, letting the team travel light over the summer and build the Humanize 2.0 runtime in native async Python driving 13 distinct CLIs. For the full story, see [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime).
