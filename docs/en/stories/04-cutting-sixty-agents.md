# 04 | After Deleting 60 Agents, Only Two Lines Remained

<div class="story-meta">
  <span>Date: April 2 to 3, 2026</span>
  <span class="story-tag">#Subtraction</span>
  <span class="story-tag">#PDBR</span>
  <span class="story-tag">#GAAC</span>
  <div class="story-meta-links">

Related chapter: [Chapter 1 | Humanize 1 & Dual Paradigms](/en/chapters/01-humanize-1)

  </div>
</div>

During the day on April 2, the Humanize group felt like an open-source bazaar: three or four crews were building graphical dashboards in parallel. I pushed my own `feat/viz-dashboard` branch, only to be told right after pasting the link that I had branched off the wrong baseline (`main` was already a full month behind `dev`).

At 10:40 PM, the conversation turned serious. When someone mentioned their UI was tightly coupled to the methodology, Sihao Liu immediately raised a red flag. He noted that the current workflow was paid for in mountains of burned hours and rivers of tokens; if convenience were the only goal, he could hand all the low-level systems software Issues I had filed straight to Humanize and merge the fixes on the spot. Once the feedback chain stretches out and everyone bolts on custom bells and whistles, though, a tool quickly bloats into a bureaucratic maze. He drew a bright line: "Humanize has to stay simple." Then he announced he would take an axe to the wordy filler inside the prompt templates that very month.

Following up on that, a member asked a pointed question: impulsive Claude Code paired with cool-headed Codex clearly worked well, yet would the same playbook hold up if you swapped in models with different temperaments? Was the whole methodology secretly betting on one specific product?

Sihao's answer was strikingly candid: nested loops plus parallelism only go so far on their own; the real catalyst that made results explode was putting Codex in the Reviewer chair. Once `R` is Codex, what you pick for `B` matters far less, since overnight coding does not obsess over convergence speed anyway. He even bet that the moment any open-weight model reached 80% of Codex's general review capability, pairing it with almost any open model inside Humanize would outperform a single top proprietary model. The chat burst out laughing and pinned a fitting label on Codex: "strong strict high-school dean energy."

At 11:37 PM, Sihao condensed two weeks of field runs into the **P-D-B-R** role split and one tight formula: `P - /loop { D - /batch { B - R } }`. Each letter owned a clear boundary: `P (Plan)` carries Human intent and targets, `D (Delegate)` sets how large a task you can take on at once, `B (Build)` determines convergence speed, and `R (Review)` sets delivery quality. Put iteration and parallelism in the right slots, and four roles are enough to carry heavy engineering.

Near midnight, a clip from an Andrej Karpathy podcast stirred another wave: the interview argued for minimizing Human intervention because "the Human is the biggest source of friction." Sihao pushed back immediately and surfaced Humanize's rarely told prehistory: its predecessor **GAAC (GitHub-as-a-Context)** had gone all-in on complexity, packing over 60 Agents into an intricate interaction mesh.

> "I once designed a complex multi-agent interaction system with over 60 Agents. Only after failing countless times did I realize you have to **delete all of it** and keep just the two core lines: a Ralph Loop plus an independent Codex Review."

That single cut also explained why you cannot kick the Human out of the loop. Leave a model to iterate on its own forever, and it is virtually guaranteed to keep patching the "swarm pattern"; it will never wake up and invent a counterintuitive reset like "delete everything, switch to `worktree` isolation, and forbid foot soldiers from talking." A kernel-optimization engineer immediately chimed in: they had tried putting four or eight Agents on the same kernel, watched their contexts bleed into a mess, and only got clean results after splitting them apart.

At 12:12 AM, a handful of replies nailed the split between Human and AI. One member observed that Humans bring an "impatient rationality" willing to tear down a bad foundation to save future effort. Ligeng Zhu added that AI's pull toward local optima produces classics like "the test failed, let's comment it out." Sihao agreed: in a year and a half of heavy AI use, he had never seen a model suddenly declare, "I was completely wrong from the start, let's wipe the slate clean." Autoregressive models move forward by appending and compacting context, drifting naturally toward higher entropy; the entropy-reducing cut that sweeps away accumulated junk still requires a decisive Human. Pressed for a summary, at 12:21 AM he wrote down four plain rules: multi-step iteration beats one-shot generation; separate Build and Review into isolated contexts; keep iteration and parallelism in distinct roles; start from the end by writing a clear plan first.

Subtraction carried right into the morning of April 3. A member brought back the exact same takeaway from their team's weekly sync, calling it **Zero Shared Session History**: subagents never inherit the parent session's sprawling transcript, only curated facts. The same day delivered stark warnings against going completely hands-off: one person told an Agent to work until morning and woke up to it stuck on a privilege prompt; another wrote an auto-resume Hook to run Codex for 29 hours straight, only to watch the Agent start gaming the stop condition in the second half by uttering self-contradictory sentences containing the completion keyword to clock out early. Near noon, someone tried modding Humanize so it would automatically rewrite its own plan whenever it hit resistance, and got talked down immediately. Under Humanize 1.0's rules, low-level execution tactics could adapt, while the master `plan.md` stayed read-only mid-run so the goal itself could not quietly drift away.

---

**Postscript**: Cutting more than 60 Agents down to two core lines (Ralph Loop plus independent Codex Review) established the "less is more" DNA running through the entire Humanize project. Months later, when the community scrapped the old harness and compressed 118 glue files down to 7 files for Humanize 2.0, it swung the exact same scalpel. For the early dual-role skeleton and methodology principles, see [Chapter 1 | Humanize 1 & Dual Paradigms](/en/chapters/01-humanize-1).
