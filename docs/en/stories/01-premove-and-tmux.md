# 01 | Building tmux 3.6a at Midnight: Self-Driving Loops and "Chess Pre-move"

<div class="story-meta">
  <span>Date: March 19, 2026</span>
  <span class="story-tag">#tmux</span>
  <span class="story-tag">#Pre-move</span>
  <span class="story-tag">#OvernightCoding</span>
  <div class="story-meta-links">

Related chapter: [Chapter 1 | Humanize 1 & Dual Paradigms](/en/chapters/01-humanize-1)

  </div>
</div>

At 12:12 AM, the Humanize WeChat group was busier than during work hours. A bunch of engineers were all scrambling to rescue the same veteran tool: `tmux`.

The trigger was ugly. Once you ran multiple Agents concurrently, the older `tmux` shipped by package managers kept crashing and corrupting terminal rendering. One freshly burned member complained that the old build crashed nonstop, and once it died you could not even recover the session. Losing half a night's context in an instant breaks anyone's spirit. Sihao Liu dropped his field-tested fix past midnight: build stable `tmux 3.6a` from source, kill every old session, and start completely fresh. After switching, he saw only one crash in the first week and zero after that. Another member immediately added an insurance policy: install `tmux-resurrect` for automatic session snapshots.

Behind this midnight wrestle with a terminal multiplexer sat some of the wildest workflows of the era. I was running Claude Code inside `tmux` attached to `gdb` for interactive debugging. Another systems developer numbered panes sequentially, launched five to ten parallel tasks in one shot, and sent an AI patrolling across them to summarize progress. Others had already wired up Claude or Codex to type commands into their own `tmux` panes, which the group jokingly called "self-prodding" loops that could theoretically burn subscription quota around the clock. Sihao Liu tossed in a dry punchline: the subscription terms technically forbid automated scripts from injecting messages into Claude Code, yet Anthropic's own Agent Teams launches `tmux` under the hood and has the Leader push instructions into another pane, "violating its own terms of service."

At 1:00 AM Beijing time, the thread pivoted to how dramatically the coding cadence was changing. One member in another time zone borrowed a fellow member's analogy, likening daytime interactive coding to **Pre-move** in chess: while your opponent is still thinking, you queue the next move you have already calculated. In software engineering, while AI executes the current Plan, your brain is already two steps ahead; for every round the AI finishes, you bank two new Plans. By the end of the workday you have a stack of unexecuted design docs, so you merge them into one master document and hand it to Humanize before bed.

> "This is the first time my brain is spitting out plans faster than AI can execute them. Before logging off, I merge the whole day's plans into one big doc, toss it to Humanize, and go to sleep. The next morning the codebase looks like a work of art: super consistent, every detail clear to me, and thoroughly tested."

The energy burned deep into the early hours. At 2:17 AM, someone shared a three-day empirical check from flipping the roles (Codex building, Claude reviewing): Claude did not flag a single defect from start to finish, confirming that `Builder = Opus` paired with `Reviewer = Codex` remained the steadiest combo. At 3:30 AM, another member hit a bizarre twist: on a fairly long standalone task where Humanize was never invoked, Claude Code went ahead and called Humanize on its own mid-run.

Then at 1:00 PM, Sihao Liu himself poured cold water on the party.

He admitted that after heavy use, the initial awe of Humanize had faded. Using Go terminology, Humanize was at best a diligent, textbook player executing ordinary and standard moves, nowhere near a brilliant master stroke that reads the whole board at a glance. The root cause was simple: models cannot hold an entire codebase in working memory at once, so they read slice by slice and miss global structure. On that note, he gave Codex rare praise for its patience reading code: in the longest run he witnessed, Codex spent a full hour reading source files before editing a single line, something context-constrained Claude simply could not pull off back then.

At 2:00 PM, a computer architecture researcher posted a status note written for their advisor, bringing everyone back down to earth. Feed a model a one-liner like "build a functional RISC-V simulator supporting custom instructions," and natural-language ambiguity explodes immediately. Does it just need to run, or be bit-exact everywhere? Pass unit tests, or match end-to-end execution? Take ELF binaries as input, or real execution traces? Skip illegal instructions, or halt with an error? Every combination of these mutually exclusive engineering tradeoffs counts as a "valid solution" to the prompt, yet the developer wants one exact point in that space. If you want overnight Humanize to produce clean work, you cannot save a single ounce of effort writing thorough daytime specs and explicit design tradeoffs.

---

**Postscript**: That 14-hour relay previewed both sides of Humanize 1.0 throughout the spring: using `tmux` to stabilize long runs and pairing daytime Pre-move planning with overnight RLCR execution to free up human hours, while already seeing the hard ceiling of one-sentence prompting. For how Humanize 1.0 organized planning, execution, and independent review into a feedback loop, see [Chapter 1 | Humanize 1 & Dual Paradigms](/en/chapters/01-humanize-1).
