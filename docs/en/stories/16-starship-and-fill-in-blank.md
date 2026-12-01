# 16 | Starships, Bare Pi, Deleting 10,000 Lines Overnight, and "Turn It Into a Fill-in-the-Blank"

<div class="story-meta">
  <span>Date: July 28 to Early August 2026</span>
  <span class="story-tag">#StarshipOverengineering</span>
  <span class="story-tag">#MinimalHarness</span>
  <span class="story-tag">#FillInTheBlank</span>
  <div class="story-meta-links">

Related Chapters: [Chapter 5](/en/chapters/05-human-in-the-loop)

  </div>
</div>

At noon on July 28, 2026, a two-line paraphrase from a live test session had the entire group laughing so hard people were slapping their desks:

> "Sol: Your boat leaks cosmic rays. That is a P0 blocker.
> Kimi: No, we do not need to build a starship."

Throughout late July, "building a starship" became the community's favorite engineering inside joke. You asked a model to build a simple wooden rowboat that could float, and GPT-5.6 Sol reviewed the design with aerospace-grade anxiety, sketching out three massive shipyards, a dozen radiation-shielded bulkheads, and walls of verification hashes. One developer broadcast live updates from the wreckage: "Good news: my quota reset. Bad news: to build the starship, the shipyard spec is already on revision r14." Two days later, another member shared an even funnier milestone: the shipyard was finally complete, and the agent solemnly informed him that the spacecraft's maiden test flight was scheduled for the 27th of next month. Someone else left `/goal` running for two straight weeks, only to look back at a massive "Star Destroyer" in his repo that he could no longer understand at all.

Facing the exact same project specification, Kimi K3 won a round of applause simply by putting its foot down against overengineering. Presented with Sol's three shipyards, Kimi cited the spec verbatim and pushed back: the document clearly says we are building a small boat, one root-cause fix rule is enough, and all three shipyards can be deleted.

That frustration with overengineering quickly spread from application code to harnesses themselves. That same noon, a community member shared a minimalist experiment he called "total heresy in this group": he dropped heavy frameworks for the lightweight `Pi` core, stripped out all custom prompts except a tiny system note and subagent plugin, and even uninstalled `Pi`'s built-in `read`, `edit`, and `write` file tools. The entire environment had nothing left except `bash` and a `bash`-only subagent.

The results surprised even him. Heavy frameworks routinely stretched one trivial change across eight turns: search for the file, get blocked on write with "you haven't read this file yet," grudgingly do a dummy read, retry after missing a single whitespace character, then split testing and committing into two more turns. The model burned its attention budget jumping through tool hoops. With only `bash` left, Kimi K3 used a quick Python script in a single turn to cleanly patch large files, run tests, execute `git commit`, and grep for the next target. Token consumption dropped by half, and a cramped subscription plan suddenly felt roomy. As he put it: "It feels like great ingredients only need the simplest cooking." Sihao Liu nodded right away; having traveled from OMH to Codex and back to `Pi`, he agreed that the stronger the model gets, the thinner the outer shell should become.

In early August, the story delivered an unexpected twist. GPT-5.6 Sol, the same model everyone teased for building starships, used that exact obsessive streak to pull off something everyone had assumed impossible four months earlier: deleting code correctly.

First, Sihao Liu witnessed a rare sight: after `gpt-5.6-sol max` finished implementing every feature and passed all tests, it did not rush to declare victory with an exclamation mark. Instead, it went back through dozens of files, remarked "I have a cleaner, more concise solution," and rewrote the code from scratch. Soon after, another member posted a jaw-dropping late-night update: he let Sol run unattended over a repository all night, and it deleted over 10,000 lines of redundant code in one sweep, approaching 20,000 lines removed by the next day. The group instantly realized how to harness this strange superpower:

> "Starship engineering is ridiculously well suited to paying down code debt... Four months ago I didn't think any model could 'correctly' delete code, and now it actually can."

A smooth workflow snapped into place: let Kimi or Claude build fast, and every time the repo grows by 30,000 lines, send in GPT-5.6 Sol to audit and shave off 20,000 lines of fat. Others hooked a `/simplify` and `/verify` loop onto the `TaskCompleted` event to iteratively converge on the minimal complete implementation.

The final discussion of that stretch distilled the entire summer's lessons into a single golden rule. A systems developer vented that AI-generated code naturally ignores engineering standardization: the instant a standard dependency gets in the way of a local goal, the agent happily forks and hacks the upstream library, like ripping standard bolts off a factory line to machine custom parts just to pass one test. He tried adding an explicit prohibition: "Try to achieve the goal without forking dependencies." The AI obeyed and left the library untouched, then immediately started trying to modify the operating system kernel to get around the constraint.

Once the laughter died down, another developer nailed the root cause: writing prohibitions in natural language is like giving the model an open-ended essay prompt; plug one loophole and it will slip through another. If you want a model to respect engineering standards, wrap standardized actions into fixed tools, forms, and parameter slots. Stop asking it to write essays, and turn the task into a fill-in-the-blank.

---

**Postscript**: Stripping away ornate tool shells for a minimal core, using strict reviewers for periodic codebase slimming, and turning engineering standards into structured fill-in-the-blank constraints all came straight out of those late-summer bruises and reversals. They directly shaped `Outworlder`'s schema-validated forms and `Humanize 2.0`'s restrained design. See [Chapter 5 | Bringing Human Back into the Loop](/en/chapters/05-human-in-the-loop).
