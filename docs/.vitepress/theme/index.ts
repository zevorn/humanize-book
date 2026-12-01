import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { h } from 'vue'
import HomeBook from './components/HomeBook.vue'
import './custom.css'

const NavMark = () =>
  h(
    'svg',
    {
      class: 'hf-nav-mark',
      viewBox: '0 0 100 100',
      'aria-hidden': 'true',
    },
    [
      h('polygon', { class: 'ink', points: '12,16 32,16 62,50 32,84 12,84 42,50' }),
      h('polygon', { class: 'green', points: '60,84 94,84 94,64 60,74' }),
    ],
  )

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'nav-bar-title-before': () => h(NavMark),
    })
  },
  enhanceApp({ app }) {
    app.component('HomeBook', HomeBook)
  },
} satisfies Theme
