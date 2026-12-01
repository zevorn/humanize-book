# 26 | A Two-Hour Online Course, `Manual Coding`, and Three Months of Nonstop `hmz` Releases

<div class="story-meta">
  <span>Date: September to December 1, 2026</span>
  <span class="story-tag">#ManualCoding</span>
  <span class="story-tag">#ReferenceCoding</span>
  <span class="story-tag">#hmzEvolution</span>
</div>

<div class="story-meta-links">

Related Chapters: [Chapter 3 | Humanize 2.0 Runtime](/en/chapters/03-humanize-2-runtime) · [Chapter 8 | Paradigms, Context & Formal Gates](/en/chapters/08-paradigm-context-and-formal-gates) · [Chapter 9 | Economics, Infra & Topologies](/en/chapters/09-economics-infra-and-topologies)

</div>

If Ligeng Zhu spent the autumn and winter of 2026 pushing Humanize against ever bigger scientific problems, Zijian Zhang turned those same months into a nonstop streak of shipping releases and redrawing engineering mental models. Between weekly `hmz` changelogs, desktop launches, crossover Bilibili demos, and crisp late-night verdicts in the chat, several of the community's most quoted terms came straight from him.

On September 11, he opened with a weekly `hmz` changelog packing ten features at once: one-line `$flow` startup, zero-argument `/resume`, a multi-pane `/monitor`, `--json` output across 11 subcommands, tiered failover, and automatic stall detection plus retry whenever a single turn went silent for over 15 minutes. The next day, when talk turned to the then-booming MCP protocol, he poured cold water on it cleanly: MCP was a heavyweight legacy design from the pre-agent era, whereas strong models prefer self-documenting CLIs with `--help` and plain-text pages using progressive disclosure. On September 20, watching Claude draft spotless specs for `hmz`, he deadpanned: "At this point I honestly think the main value of a Spec is stopping me from requesting breaking changes."

On the evening of September 29, Zijian ran a casual side experiment that briefly silenced the entire chat. He handed the slide deck from his previous year's undergraduate course to the freshly released `Opus 5.5`, burned roughly $1,000 worth of API-equivalent tokens (under $30 amortized on a monthly plan), and got back a complete two-hour lecture video with animations and voiceover. He dropped one blunt observation into the chat:

> "Tested `Opus 5.5` with my undergrad lecture slides from last year to generate a 2-hour video, and it taught way better than I did. Spent about $1,000 in tokens, which comes to under $30 on a subscription. The online course industry is over."

Once October arrived, he poured his energy into rebuilding the developer experience. Between October 4 and 11, he threw out his own taxonomy from a few months earlier and declared that **Vibe Working and Auto Working had to split cleanly**: Auto grinds through hard long-horizon problems, whereas Vibe wants features done instantaneously, making it a far harder control problem. Pure terminal TUIs packed too little information density and couldn't push notifications for concurrent jobs, so he locked in a **remote Daemon + local GUI** architecture and shipped three milestones at breakneck speed: `v0.1.0` with `uv tool install hmz` on October 10; `v0.2.0-beta.2` with direct SSH connection to remote daemons on October 13; **`v0.2.0`** on October 17, unveiling a signed macOS desktop app, a rebuilt `hmz web`, `Exomyth` flamegraphs, `/btw` side-channel multi-chat, and the `CogAnchor` proxy gateway; and `v0.2.1` on October 20 adding workspace-free Epic creation and session isolation. Clicking through the animated interactive docs myself, I couldn't help joking in the chat that it "made me feel years younger."

Outside the codebase, he dropped two thought-provoking ideas in late October. Early on October 22, he argued that Spec Coding that locks down internal implementation layer by layer was already going obsolete; going forward, Humans only need to specify the environment, functional behavior, and external interfaces while letting models evolve the internals, a style he named **`Manual Coding`** (writing a user manual). That afternoon he added a line that traveled fast: "The essence of spaghetti code is insufficient regularization." One week later, on October 29, he tightened the idea into **`Reference Coding`** (writing terse reference sheets akin to CLI flag docs and API contracts, half-joking that it was "PM-style coding"), sparking a wide-ranging community debate over minimum maintenance granularity and code ownership.

That very same week, he pulled off a string of multimodal experiments on Bilibili. On October 25, driving Blender directly with `Opus 5.5` proved awkward; the next day he paired `GPT Image 2` multi-view reference sheets with orthographic projection checks so the model could self-correct perspective drift, and on October 28 he published a demo running from a single hand-drawn sketch all the way through MMD modeling, rigging, physics, and camera work. Right after came four math formalization explainer videos plus `icfab`, an interactive chip-fabrication ebook built with `Opus 5.5`.

In November, his observations cut straight to infrastructure fundamentals. On November 2, he noted that "prompts are essentially dynamic parameters." On November 11, he argued that reasoning effort tiers would gradually vanish (his **Effort obsolescence thesis**). On November 13, he walked through the Humanize runtime, Flow Science, and `Outworlder` at the MFCP open-source session. On November 16, he split shared CI and builds out of `Environment` into a standalone `Service` layer, laid down the hard rule that "`AGENTS.md` should not exceed 50 lines," and flagged the ban risk of running automated concurrency against `Antigravity` subscriptions. On November 22, he released **`Humanize Desktop 0.3.0`** integrating `Ai-chan` and system-level sandboxing. On November 29, after confirming frontier models could already operate remote hosts and FPGAs over bare SSH, he pivoted `hmz`'s next phase decisively toward "scheduling massive numbers of sessions."

On December 1, he left the group with two crisp parting notes: the practical "Chinese canary" signal (the instant `Opus 5.5` stops speaking Chinese to you, assume your other `CLAUDE.md` constraints are about to slip and switch sessions immediately), and his one-line answer to everyone noting that multi-agent topologies still hadn't settled on a single standard:

> "If it had converged, `hmz` would have no reason to exist."

---

**Postscript**: Across those few months, Zijian Zhang pushed `hmz` from a CLI prototype to the `v0.3.0` desktop release and four-layer architecture while using hands-on experiments to draw sharp engineering lines between Vibe and Auto, Spec and Reference, and Environment and Session. For the complete architecture and evolution, see [Chapter 3 | Humanize 2.0 Runtime](/en/chapters/03-humanize-2-runtime), [Chapter 8 | Paradigms, Context & Formal Gates](/en/chapters/08-paradigm-context-and-formal-gates), and [Chapter 9 | Economics, Infra & Topologies](/en/chapters/09-economics-infra-and-topologies).
