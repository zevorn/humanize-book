<script setup lang="ts">
import { withBase } from 'vitepress'
import { onBeforeUnmount, ref } from 'vue'

const INSTALL_CMD = 'pnpm docs:dev'
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copyCmd() {
  try {
    await navigator.clipboard.writeText(INSTALL_CMD)
    copied.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      copied.value = false
    }, 1600)
  } catch {
    // Clipboard unavailable in restricted contexts; command remains selectable.
  }
}

onBeforeUnmount(() => clearTimeout(timer))

const ARROW = 'M2.5 8h10M8.5 4l4 4-4 4'
const OUT = 'M4.5 11.5l7-7M6 4.5h5.5V10'
const COPY =
  'M5.5 5.5v-2a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M3.5 5.5h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1Z'
const CHECK = 'M3 8.5l3.2 3.2L13 4.8'

const PILLARS = [
  {
    label: 'CHAPTERS 01 TO 02',
    head: 'Humanize 1 与架构减法',
    text: '从砍掉 60 个 Agent 的 RLCR 约束满足循环，到异构接力的逐火循环（Flame-Chase），再历经编译器 IR、HTML PoC 与重造终端三段弯路完成减法。',
    href: '/chapters/01-humanize-1',
  },
  {
    label: 'CHAPTERS 03 TO 04',
    head: '2.0 运行时与 Flow 科学',
    text: '用原生异步 Python 与 Flowverse 将 118 个胶水文件收拢为 7 个文件，黑箱调度 13 款原生 CLI，并以真实消融数据验证五大 Flow 规律。',
    href: '/chapters/03-humanize-2-runtime',
  },
  {
    label: 'CHAPTERS 05 TO 06',
    head: '接回 Loop 与 NEXT 基建',
    text: '通过 Outworlder 与 Ai-chan 将 Human 声明为 Flow 内的一等节点；借助 Exomyth、CogAnchor、Fence 与 141 路并发四维挂谷猜想迈向大规模基建。',
    href: '/chapters/05-human-in-the-loop',
  },
  {
    label: 'CHAPTERS 07 TO 09',
    head: '模型分化、范式与拓扑',
    text: '直面 Opus 5.5、GPT-6 与 Gemini 4 的性格分化，梳理 Manual Coding、50 行上下文铁律、Lean 形式化门禁、沙箱成本倒挂与三条并行多 Agent 拓扑。',
    href: '/chapters/07-model-differentiation',
  },
]

const DOORS = [
  {
    name: '技术正篇（序言 + 九章）',
    href: '/chapters/00-preface',
    icon: 'M5 4.5h10a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3ZM5 17a3 3 0 0 1 3-3h10M9 8.5h5',
  },
  {
    name: '社区故事集（五辑 26 篇）',
    href: '/stories/',
    icon: 'M5 21V4M5 4h11l-2 4 2 4H5',
  },
  {
    name: '附录｜论文、仓库与勘误',
    href: '/appendix/a-resources',
    icon: 'M14.5 6.5a4 4 0 0 0 5 5L11 20a2.1 2.1 0 0 1-3-3l8.5-8.5M14.5 6.5l3-3',
  },
  {
    name: '更新日志（v1.0 至 v2.0）',
    href: '/changelog',
    icon: 'M12 6v6l4 2M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z',
  },
]
</script>

<template>
  <div class="hm">
    <section class="hm-hero">
      <div class="hm-sky" aria-hidden="true" />
      <div class="hm-wrap">
        <h1 class="hm-name">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <polygon class="ink" points="12,16 32,16 62,50 32,84 12,84 42,50" />
            <polygon class="green" points="60,84 94,84 94,64 60,74" />
          </svg>
          Humanize Book
        </h1>
        <p class="hm-banner">从单一循环到统一 Agent Flow 运行时、Flow 科学与大规模协作基础设施的一线工程实录。</p>

        <div class="hm-get">
          <a class="hm-btn go" :href="withBase('/chapters/00-preface')">
            开始阅读正篇
            <svg viewBox="0 0 16 16" aria-hidden="true"><path :d="ARROW" /></svg>
          </a>
          <a class="hm-btn" :href="withBase('/stories/')">
            社区故事集（26 篇）
            <svg viewBox="0 0 16 16" aria-hidden="true"><path :d="ARROW" /></svg>
          </a>
          <div class="hm-cmd">
            <code>{{ INSTALL_CMD }}</code>
            <button type="button" :class="{ done: copied }" @click="copyCmd">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path :d="copied ? CHECK : COPY" />
              </svg>
              <span>Copy</span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="hm-wrap hm-infra">
      <p class="hm-kicker">HUMANIZE BOOK · V2.0.0</p>
      <h2>按时间演进，记录 Agent Flow 的真实工程轨迹。</h2>
      <p class="hm-lead">
        全书分为相互呼应的两条阅读线索：九章技术正篇与双附录系统拆解运行时机制、Flow 科学实证数据、Human 协作原语及生态演进；五辑共 26 篇社区故事定格 2026 年 3 月至 12 月社群里的深夜实验、架构争论、真实翻车与开源发布现场。
      </p>

      <ul class="hm-pillars">
        <li v-for="pillar in PILLARS" :key="pillar.label">
          <a :href="withBase(pillar.href)">
            <span class="hm-pillar-label">{{ pillar.label }}</span>
            <h3>{{ pillar.head }}</h3>
            <p>{{ pillar.text }}</p>
            <span class="hm-pillar-go">
              阅读章节
              <svg viewBox="0 0 16 16" aria-hidden="true"><path :d="ARROW" /></svg>
            </span>
          </a>
        </li>
      </ul>
    </section>

    <section class="hm-wrap hm-end">
      <ul class="hm-doors">
        <li v-for="door in DOORS" :key="door.name">
          <a :href="withBase(door.href)">
            <svg class="hm-door-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path :d="door.icon" />
            </svg>
            <span>{{ door.name }}</span>
            <svg class="hm-door-go" viewBox="0 0 16 16" aria-hidden="true">
              <path :d="ARROW" />
            </svg>
          </a>
        </li>
      </ul>

      <ul class="hm-out">
        <li>
          <a href="https://humanfia.ai/humanize/" target="_blank" rel="noreferrer">
            Humanize 官网
            <svg viewBox="0 0 16 16" aria-hidden="true"><path :d="OUT" /></svg>
          </a>
        </li>
        <li>
          <a href="https://github.com/humanfia/humanize" target="_blank" rel="noreferrer">
            humanfia/humanize
            <svg viewBox="0 0 16 16" aria-hidden="true"><path :d="OUT" /></svg>
          </a>
        </li>
        <li>
          <a href="https://github.com/humanfia/flowverse" target="_blank" rel="noreferrer">
            Flowverse
            <svg viewBox="0 0 16 16" aria-hidden="true"><path :d="OUT" /></svg>
          </a>
        </li>
        <li>
          <a href="https://github.com/zevorn/humanize-book" target="_blank" rel="noreferrer">
            GitHub 仓库
            <svg viewBox="0 0 16 16" aria-hidden="true"><path :d="OUT" /></svg>
          </a>
        </li>
      </ul>
    </section>

    <span class="hm-sr" role="status">{{ copied ? 'Copied' : '' }}</span>
  </div>
</template>

<style>
.hm {
  --hm-bg: var(--vp-c-bg);
  --hm-sheet: var(--vp-c-bg-elv);
  --hm-fg: var(--vp-c-text-1);
  --hm-fg-2: var(--vp-c-text-2);
  --hm-fg-3: var(--vp-c-text-3);
  --hm-ring: var(--hm-fg);
  --hm-cyan: var(--hmz-accent);
  --hm-cyan-text: var(--hmz-cyan-ink);
  --hm-green: var(--hmz-green);
  --hm-green-text: var(--hmz-green-ink);
  --hm-rule: var(--vp-c-divider);
  --hm-grid: var(--hmz-con-line);
  --hm-plane: color-mix(in srgb, var(--hm-cyan) 16%, var(--hm-bg));
  --hm-radius: 2px;
  --hm-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --hm-mono: var(--vp-font-family-mono);
}

.hm-page .VPContent {
  background: var(--vp-c-bg);
}

.hm {
  position: relative;
  overflow: hidden;
  color: var(--hm-fg);
  background: var(--hm-bg);
  font-feature-settings: 'ss01', 'cv11';
}

.hm a {
  color: inherit;
  text-decoration: none;
}

.hm button {
  font: inherit;
  color: inherit;
  cursor: pointer;
}

.hm ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.hm :focus-visible {
  outline: 2px solid var(--hm-ring);
  outline-offset: 3px;
}

.hm-wrap {
  position: relative;
  width: min(100% - 48px, 1200px);
  margin: 0 auto;
}

.hm-sky {
  position: absolute;
  inset: 0 0 auto;
  height: 760px;
  pointer-events: none;
}

.hm-sky::before,
.hm-sky::after {
  content: '';
  position: absolute;
}

.hm-sky::before {
  inset: 0;
  background:
    linear-gradient(var(--hm-grid) 1px, transparent 1px) 50% 0 / 56px 56px,
    linear-gradient(90deg, var(--hm-grid) 1px, transparent 1px) 50% 0 / 56px 56px;
  mask-image: linear-gradient(transparent, #000 180px, #000 62%, transparent);
}

.hm-sky::after {
  top: -150px;
  left: calc(50% + min(22vw, 300px));
  width: 520px;
  height: 520px;
  border-radius: 50%;
  background: var(--hm-plane);
}

.hm-hero {
  position: relative;
  padding: clamp(52px, 10svh, 112px) 0 clamp(24px, 4vw, 48px);
  text-align: center;
}

.hm-name {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.22em;
  margin: 0;
  font-size: clamp(44px, min(7.2vw, 12svh), 88px);
  line-height: 1.05;
  font-weight: 700;
  letter-spacing: -0.045em;
  color: var(--hm-fg);
}

.hm-name svg {
  flex: none;
  width: 0.84em;
  height: 0.84em;
}

.hm-name .ink {
  fill: currentColor;
}

.hm-name .green {
  fill: var(--hm-green);
}

.hm-banner {
  max-width: 34em;
  margin: clamp(18px, 2.2vw, 26px) auto 0;
  font-size: clamp(17px, 1.8vw, 23px);
  line-height: 1.48;
  font-weight: 450;
  letter-spacing: -0.015em;
  text-wrap: balance;
  color: var(--hm-fg-2);
}

.hm-get {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin: clamp(28px, 3.6vw, 44px) 0 0;
}

.hm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  height: 46px;
  padding: 0 20px;
  border-radius: var(--hm-radius);
  font-size: 15px;
  line-height: 1;
  font-weight: 700;
  letter-spacing: -0.01em;
  background: var(--hm-bg);
  box-shadow: inset 0 0 0 2px var(--hm-fg);
  transition:
    transform 0.35s var(--hm-ease),
    box-shadow 0.35s var(--hm-ease),
    background-color 0.25s;
}

.hm-btn svg,
.hm-out svg,
.hm-cmd svg,
.hm-pillar-go svg,
.hm-door-go {
  flex: none;
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.hm .hm-btn.go {
  color: var(--hm-bg);
  background: var(--hm-fg);
  box-shadow: 0 0 0 0 var(--hm-green);
}

.hm-btn:hover {
  background: color-mix(in srgb, var(--hm-fg) 8%, var(--hm-bg));
}

.hm .hm-btn.go:hover {
  background: var(--hm-fg);
  transform: translate(-3px, -3px);
  box-shadow: 6px 6px 0 0 var(--hm-green);
}

.hm .hm-btn:active {
  transform: none;
}

.hm .hm-btn.go:active {
  box-shadow: 0 0 0 0 var(--hm-green);
}

.hm-cmd {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  height: 46px;
  padding: 0 6px 0 16px;
  border-radius: var(--hm-radius);
  font-family: var(--hm-mono);
  font-size: 13.5px;
  color: var(--hm-fg);
  background: var(--hm-sheet);
  box-shadow: inset 0 0 0 1px var(--hm-fg);
}

.hm-cmd code {
  min-width: 0;
  overflow: hidden;
  padding: 0;
  font: inherit;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: inherit;
  background: none;
}

.hm-cmd code::before {
  content: '$ ';
  color: var(--hm-fg-3);
}

.hm-cmd button {
  flex: none;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  margin-left: auto;
  border-radius: var(--hm-radius);
  color: var(--hm-fg-3);
  transition:
    color 0.2s,
    background-color 0.2s;
}

.hm-cmd button:hover {
  color: var(--hm-fg);
  background: color-mix(in srgb, var(--hm-fg) 8%, transparent);
}

.hm-cmd button.done {
  color: var(--hm-green-text);
}

.hm-cmd button span,
.hm-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (prefers-reduced-motion: no-preference) {
  .hm-name,
  .hm-banner,
  .hm-get {
    animation: hm-rise 0.65s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }
  .hm-banner {
    animation-delay: 0.06s;
  }
  .hm-get {
    animation-delay: 0.12s;
  }
}

@keyframes hm-rise {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
}

.hm-infra {
  padding: clamp(32px, 5vw, 64px) 0 clamp(44px, 6vw, 84px);
}

.hm-kicker {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 0 18px;
  font-family: var(--hm-mono);
  font-size: 13px;
  line-height: 1;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.hm-kicker::before {
  content: '';
  flex: none;
  width: 28px;
  height: 6px;
  background: var(--hm-green);
}

.hm-infra h2 {
  max-width: 22em;
  margin: 0;
  padding: 0;
  border: 0;
  font-size: clamp(28px, 3.6vw, 46px);
  line-height: 1.15;
  font-weight: 800;
  letter-spacing: -0.03em;
  text-wrap: balance;
  color: var(--hm-fg);
}

.hm-lead {
  max-width: 48em;
  margin: 18px 0 0;
  font-size: clamp(15.5px, 1.4vw, 18.5px);
  line-height: 1.65;
  font-weight: 450;
  color: var(--hm-fg-2);
}

.hm .hm-pillars {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-top: clamp(32px, 4vw, 52px);
  border-top: 2px solid var(--hm-fg);
}

.hm-pillars li + li {
  border-left: 1px solid var(--hm-rule);
}

.hm-pillars a {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 22px 22px 20px;
  transition: background-color 0.2s;
}

.hm-pillars li:first-child a {
  padding-left: 0;
}

.hm-pillars a:hover {
  background: var(--hm-sheet);
}

.hm-pillars li:first-child a:hover {
  margin-left: -22px;
  padding-left: 22px;
}

.hm-pillar-label {
  font-family: var(--hm-mono);
  font-size: 12px;
  line-height: 1;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--hm-fg-2);
}

.hm-pillars h3 {
  margin: 14px 0 0;
  font-size: 19px;
  line-height: 1.25;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--hm-fg);
}

.hm-pillars p {
  margin: 10px 0 18px;
  font-size: 14.5px;
  line-height: 1.6;
  color: var(--hm-fg-2);
}

.hm-pillar-go {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: auto;
  font-family: var(--hm-mono);
  font-size: 12.5px;
  font-weight: 700;
  color: var(--hm-cyan-text);
}

.hm-pillar-go svg {
  transition: transform 0.35s var(--hm-ease);
}

.hm-pillars a:hover .hm-pillar-go svg {
  transform: translateX(3px);
}

.hm-end {
  padding: 0 0 clamp(56px, 7vw, 96px);
}

.hm .hm-doors {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.hm-doors a {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  column-gap: 12px;
  height: 100%;
  padding: 18px 20px;
  border-radius: var(--hm-radius);
  background: var(--hm-sheet);
  box-shadow: inset 0 0 0 1px var(--hm-rule);
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  letter-spacing: -0.015em;
  transition:
    transform 0.35s var(--hm-ease),
    box-shadow 0.35s var(--hm-ease);
}

.hm-door-icon {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: var(--hm-fg-2);
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: stroke 0.25s;
}

.hm-door-go {
  color: var(--hm-fg-3);
  transition:
    transform 0.25s,
    color 0.25s;
}

.hm-doors a:hover {
  transform: translate(-3px, -3px);
  box-shadow:
    inset 0 0 0 1px var(--hm-fg),
    6px 6px 0 0 var(--hm-fg);
}

.hm-doors a:hover .hm-door-icon {
  stroke: var(--hm-cyan-text);
}

.hm-doors a:hover .hm-door-go {
  color: var(--hm-fg);
  transform: translateX(3px);
}

.hm .hm-out {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 24px;
  margin-top: clamp(32px, 4vw, 48px);
  font-family: var(--hm-mono);
  font-size: 13.5px;
  font-weight: 700;
  color: var(--hm-fg-2);
}

.hm-out a {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 2px;
  transition: color 0.2s;
}

.hm-out a:hover {
  color: var(--hm-fg);
}

@media (max-width: 960px) {
  .hm .hm-doors {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .hm .hm-pillars {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .hm-pillars li:nth-child(odd) {
    border-left: 0;
  }
  .hm-pillars li:nth-child(odd) a,
  .hm-pillars li:nth-child(odd) a:hover {
    margin-left: 0;
    padding-left: 0;
  }
  .hm-pillars li:nth-child(n + 3) {
    border-top: 1px solid var(--hm-rule);
  }
}

@media (max-width: 640px) {
  .hm-wrap {
    width: calc(100% - 32px);
  }
  .hm-sky {
    height: 600px;
  }
  .hm-sky::before {
    background-size: 40px 40px;
  }
  .hm-sky::after {
    top: -120px;
    left: 58%;
    width: 340px;
    height: 340px;
  }
  .hm .hm-pillars,
  .hm .hm-doors {
    grid-template-columns: minmax(0, 1fr);
  }
  .hm-pillars li + li {
    border-left: 0;
    border-top: 1px solid var(--hm-rule);
  }
  .hm-pillars a,
  .hm-pillars li:first-child a,
  .hm-pillars li:first-child a:hover {
    margin-left: 0;
    padding: 18px 0;
  }
}
</style>
