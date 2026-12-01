# 24 | "If It Had Converged, `hmz` Would Have No Reason to Exist": Gemini 4 Neon's Comeback, the Adventurer's Guild, and $120k a Month

<div class="story-meta">
  <span>Date: November 11 to December 1, 2026</span>
  <span class="story-tag">#Gemini4Neon</span>
  <span class="story-tag">#AdventurersGuild</span>
  <span class="story-tag">#MultiAgentTopology</span>
  <div class="story-meta-links">

Related Chapters: [Chapter 7](/en/chapters/07-model-differentiation) · [Chapter 9](/en/chapters/09-economics-infra-and-topologies)

  </div>
</div>

At 4:30 p.m. on December 1, 2026, Zijian Zhang forwarded a four-year-old screenshot into the group chat: Sam Altman writing "Today we launched ChatGPT" on December 1, 2022. It was ChatGPT's fourth anniversary, yet nobody had time to wax nostalgic. That single afternoon felt like a fast-forwarded cross-section of the entire industry, with a surprise vendor comeback, a jaw-dropping token bill, and the ultimate question about multi-agent topologies colliding head-on.

First to light up the chat was the most unexpected reversal of the previous two weeks: the `Gemini 4` family, especially **`Neon`**, had staged a full comeback in community reputation. Back on November 11, members were already praising Gemini 4 for "speaking like a normal human with solid engineering intuition." When `Gemini 4 Neon`, named off the periodic table, surfaced on November 19 and someone asked whether it was any good, my first reaction after testing it was simply "very solid." Over the next ten days, field reports flooded the feed. One developer on a 48 GB M4 Pro pointed Neon at local inference optimization for a 26B model, boosting throughput from 22 TPS to **75 TPS** with zero quantization and zero accuracy loss. A heavy multi-task user fed up with Sol nitpicking trivial corner cases switched his Reviewer slot straight to Neon. Another multi-agent experimenter paired `Carbon + Neon` for mutual review on small-model training, landing a 1.5x to 2.5x speedup at equal accuracy over baseline. Pulling up industry estimates that Google commanded roughly 5 million GPU-equivalents of compute, Sihao Liu remarked that "the AGO big three are back," Ligeng Zhu tossed in "Late Eastern Han, split into Three Kingdoms," and Zijian Zhang immediately capped the thread with "Flame-Chase is all you need."

By the evening of December 1, a university systems researcher pushed the enthusiasm even higher with a freshly working stack: running `agy + neon` to drive `hmz`, which in turn orchestrated `pi + dpsk`. It ran so smoothly that he exclaimed, "Neon genuinely feels like an `RSI-native` model." Even amid the excitement, everyone kept a close eye on one bright red line. Back on November 16, Zijian Zhang had warned that `Antigravity` (AGY) subscription terms restricted high-frequency concurrent automated calls, meaning scripted hammering risked an account ban. On November 18, Ligeng Zhu posted a second warning in English for overseas members, telling them to steer clear of looped `-p` automation. As soon as word broke on November 27 that Google planned to open up access for `pi`, Ligeng reached out to the AGY team immediately to request an official exemption for `hmz` as well.

Just past 3 p.m. that same afternoon, a different set of numbers brought the chat to a brief standstill. A high-frequency quant developer was unpacking his hierarchical attention workflow: he ran 10 parallel Claude Code main sessions at once, treating each window as a single `attention head` for the Human. He kept high-level direction in a master plan, fed tasks to whichever main session went idle, let each one maintain its own context and spin up subagents to refine designs and write code, and kept a dedicated cleanup agent quietly tidying up behind the scenes. Asked about concurrency limits, he dropped two calm, blunt sentences that left everyone staring at their screens:

> "Once they have enough context and attention we probably won't need this, but right now 1M still isn't enough to saturate one Human's attention... though the consequence of having too much attention is that I burned `$120k` on Opus this month."

A hundred and twenty thousand dollars a month, spread across ten parallel long-horizon threads each filling a 1M context window, made "how multi-agent systems should actually be organized" the unavoidable question of the fourth anniversary. At 5:15 p.m., a developer who regularly jumped into architecture discussions sketched a vivid picture: since unstructured message boards create too much coordination friction, you can set up a shared task board that separates roles, tool permissions, and review tiers, "just like an isekai adventurer's guild," or combine it with event-driven agents. Underneath, every approach was simply a different way to constrain swarm topology. At the end of his message, he voiced a sentiment every hands-on engineer immediately felt: "It just feels like nothing has converged yet; every team has rolled its own setup."

One minute later, at 17:21, Zijian Zhang posted the sharpest reply of the entire day:

> "If it had converged, `hmz` would have no reason to exist."

That single line anchored all the noise of the fourth anniversary on one clear coordinate. Precisely because frontier models keep turning over at breakneck speed with RPG-style strengths and blind spots, and precisely because multi-agent collaboration is nowhere near converging on a single canonical pattern, engineers need neutral, extensible Flow infrastructure that neither locks into one vendor nor forces every team into one rigid topology.

---

**Postscript**: From the first ChatGPT prompt box on December 1, 2022 to December 1, 2026, when `agy + neon` nested orchestration, `$120k`-a-month ten-head attention workflows, and "isekai adventurer's guild" topologies all ran side by side in the same chat, four years pushed coding workloads to an entirely different scale. For the full picture of model differentiation, token economics inflection points, and multi-agent topology evolution, see [Chapter 7 | Model Differentiation & Roles](/en/chapters/07-model-differentiation) and [Chapter 9 | Economics, Infra & Topologies](/en/chapters/09-economics-infra-and-topologies).
