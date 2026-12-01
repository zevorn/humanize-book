# 13 | After the "Lobster" Hype Ebbed, Everyone Rediscovered Minimalist Pi Underneath

<div class="story-meta">
  <span>Date: June 10 to mid-July, 2026</span>
  <span class="story-tag">#Pi</span>
  <span class="story-tag">#OpenClaw</span>
  <span class="story-tag">#MinimalHarness</span>
  <div class="story-meta-links">

Related chapter: [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime)

  </div>
</div>

At 4:47 PM on June 10, 2026, a community member asked earnestly in the group: "Quick question for everyone: is `Pi + omp` nicer to use than Claude Code? Has Humanize added support for Pi yet?"

That single sentence cracked the room up. Someone replied in a heartbeat: "`omp` already has Pi inside it!" The asker laughed, admitting they had always assumed `omp` was a plugin installed on top of Pi. Before the quick explainer even wrapped up, another member tossed in an even better piece of trivia: "The little lobster is built on top of Pi too." Exclamation marks lit up the chat, followed quickly by the obvious question: when "the little lobster" took over the entire internet, how did nobody bring the Pi sitting underneath along into the spotlight?

In the Humanize group, "lobster" or "little lobster" always referred to **OpenClaw**, the runaway viral open-source always-on personal Agent project. Rewind two or three months, and the community's take on that giant lobster had always carried a sharp contrast. Back on March 24, several frontline systems engineers called OpenClaw's code rough and joked that plenty of outsiders hyping the "lobster" everywhere had never even deployed it once when asked what model sat underneath. On May 22, when I strongly recommended `Oh My Pi` (`omp`, built on Pi) in the chat, one member joked self-deprecatingly: "The last time I used Pi was while fixing the lobster; once I stopped fixing the lobster, I never touched Pi again." By mid-June, reviewing quota bills revealed the same pattern everywhere: using heavy always-on suites like OpenClaw for research or browser control drained tokens like an open floodgate, and many engineers quietly shut it down to return to lean, crisp Coding CLIs.

The neat reversal arrived right as the lobster buzz cooled down. Past 5:00 PM on June 10, someone dropped Founder Park's interview with Pi creator **Mario Zechner** into the group. One brief pull quote stopped a room full of engineers worn down by heavyweight frameworks dead in their tracks:

> "Large models naturally know what a Coding Harness is; you do not need to pile too much on top."

For the first time, everyone peeled OpenClaw, OMP, and Pi cleanly apart into three distinct layers. On the outside, OpenClaw wore heavy full-plate armor built around 24/7 personal assistants, persona configs, and endless peripheral integrations. In the middle, `Oh My Pi` (`omp`) added glue for more than forty model providers, role routing, and a slick terminal UI; even Sihao Liu remarked in late May that it had "already built all the scaffolding" and forked `oh-my-humanize` straight from it. Beneath both sat **Pi** itself, stripped down with near-obsessive restraint: out of the box its core shipped only four basic tools (`read`, `write`, `edit`, and `bash`), deliberately leaving Sub-agents, Plan Mode, and permission popups out of the kernel. Instead it focused purely on polishing the lowest primitives (concurrent tool calls, `beforeToolCall`/`afterToolCall` hooks, session-tree branching, and overflow recovery), handing every extra feature over to user extensions.

If mid-June brought appreciative nods for minimalism, a month later when the next generation of frontier models arrived, Pi enjoyed a genuine breakout night. At 8:30 PM on July 12, during a discussion of coding-agent benchmarks, someone suddenly remarked: "Pi is actually kind of awesome." Another jumped in immediately: "My hands-on experience with Pi has been great too. Does it feel like the stronger the model gets, the bigger Pi's advantage becomes?" That same evening, developers shared a fresh trick: when spawning subagents inside an orchestration run, skip bloated all-in-one frameworks and invoke bare Pi directly ("saves so many tokens").

Comparing notes past midnight, the explanation was almost laughably plain: Pi puts dramatically shorter tool definitions into context, skipping tens of thousands of tokens of fixed overhead while avoiding stacks of fussy guardrails written for weaker previous-generation models that only get in a stronger model's way. Not long ago, everyone assumed getting serious engineering out of an Agent required suiting it up in a kitchen-sink heavyweight harness. Once base models crossed the capability inflection point, thick wrappers were the first thing to feel sluggish, while the minimalist kernel underneath proved built to last.

---

**Postscript**: OpenClaw fading out of everyday coding threads while minimalist Pi came back into focus landed squarely on Humanize's turning point from "building heavy bespoke scaffolding" to "a lean unified runtime." When Humanize 2.0 (`hmz`) was rewritten in July, it deliberately refused to reinvent the inner tool loop, scheduling each vendor's native CLI as an independent black-box node instead. Among the initial 13 supported native CLIs, `pi` and `omp` sit side by side, letting a minimalist execution base and upper-layer Flow orchestration each stick to what they do best. For the architectural tradeoffs, see [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime).
