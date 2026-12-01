# 03 | Checking Agent Dashboards at Starbucks, and Straightening Crooked Slide Arrows Along the Way

<div class="story-meta">
  <span>Date: Around March 30, 2026</span>
  <span class="story-tag">#RemoteControl</span>
  <span class="story-tag">#RLCR</span>
  <span class="story-tag">#VisualReview</span>
  <div class="story-meta-links">

Related chapter: [Chapter 1 | Humanize 1 & Dual Paradigms](/en/chapters/01-humanize-1)

  </div>
</div>

At 11:49 AM on March 30, someone dropped a screenshot of a tweet from Boris Cherny into the group, and engineers who had been silently staring at terminals popped up all at once.

The tweet introduced two Claude Code session channels side by side: `/teleport` pulls a cloud-running Session back into your local terminal, while `/remote-control` lets you steer a Session still running on your local machine from a phone or browser. One member stared at the screenshot for two seconds and grumbled that a few days earlier they had asked Claude directly and Claude insisted the web UI could not control local sessions ("looks like Claude's own docs cannot keep up with its releases").

Checking the official docs put everyone at ease: `/remote-control` does not ship your repos, files, or tools to the cloud. Execution stays completely local, and your phone is just a remote viewport. Technically it was not earth-shattering, yet the psychological release was instant. I could not help cracking a joke in the chat:

> "We coders can finally sit in a Starbucks all day nursing a coffee like senior finance execs, except what we are refreshing on our phones are dashboards for half a dozen running Agents."

Behind the joke, people's daily habits really were shifting in late March. Early that same morning, a university researcher remarked that Humanize currently behaved like a rigid hard-constraint solver that stops the moment checkboxes turn green, missing the "soft optimization objective" of automated research loops that keep pushing metrics higher. Sihao Liu laughed and showed his hand: he already had two experiments like that running on `meta-plan`. At 9:30 AM, he shipped a new feature on the `dev` branch where a finished long run automatically launches an Opus session to audit the trace, distills sanitized methodology issues for user approval, and opens them as GitHub Issues in one click. I switched branches right away to test it and asked if it fired automatically once every acceptance criterion passed. Sihao shrugged and gave an honest answer: "I usually never wait around for Humanize to finish completely."

Once Humans shifted from babysitting a terminal nonstop to glancing at progress from a phone, that same habit of "let it generate, then enforce repeated independent inspection" unexpectedly proved itself on a task nobody had planned for: drawing slides.

Right around March 28, I had just wrapped up my OS2ATC 2026 talk on `tcg-rs` and Humanize, which meant wrestling with plenty of architecture diagrams and slide decks. Mention letting a model touch Office files back then and almost everyone shook their head; one university researcher noted their attempts at generating `.docx` and `.pptx` turned out "pretty awful." My first try asking Claude to draw a PPT architecture diagram was the exact same train wreck: three module boxes sitting at jagged heights, arrows floating in midair missing box borders, slanted lines, and spacing left entirely to luck.

Seeing that single-chat nudging got nowhere, I dropped the Humanize RLCR loop I normally used for systems code straight into the slides folder. The result genuinely surprised me: the diagram came out remarkably "clean." Not flashy color palettes, just thorough geometric order. After every layout edit by Claude, the independent Reviewer inspected connections, element ordering, margins, and vertical/horizontal alignment, sending back an itemized list of crooked arrows, misaligned anchors, and cramped labels. The Builder worked down the checklist, tweaking coordinates, straightening connectors, and evening out gaps before the next review pass. After a few rounds, a sketch too messy to show anyone turned into a crisp, properly aligned, projection-ready engineering diagram.

![PPT architecture diagram before and after RLCR review](/figures/02-ppt-review.svg)

That small side quest hit the bullseye on what a Harness actually does: the model did not suddenly grow designer instincts on round one. RLCR broke down a Human's vague, scattered sense of "something looks off here" into concrete constraints that could be named, audited one by one, and corrected across rounds.

Early the next morning (March 31), the group returned to its usual blend of surprises and mishaps. OpenAI had just released `openai/codex-plugin-cc`, drawing playful jabs that "Humanize has no reason to exist anymore." By daybreak, another member sent a hilarious SOS: after mixing two Humanize runs in the same directory, their project's `make clean` wiped `state.md` inside `.humanize`, giving the entire loop instant amnesia. Sihao stared at the report and asked the obvious question: "Why on earth does your `make clean` even know about Humanize?"

Rough scaffolding ready to trip you up on one side; sipping coffee while checking local jobs on a phone and using a code-review loop to straighten slide arrows one by one on the other. Amid the laughs and complaints, the engineer's workspace was quietly changing shape.

---

**Postscript**: The joke about checking dashboards at Starbucks foreshadowed the real demand for mobile monitoring consoles, while using RLCR to polish crooked slide diagrams offered an early proof that independent review loops generalize well beyond source code. For how Humanize 1.0 turns fuzzy quality expectations into verifiable feedback loops, see [Chapter 1 | Humanize 1 & Dual Paradigms](/en/chapters/01-humanize-1).
