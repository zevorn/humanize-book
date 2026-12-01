# 08 | "If All AI on Earth Vanished Tomorrow, Could You Still Fix a Bug?"

<div class="story-meta">
  <span>Date: May 9 to 13, 2026</span>
  <span class="story-tag">#HumanHarness</span>
  <span class="story-tag">#CoachMode</span>
  <span class="story-tag">#HumanControl</span>
  <div class="story-meta-links">

Related chapter: [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop)

  </div>
</div>

At 11:00 PM on May 9, 2026, I was reviewing the cadence of "grinding out a 2,000-line mega-Spec by day and running Humanize overnight," and the first person to hit the brakes was Sihao Liu himself. Writing giant specs all day carried too much pressure, and leaving overnight loops running kept him from sleeping well, so he went back to letting Claude Code lay down the starting point in the morning and polishing hands-on with Codex in the afternoon.

A day later, late on May 10, he dropped an even more unexpected confession: the Humanize 2 he built with his own hands could not help his upcoming graduation research project, forcing him back to plain interactive coding. The bottleneck was no longer concurrency scale or token spend. The real stump was a much harder question: facing a codebase assembled automatically by more than 15 Agents, how does a Human stay genuinely in command of the system without burning out?

Zijian Zhang chimed in: "Observability looks like the big core challenge in Agent research this year." Yet Sihao felt dumping screens of logs fell far short. At 11:18 PM, he dropped the question hanging over every AI engineer's head straight into the chat:

> "What I want to solve is this: suppose one day every AI tool in the world stops working. How do you still fix a system bug by hand?"

That single question lit up the midnight thread. Someone laughed bitterly that it sounded like asking an engineering director, "If your whole team quits tomorrow and only you are left, how do you fix a production outage?" Another suggested having Agents write more documentation as a fallback, only to be shut down instantly by a chorus of battle-scarred engineers: "The more docs you generate, the faster they go stale. At a meeting last week a coworker pulled up a seven-section A-through-G monster doc, shared their screen, and could not even locate the section they wanted to present. It was pure AI paste nobody had ever read."

The debate quickly slid into sharper analogies. Someone argued writing code would end up like a Tsingtao Brewery bottling line: as long as yield and quality inspection pass, who cares whether people or machines run the factory? Sihao fired back: "What if the bottling line itself was vibe-coded together? Who fixes it when it stalls at midnight?" The chat picked up the alley-oop instantly: "Call the equipment vendor!" "And the vendor says: sorry, our bottling line was vibe-coded by AI too!" The laughter chilled fast as people recalled baffling outages at major cloud providers, hardening one conviction: raw coding speed must never be bought at the expense of Human command.

On the morning of May 12, the standoff boiled down to stark arithmetic. Spin up dozens of Agents and output easily jumps 100x, yet Human mental bandwidth is fixed: **how do you use 1x brainpower to keep 10x or 100x mastery over the system?** Sihao stated a blunt rule: in the AI era, code nobody understands and nobody owns is every bit as dangerous as untested code in the pre-AI era.

Since reading tens of thousands of lines of agent traces line by line was hopeless, Sihao came back from a shower at 11:00 PM joking that no flashier idea had struck him, so he was going back to the plainest, most exam-drilled answer of all: **hierarchical spot-check quizzes**.

Ironically, back in late April the pre-run confirmation quizzes in Humanize had drawn fierce complaints ("pure tyranny; I have never once passed every question generated from a plan I wrote myself"), forcing the project to add a `--skip-quiz` escape hatch. That night everyone finally saw the light: mechanical checks like compiler errors and unit tests should not drain Human attention; what kills a codebase are the handful of high-stakes architectural forks at the top of the decision tree. Getting a question wrong on a design you approved yourself simply proves you never thought it through in the first place.

One member joked that needing AI to quiz and "tutor the Human" meant superintelligence must be around the corner. Building on that thread, I proposed the key change: **do not wait until the full Plan is finished to spring a pop quiz; weave comprehension checks into `gen-plan` as it unfolds layer by layer**, refusing to move down to the next tier until the current layer is clearly understood. At 11:22 PM, one symmetrical line locked in the whole philosophy:

> Agent Harness makes AI more capable; Human Harness makes the Human more accountable.

![Human Harness and Coach Mode](/figures/07-coach-mode.svg)

Crossing midnight into May 13, the questions crystallized into three buckets: **Recall** (restating your own design to detect intent drift), **Self-check** (scrutinizing AI's proposal to catch flawed understanding), and **Education** (filling in prerequisite context so you never rubber-stamp blindly). That afternoon, I submitted the overnight build to `PolyArch/humanize` as **PR #159 (Coach Mode)**, later merged into the development branch as `gen-plan --coach`. Late that night, Sihao described the pivot as "bringing the Human along for the ride," and the group coined **HAD (Human Aided Design)**: Agents orchestrate production while focusing limited Human brainpower directly on critical confirmation points.

---

**Postscript**: From the midnight question "if all AI vanishes tomorrow, can you still fix a bug?" to Coach Mode PR #159 landing in code three days later, the community placed "keeping the Human informed and accountable" on equal footing with "scaling automation." Six months later in Humanize 2.0, this thread evolved into `Outworlder` (wiring the Human straight into a Flow as a first-class node) and the desktop chief-of-staff agent `Ai-chan`. For the complete design and evolution, see [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop).
