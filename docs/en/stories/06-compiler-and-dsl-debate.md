# 06 | Building a Compiler and AgentVM in Seven Days, Then Getting Woken Up by One Question

<div class="story-meta">
  <span>Date: April 22 to 30, 2026</span>
  <span class="story-tag">#FlowCompiler</span>
  <span class="story-tag">#AgentVM</span>
  <span class="story-tag">#DSLDebate</span>
  <div class="story-meta-links">

Related chapter: [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime)

  </div>
</div>

In the small hours of April 22, 2026, while the group was praising Humanize for capturing the cleanest Harness lessons around, Sihao Liu splashed cold water on his own creation: "I built Humanize five months ago. It has already reached end of life. Scrapping it and rewriting from scratch is the right answer."

Driving that verdict were three intense weeks of model turnover. Claude Opus 4.7 had just landed, with Kimi K2.6, GPT-5.5, and DeepSeek V4 rolling into the chat one after another; people were re-pairing Builders and Reviewers every single day. Someone even unearthed a Claude Code system prompt forcibly capping responses under 25 and 100 words, which cratered model reasoning and drew a collective sigh: "sophisticated lobotomies only take simple tricks." Humanize 1.0, hard-bolted to one CLI via shell scripts, had genuinely run its course.

Past 8:00 AM that morning, Sihao sketched a three-tier Humanize 2 architecture: `humz` describes workflows, `hcc` compiles them into Stop-Hook-style scripts, and `hvm` executes them as a virtual machine. Hand mechanical flow control to scripts and save the LLM for judgment. A member immediately backed that up: "Put an LLM in charge of control flow and it can mess up a literal copy-paste."

At 8:00 PM on April 23, Sihao posted "Can't sleep, getting up to write Humanize 2," kicking off the community's most computer-architecture-heavy night. He mapped engineering workflows onto a **DFG (Development Flow Graph)**: nodes are Agents, and inputs/outputs fall into four types, namely `Codebase` (variables), `Context` (implicit values), `Prompt` (predicates), and `State` (control flags). Up to four inputs and four outputs per node across three states yielded `3^8 = 6561` CISC instructions, which he trimmed down to 10 core RISC primitives. Under that mapping, token burn corresponds to chip power, models correspond to microarchitectures, and notoriously hard-to-measure Flow benchmarks break down into instruction-level micro-benchmarks.

That same evening produced a line that runs through the rest of this book:

> LLM is the new processor, Agent Flow is the new code. Programmers have shifted from "writing code that describes what a program does" to "writing code that describes the process by which a program is generated."

Right after that, Sihao wrote down `Agent = Model × Tool × Action × Permission`: take the exact same model, swap its tools, actions, or permission boundary, and its behavior transforms completely.

![Four core components of an Agent](/figures/06-agent-formula.svg)

By the next morning, this "compiler universe" kept gathering steam: feed the original Ralph Loop in and the compiler emitted a `goal drift` warning, like catching a combinational feedback loop in digital logic; unreachable nodes got flagged as "dead code (dead Agent)." Early on April 26, Sihao even announced day-one self-hosting: "If a compiler cannot compile itself on day one, it is as embarrassing as building VS Code without using VS Code."

Right when jargon filled the screen and excitement peaked, two blunt pushbacks landed like buckets of ice water.

A developer who had written orchestration scripts went straight to the point: "You can already orchestrate every role and collaboration pattern with an existing programming language and an Agent SDK. Why build a new DSL? If an Agent can already write CUDA directly, what value is there in making it write an extra DSL layer?" Another member let out a sigh: "That exact question is why I stopped halfway through my own build. I could not convince myself."

On the morning of April 27, Sihao shared a node-and-wire prototype. Comments filled with jokes about "going back to Simulink and Scratch Lego blocks," followed by the second splash of cold water: "Node-based workflow tools have been around for two years. I cannot even tell which Flow beats H1 yet, so drawing graphs myself only makes things harder."

Those two questions snapped everyone out of the fever. Sihao quickly dialed back the framing: Workflow-as-PL was first of all a mental model for clarifying structure; the actual implementation would take the fastest, sturdiest path, with zero interest in bolting on LLVM or MLIR for show. Nor could a visual canvas choose the best Flow for users; its concrete payoff right now was static checking before a run takes off, catching broken links and dead nodes early.

At 2:30 AM on April 30, exactly seven days after "Can't sleep," the first MVP hit the table: a VS Code extension packing an AgentVM and compiler, sidestepping the contentious MCP stack by spawning terminals and driving CLIs with simulated input, and genuinely firing the drift warning when handed the original Ralph Loop. Sihao put the disclaimer right up front: "Right now the odds of crashes and bugs are over 90%. Please come help fix the code expecting it to break." That evening he merged Humanize 1 `1.16` into main, placing a sober semicolon at the end of the first era.

---

**Postscript**: Those seven days of intense building and two sharp reality checks left behind `Agent = Model × Tool × Action × Permission` and the core split of "hand mechanical control to the runtime, keep judgment in the model," while planting the seed for a major subtraction. Three months later, that DSL question proved dead-on: custom syntax, simulated terminals, and HTML prototypes were all cut, and `humanfia/humanize` returned to native async Python. For the complete trajectory, see [Chapter 2 | Subtraction Toward 2.0](/en/chapters/02-road-to-runtime).
