# 25 | From `KDA²` 3.4x and Four Papers in a Week to the 17.37-Million-Line Proof Night

<div class="story-meta">
  <span>Date: September to November 2026</span>
  <span class="story-tag">#KDA</span>
  <span class="story-tag">#TokenMaxing</span>
  <span class="story-tag">#ProofFactory</span>
</div>

<div class="story-meta-links">

Related Chapters: [Chapter 6 | Humanize NEXT](/en/chapters/06-humanize-next) · [Chapter 8 | Paradigms, Context & Formal Gates](/en/chapters/08-paradigm-context-and-formal-gates) · [Chapter 9 | Economics, Infra & Topologies](/en/chapters/09-economics-infra-and-topologies)

</div>

Between September and November 2026, scrolling through the Humanfia.ai chat every day almost guaranteed running into a heavyweight link from Ligeng Zhu: a kernel speedup curve in the morning, an arXiv PDF in the afternoon, and a formal proof preprint at midnight that kept half the group wide awake.

On September 11, while outside gossip framed several GPU kernel agent efforts inside NVIDIA as an internal horse race, Ligeng Zhu posted the speedup curve of `KDA²` (`Kernel Design Agents` paired with `CAKE`) optimizing the Kimi Delta Attention kernel straight into the group: performance climbed from `1.0x` all the way to **`3.4x`**. By September 29, he settled the debate with two crisp orthogonal lines: holding the DSL fixed, `KDA` beats `/goal`; holding the harness fixed, `CAKE/TIRx` beats `CuTe`; combining both is what yielded `3.4x`. The work landed directly in the CMU MLSys open-source course repo, alongside a public `KDA wishlist` taking kernel requests from the community.

During that same stretch, he was helping Sihao Liu secure NVIDIA management approval for open-source contributions while firing off razor-sharp observations on multi-agent engineering in the chat. On September 28, when members complained that long-running monitor subagents kept coasting and burning budget without doing real work, he nailed the root cause in two sentences:

> "`subagent` means weak control, weak startup, and weak exit. `watch` burns a ton of tokens; what works better is spinning up a session periodically, continuing if there is progress, and exiting if there isn't."

On October 4, looking back over three months of Humanize field work, he pointed straight back to the project's name: "Going back to `humanize the agents`, workflows that Humans refined over decades and centuries exist for a reason." Handing mechanical scheduling and periodic cleanup to deterministic scripts is exactly what helped him post the top score in `KDA for KDA`.

Once October hit, Ligeng's shipping cadence accelerated noticeably. In the early hours of October 5, a distributed DAG lifted Humanize back to #1 on `Lean-Eval`. That same day, his podcast episode with Sihao Liu on *Emergence Lab* went live under the blunt title "After Burning 40 to 50 Million RMB Worth of Tokens." Between October 8 and 12, in the span of a single week, he dropped the Humanize V1 paper (`arXiv:2610.08900`) followed immediately by three new arXiv papers covering science olympiads, ML engineering, and formalizing the Geometrization Conjecture (`2610.13632`, `2610.13494`, `2610.13897`). When someone worried Lean was too steep to learn, he tossed off an easy answer: "Mostly because Humans won't be the ones writing Lean anyway."

On October 28, he formally announced `Humanize-Prover`'s formalization of the 4D Kakeya conjecture and laid out the tiered compute budget cleanly: lower-level proof execution can be delegated to open-source models, while high-level decomposition and scheduling still require the strongest frontier models. On November 7, he delivered *From Tokens to Productivity* at UCSD MLSys. Two days later, when the chat got locked in a heated debate over whether LLM businesses were doomed to fight over consumer traffic, Ligeng pulled out Eli Lilly's $67.2 billion profit across the first three quarters of 2026, larger than the combined revenue of seven leading AI companies, pointing straight to scientific discovery and industrial engineering as the real prize and adding: "Data expires eventually; ways of thinking and time are the real moat." On November 10, he showcased the **millisecond retrieval over 3.5 million lemmas** powering `Humanize-Prover` and pitched `Proving as a Service` (running formal proofs daily just like CI). On November 18, he open-sourced the LLM quantization recipe tool `humanfia/qda`.

The biggest shock landed near midnight on November 20. Sihao Liu dropped a link to `alpo.ge/remark.pdf` into the chat; within minutes, Ligeng verified the context and let out a single exclamation:

> "One mathematician token maxing for 6 weeks, a 250,000-page proof. `token maxing = intelligence maxing`."

In less than 48 hours, the Lean and Mathlib communities confirmed that this **17.37-million-line** Lean proof of the Riemann Hypothesis relied only on three standard axioms and passed kernel verification. The group toggled between awe and dark humor. One member joked: "Q: What is the Riemann Hypothesis? Claude: Did you mean the Riemann Theorem?" Sihao Liu laughed and added: "Imagine your PhD advisor saying: remember to knock out the Riemann Hypothesis by next month."

From late September, when Zijian Zhang generated a two-hour lecture course on a sub-$30 subscription and Ligeng quipped that "Humans have turned into certification and licensing agencies," to mid-November, when a community member's Bilibili demo attracted investor DMs and he shot back "If you strike it rich, share the tokens!", the organizer linking the cross-institution Humanfia team spent three relentless months dragging one question onto center stage: how to turn raw compute into hard, verifiable results.

---

**Postscript**: Across those months, Ligeng Zhu's steady chain of deliverables (`KDA²`, `QDA`, four arXiv papers, `Proving as a Service`, and the principle of mechanical control to save tokens) expanded Humanize from a coding loop into an empirical platform for GPU kernels, mathematics, and ML engineering. For full benchmarks and the evolution of formal verification, see [Chapter 6 | Humanize NEXT](/en/chapters/06-humanize-next), [Chapter 8 | Paradigms, Context & Formal Gates](/en/chapters/08-paradigm-context-and-formal-gates), and [Chapter 9 | Economics, Infra & Topologies](/en/chapters/09-economics-infra-and-topologies).
