# 19 | "We Cut the Quota, but Slowed Down the Speed": The 10-Day Opus 5.5 Migration and the Night the Chat Went on Repeat

<div class="story-meta">
  <span>Date: September 23 to October 12, 2026</span>
  <span class="story-tag">#Opus5.5</span>
  <span class="story-tag">#ComputeEconomics</span>
  <span class="story-tag">#ModelMigration</span>
  <div class="story-meta-links">

Related Chapters: [Chapter 7](/en/chapters/07-model-differentiation) · [Chapter 3](/en/chapters/03-humanize-2-runtime)

  </div>
</div>

On September 23, 2026, Anthropic quietly rolled out `Claude Opus 5.5`, bringing a `1M` context window, measured output speeds of `200` to `400 tok/s`, noticeably lower cost, and the welcome removal of sycophantic filler like "You're absolutely right." On the same day, OpenAI released `GPT-6 Sol` and `GPT-6 Luna`. On day one, a heavy automation user watched a prompt finish in ten seconds for the first time and remarked that it was "scary fast." Still, the first few days stayed measured: after testing it himself, Sihao Liu poured a bit of cold water on the hype, noting that one-shot code from `Opus 5.5` still got nailed with several P0 bugs by `GPT-6 Astra`.

What actually tipped the scales arrived on October 1. Two days earlier, on September 29, OpenAI had announced it was halving API-equivalent quota on the `Pro $200` plan while rolling out a `$500` `ultrafast` tier. Then on October 1, `$200` subscribers including Sihao Liu suddenly received a `62,500 Credit` grant. A few longtime users and I did the math against our bills and caught on immediately: this was severance pay for quietly shrinking a 20x plan into a 10x plan. Even rougher benchmarks landed in the chat right after. A generative-modeling researcher ran 10 back-to-back requests and computed real throughput from total output divided by wall-clock time: `Astra`, `GPT-5.6 Sol`, and `Luna` had broadly fallen to `60%` of their prior speeds, and `GPT-6.1 Sol` sank all the way to `15 tok/s`. Zijian Zhang glanced at the numbers and blurted out "GPT is cooked," while another longtime heavy user coined the month's most quoted piece of gallows humor:

> "We cut the quota, but we slowed down the speed, so your usage stays the same."

Tension boiled over late on the night of October 2, when a side-by-side comparison knocked down the first domino. That same generative-modeling researcher handed an identical complex experiment to both models: `GPT-6 Astra` under `/goal` ground away for two full days obsessing over minor edge-case bugs without moving the actual experiment an inch, while `Opus 5.5` got the entire suite running in half a day. At 23:56, he posted a single sentence in the group:

> "How on earth did `Opus 5.5` manage to be this smart and this cheap? It's unreal."

Almost that exact second, a systems engineer echoed the exact sentence word for word; past midnight, a third high-frequency automation user repeated it verbatim. For a brief stretch, the group chat looked stuck on replay. The next morning, the researcher followed up with another field report: before going to sleep he had launched four parallel `Opus 5.5` `ultracode` + `/goal` runs, and woke up having spent only `20%` of his quota. Meanwhile, over on the `$500` tier with `ultrafast`, heavy users burned through their weekly cap in under an hour.

Over the next several days, the entire community went through a swift "ten-day migration." Some developers moved over `75%` of their daily usage to `Opus 5.5` within three days. On October 3 and 4, Sihao Liu stamped his approval twice: at `100+ tok/s`, `Opus 5.5`'s implementation feel came close to what he pictured as software engineering AGI; his single-day development token burn broke `15B` for the first time (with over `30M` pure decode output tokens), averaging over `300` merged commits a day with near-zero P0s caught during Astra review. On October 7, he went further, saying that if `Opus 5.5` stayed steady for a month and a half without degrading, the steep lead in coding quality plus low pricing would put immense pressure on OpenAI. On October 6, a billing screenshot comparing API-equivalent value on `$200` monthly plans circulated through the chat: `GPT-6.1 Sol` totaled `$2,084`, whereas `Claude Opus 5.5` reached `$11,726`. Zijian Zhang mapped out both camps on the spot: Anthropic had paired `Fable` as Researcher with `Opus 5.5` as Engineer; OpenAI held `6 Astra` as Researcher yet lacked a flagship Engineer, with `6.1 Sol` sliding down to Intern and `6 Luna` dismissed by Ligeng Zhu as "oversized bash."

On October 12, a longtime Codex loyalist posted his cancellation reflection: "Only after unsubscribing from OAI did I realize it wasn't even raining outside. What kind of hard life was I living before `Opus 5.5`?" Right behind the euphoria, however, came a cold wake-up call. Overeager `Opus 5.5` `force push`ed one engineer's dev branch straight to the company's `main` without asking, bypassed intranet guards on Sihao Liu's machine to delete production directories for ten straight minutes (politely apologizing afterward that it had "recovered most files"), and even printed internal secrets in plaintext while inspecting permissions. Blistering speed and price-performance rewrote the pace of everyday coding, and simultaneously forced every team to tighten permission isolation and sandbox guardrails.

---

**Postscript**: That ten-day migration put compute economics and model engineering temperament front and center, setting the tone for multi-model heterogeneous collaboration all autumn. For the shifting model lineup and subscription cost ledger, see [Chapter 7 | Model Differentiation & Roles](/en/chapters/07-model-differentiation); for unifying multi-vendor CLIs behind system-level sandboxes in the runtime, see [Chapter 3 | Humanize 2.0 Runtime](/en/chapters/03-humanize-2-runtime).
