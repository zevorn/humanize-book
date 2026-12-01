<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { computed } from 'vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const copy = computed(() =>
  isEn.value
    ? {
        tagline:
          'An engineering chronicle from single loops to unified Agent Flow runtimes, Flow Science, and large-scale collaboration infrastructure.',
        read: 'Start Reading',
        readHref: '/en/chapters/00-preface',
        stories: 'Community Stories (26)',
        storiesHref: '/en/stories/',
        star: 'Star on GitHub',
        website: 'Humanize Website',
      }
    : {
        tagline:
          '从单一循环到统一 Agent Flow 运行时、Flow 科学与大规模协作基础设施的一线工程实录。',
        read: '开始阅读',
        readHref: '/chapters/00-preface',
        stories: '社区故事（26 篇）',
        storiesHref: '/stories/',
        star: '点亮 Star',
        website: 'Humanize 官网',
      },
)

const ARROW = 'M2.5 8h10M8.5 4l4 4-4 4'
const STAR = 'M8 1.6l1.95 3.95 4.35.63-3.15 3.07.74 4.34L8 11.54l-3.89 2.05.74-4.34L1.7 6.18l4.35-.63L8 1.6Z'
const OUT = 'M4.5 11.5l7-7M6 4.5h5.5V10'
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
        <p class="hm-banner">{{ copy.tagline }}</p>

        <div class="hm-get">
          <a class="hm-btn go" :href="withBase(copy.readHref)">
            {{ copy.read }}
            <svg viewBox="0 0 16 16" aria-hidden="true"><path :d="ARROW" /></svg>
          </a>
          <a class="hm-btn" :href="withBase(copy.storiesHref)">
            {{ copy.stories }}
            <svg viewBox="0 0 16 16" aria-hidden="true"><path :d="ARROW" /></svg>
          </a>
          <a
            class="hm-btn"
            href="https://github.com/zevorn/humanize-book"
            target="_blank"
            rel="noreferrer"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true"><path :d="STAR" /></svg>
            {{ copy.star }}
          </a>
        </div>

        <ul class="hm-out">
          <li>
            <a href="https://humanfia.ai/humanize/" target="_blank" rel="noreferrer">
              {{ copy.website }}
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
              GitHub
              <svg viewBox="0 0 16 16" aria-hidden="true"><path :d="OUT" /></svg>
            </a>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style>
.hm {
  --hm-bg: var(--vp-c-bg);
  --hm-fg: var(--vp-c-text-1);
  --hm-fg-2: var(--vp-c-text-2);
  --hm-fg-3: var(--vp-c-text-3);
  --hm-ring: var(--hm-fg);
  --hm-cyan: var(--hmz-accent);
  --hm-green: var(--hmz-green);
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
  width: min(100% - 48px, 1040px);
  margin: 0 auto;
}

.hm-sky {
  position: absolute;
  inset: 0;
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
  mask-image: linear-gradient(transparent, #000 140px, #000 72%, transparent);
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
  display: grid;
  place-items: center;
  min-height: calc(100svh - var(--vp-nav-height) - 113px);
  padding: clamp(56px, 9svh, 112px) 0;
  text-align: center;
}

.hm-name {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.22em;
  margin: 0;
  font-size: clamp(44px, min(7.4vw, 12svh), 92px);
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
  margin: clamp(18px, 2.4vw, 28px) auto 0;
  font-size: clamp(17px, 1.8vw, 23px);
  line-height: 1.5;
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
  gap: 14px;
  margin: clamp(32px, 4.2vw, 48px) 0 0;
}

.hm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  height: 48px;
  padding: 0 22px;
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
.hm-out svg {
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

.hm .hm-out {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 24px;
  margin-top: clamp(36px, 5vw, 56px);
  font-family: var(--hm-mono);
  font-size: 13px;
  font-weight: 600;
  color: var(--hm-fg-3);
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

@media (prefers-reduced-motion: no-preference) {
  .hm-name,
  .hm-banner,
  .hm-get,
  .hm-out {
    animation: hm-rise 0.65s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }
  .hm-banner {
    animation-delay: 0.06s;
  }
  .hm-get {
    animation-delay: 0.12s;
  }
  .hm-out {
    animation-delay: 0.18s;
  }
}

@keyframes hm-rise {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
}

@media (max-width: 640px) {
  .hm-wrap {
    width: calc(100% - 32px);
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
  .hm-btn {
    width: 100%;
  }
}
</style>
