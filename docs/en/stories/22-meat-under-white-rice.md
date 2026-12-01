# 22 | "All the Meat Was Buried Under the Plain White Rice": Discovering Desktop and the 1,000-View Video

<div class="story-meta">
  <span>Date: November 18 to November 22, 2026</span>
  <span class="story-tag">#HumanizeDesktop</span>
  <span class="story-tag">#Ai-chan</span>
  <span class="story-tag">#HiddenGem</span>
  <div class="story-meta-links">

Related Chapters: [Chapter 3](/en/chapters/03-humanize-2-runtime) · [Chapter 9](/en/chapters/09-economics-infra-and-topologies)

  </div>
</div>

At 10 a.m. on November 18, 2026, Zijian Zhang dropped a casual two-line update in the group chat: "Built `Ai-chan` right into Humanize; from now on you can have her help manage and drive Flows." It looked like any routine release note, until an hour and a half later when a longtime group member suddenly caught up on the scrollback and fired off two messages full of question marks: "Wait, `hmz` has evolved to have its own Desktop app now? I thought nothing big happened after you said it was outdated."

The entire chat burst out laughing. Sihao Liu jumped in to clear up the confusion: the only thing he had called outdated was the early Claude Code plugin version of Humanize 1; the rewritten `humanfia/humanize` runtime was what he ran heavily every single day, with all of his agentic infrastructure built on top of it. Ligeng Zhu chimed in to reassure everyone that `hmz` connected directly through the official Claude Code and Codex core channels, completely compliant and safe from account bans. Seeing that even regular group members who hung out in the chat every day had almost missed an entire desktop client, Zijian Zhang laughed at himself:

> "Welp, `hmz` marketing is way too bad. All the meat is buried underneath the plain white rice."

Sihao Liu sighed in agreement: after months of heads-down coding and running experiments, the team really did need to put a bit more effort into surface presentation. Several lurkers immediately went hunting for the installer, remarking as they downloaded that good engineering really does hide in plain sight.

An even sharper contrast landed at noon that same day. I casually shared a Humanize talk and demo video I had posted on Bilibili a few days earlier. Its view count had barely crawled past **1,007**, practically invisible by video-platform standards, yet sitting in my private inbox was already a formal outreach from a Shanghai early-stage incubator and direct-investment firm: offering up to 2 million RMB in incubation funding, up to 10 million RMB in direct investment, with zero clawback clauses and no operational interference. The chat lit up instantly. A chip verification developer half-joked, "Is there even any future left in working a normal day job?" and Ligeng Zhu shot back immediately with a classic remix: "If you strike it rich, share the tokens!" I shared how it felt from my seat: modern foundation models are like electricity newly wired into steam-age factories; most teams still lack the assembly line to turn raw power into industrial output, and `hmz` is building that assembly line.

Once the excitement settled, Sihao Liu steered the conversation back to hard engineering bedrock that afternoon and into the early hours of the next morning. The real reason he favored `hmz`, he explained, was its ability to collect trace rollouts from thousands or tens of thousands of concurrent agents in one clean pipeline, ready to feed straight into post-training after light curation. He followed with two sharp aphorisms: "Rollout generation speed beats everything," and "The ultimate goal of building a harness is getting absorbed by the model as fast as possible; no single Flow matters, what matters is that Flows evolve faster than models release."

Four days later, on the evening of **November 22**, Zijian Zhang finally stopped hiding the good stuff under the rice and open-sourced **`Humanize Desktop 0.3.0`** under Apache-2.0 (supporting both macOS and Windows + WSL 2), laying the complete stack out in full view:

- **Unified frontend and Flow orchestration**: Drive **13 Coding Agents**, including Claude Code and Codex, from one window; pick a folder for direct interactive chat, or wire them into async Python `@flow` loops for multi-agent collaboration and cross-review;
- **Hard Epic budgets and daemon hosting**: Every run enforces an explicit spend, wall-clock time, or output-token ceiling and stops cleanly once the current turn wraps up; a background daemon keeps runs alive even if you close the window or quit the app, while desktop, browser, and terminal stay synced on the same live graph with snapshot rollback;
- **System-level `Fence` sandboxing and multi-environment dispatch**: Spans local machines, SSH hosts, Docker containers and Swarm, Apple container, and Slurm clusters, confining agents and their child commands with macOS Seatbelt and Linux Landlock / bubblewrap across three permission tiers (read-only, edit current directory, full access), with per-role network cutoffs;
- **Human-in-the-loop and `Exomyth` observability**: Supports mid-run interjections, structured form prompts, read-only fork side-chats, and `Ai-chan` running read-only by default behind daemon-enforced permission checks; includes built-in `Exomyth` timelines and flamegraphs translating token categories into dollar costs, plus `.hmzepic` export for sharing and postmortems.

Within twenty minutes of the announcement, the predictable reaction popped up in the replies: "So `hmz` really did build a Desktop!" After praising the Simplified and Traditional Chinese UI and the 13 built-in themes, developers were already kicking off fresh RLCR runs on 0.3.0 that very night.

---

**Postscript**: Over five short days, watching veteran members realize the project hadn't stalled, seeing a thousand-view demo pull investor outreach, and watching `Humanize Desktop 0.3.0` lay out the full engineering puzzle reflected the Humanfia community's core habit: harden the infrastructure on real coding workloads and massive rollouts first, and serve the dish only when it is ready. For the `hmz` runtime architecture and its four subsequent shifts, see [Chapter 3 | Humanize 2.0 Runtime](/en/chapters/03-humanize-2-runtime) and [Chapter 9 | Economics, Infra & Topologies](/en/chapters/09-economics-infra-and-topologies).
