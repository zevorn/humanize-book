# 17 | From 118 Glue Files Down to 7: The 2.0 Pivot and the 864-Cycle Leaderboard Night

<div class="story-meta">
  <span>Date: August to November 2026</span>
  <span class="story-tag">#Humanize2</span>
  <span class="story-tag">#GreatSubtraction</span>
  <span class="story-tag">#VLIWBenchmark</span>
  <div class="story-meta-links">

Related Chapters: [Chapter 3](/en/chapters/03-humanize-2-runtime) · [Chapter 4](/en/chapters/04-flow-science)

  </div>
</div>

Open the 2,221-line `loop-codex-stop-hook.sh`, miss one quote escape or drop one child-process signal, and an entire overnight loop would die silently inside a glue web stitched out of `bash`, `jq`, regular expressions, and state files. Stuffing `RLCR` inside a plugin shell had bloated `PolyArch/humanize` to **118 files** over the first half of the year. When the team pivoted in June and July to building a custom terminal, `oh-my-humanize`, they hoped packing workflows into a bespoke binary would save headaches, only to hit an even harder wall. On October 5, the team clicked archive themselves and retired both `oh-my-humanize` and `humanize-plugin` to history.

Ligeng Zhu, Sihao Liu, and Zijian Zhang stated the takeaway with blunt clarity:

> "Stuffing a workflow inside a binary is the worst possible place to put it: you cannot read it, you cannot fork it, and you cannot pit it head-to-head against someone else's workflow."

Rebuilding a terminal sucked all their energy into compatibility quicksand while locking the actual value, the workflow itself, inside a black box. Five days later, the Apache-2.0 `humanfia/humanize` (`hmz` CLI) launched `v0.1.0` with two decisive cuts. First, stop reinventing the underlying tool loop and drive 13 native Agent CLIs already authenticated on the local machine as black boxes, capturing every bit of vendor polish while steering clear of proxy-related account bans. Second, ship zero built-in flows in the runtime core; write every workflow in standard async Python and install, reproduce, and compare them through `Flowverse` pinned to exact Git commits.

The first cut proved itself immediately on their own codebase. Rewriting the full three-stage Humanize 1 workflow in the 2.0 format shrank `humanfia/humanize1-flow` from **118 files down to 7 files** (1 Python Flow plus 6 prompts). Interception logic that once sprawled across two thousand lines of shell hooks became a single Python API call, `builder.on_permission_request(guard)`, letting anyone wire up a new experiment in a dozen lines of code.

With the cost of writing a Flow pushed through the floor, a real test was waiting right on the table. Anthropic's `original_performance_takehome` interview problem, released earlier that year, challenged engineers to optimize a batched tree-traversal kernel on an obscure simulated VLIW + SIMD machine. The passing bar stood at **1,487 cycles** (set by Claude Opus 4.5 running for 11.5 hours on the official harness). Pure-API `DeepSeek-V4-Pro` stalled at 2,401 cycles, single-tool `GPT-5.3-Codex` stopped at 1,711 cycles, and running `/goal` directly barely squeezed down to 1,311 cycles at massive token cost.

Armed with `hmz` as an experimental bench, Zijian Zhang, Sihao Liu, Ligeng Zhu, and community contributors pushed toward the ceiling round by round on the same models and budget. Replacing long-session `/goal` with a context-resetting Ralph Loop / ARAR cut output tokens by nearly 75% at the same cycle count. Switching to heterogeneous **Flame-Chase** relays, alternating the bold refactoring of Claude Fable 5 with the cycle-pinching precision of GPT-5.6 Sol on a shared repository, shaved off roughly another 70 cycles on the same budget. Layering progressive targets that stepped down from 1,500 to 1,300, 1,200, and 1,100 stopped agents from throwing away valid incremental gains just because one jump couldn't reach the finish line.

The cycle count tumbled down the leaderboard: from **1,250 cycles** in Humanize 1.0 and **1,001 cycles** in 1.5, breaking the 1,000-cycle barrier to **994 cycles** in 2.0 and **979 cycles** in 2.5. For the final push, the team brought out `Parallel FC · Git/PR Lite`: three independent clones explored in parallel, and only patches that proved a real speedup on the simulator could open a PR and merge into main. On that mid-October leaderboard night, the terminal finally refreshed to **864 cycles**, **1.72x faster** than Anthropic's passing bar. By November 7, 2026, out of the 9 tied first-place spots on `vliw-challenge.fly.dev` (Without Indices), the Humanize community held **5 seats**.

---

**Postscript**: The 2.0 pivot turned workflows into readable, versioned, strictly ablatable experimental artifacts for the first time, paving the way for the five empirical laws of Flow Science published that October. For the runtime architecture and quickstart, see [Chapter 3 | Humanize 2.0 Runtime](/en/chapters/03-humanize-2-runtime); for the ablation numbers and law breakdowns, see [Chapter 4 | Flow Science](/en/chapters/04-flow-science).
