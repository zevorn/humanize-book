import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

const base = process.env.DOCS_BASE ?? '/humanize-book/'

export default withMermaid(
  defineConfig({
    lang: 'zh-CN',
    title: 'Humanize Book',
    description: '从单一循环到统一 Agent Flow 运行时、Flow 科学与大规模协作基础设施的一线工程实录',
    base,
    cleanUrls: true,
    lastUpdated: true,

    head: [
      ['link', { rel: 'icon', href: `${base}favicon.svg`, type: 'image/svg+xml' }],
      ['meta', { name: 'theme-color', content: '#141a1f' }],
      ['meta', { property: 'og:title', content: 'Humanize Book' }],
      [
        'meta',
        {
          property: 'og:description',
          content: '从单一循环到统一 Agent Flow 运行时、Flow 科学与大规模协作基础设施的一线工程实录',
        },
      ],
    ],

    themeConfig: {
      siteTitle: 'Humanize Book',
      outline: {
        level: [2, 3],
        label: '本页目录',
      },
      docFooter: {
        prev: '上一篇',
        next: '下一篇',
      },
      lastUpdated: {
        text: '最后更新',
      },
      returnToTopLabel: '回到顶部',
      sidebarMenuLabel: '目录导航',
      darkModeSwitchLabel: '外观主题',
      search: {
        provider: 'local',
        options: {
          translations: {
            button: {
              buttonText: '搜索全书',
              buttonAriaLabel: '搜索全书',
            },
            modal: {
              noResultsText: '没有找到匹配内容',
              resetButtonTitle: '清空查询',
              footer: {
                selectText: '选择',
                navigateText: '切换',
                closeText: '关闭',
              },
            },
          },
        },
      },

      nav: [
        { text: '首页', link: '/' },
        { text: '正文', link: '/chapters/00-preface', activeMatch: '^/chapters/' },
        { text: '社区故事', link: '/stories/', activeMatch: '^/stories/' },
        { text: '附录', link: '/appendix/a-resources', activeMatch: '^/appendix/' },
        { text: '更新日志', link: '/changelog' },
        {
          text: '生态',
          items: [
            { text: 'Humanize 2.0 (hmz)', link: 'https://github.com/humanfia/humanize' },
            { text: 'Flowverse 索引', link: 'https://github.com/humanfia/flowverse' },
            { text: 'Humanize 1.0 (PolyArch)', link: 'https://github.com/PolyArch/humanize' },
            { text: 'Humanfia 官网', link: 'https://humanfia.ai' },
          ],
        },
      ],

      sidebar: {
        '/chapters/': [
          {
            text: '正文',
            items: [
              { text: '序言', link: '/chapters/00-preface' },
              { text: 'Humanize 1 与双范式', link: '/chapters/01-humanize-1' },
              { text: '通往 2.0 的减法', link: '/chapters/02-road-to-runtime' },
              { text: 'Humanize 2.0 运行时', link: '/chapters/03-humanize-2-runtime' },
              { text: 'Flow 科学', link: '/chapters/04-flow-science' },
              { text: '把 Human 接回 Loop', link: '/chapters/05-human-in-the-loop' },
              { text: 'Humanize NEXT', link: '/chapters/06-humanize-next' },
              { text: '多模型分化与分工', link: '/chapters/07-model-differentiation' },
              { text: '范式、上下文与形式化', link: '/chapters/08-paradigm-context-and-formal-gates' },
              { text: '算力、基建与多 Agent 拓扑', link: '/chapters/09-economics-infra-and-topologies' },
            ],
          },
          {
            text: '延伸与归档',
            items: [
              { text: '社区故事（26 篇）', link: '/stories/' },
              { text: '论文与仓库索引', link: '/appendix/a-resources' },
              { text: '史料核查与勘误', link: '/appendix/b-errata-and-archive' },
              { text: '更新日志', link: '/changelog' },
            ],
          },
        ],

        '/appendix/': [
          {
            text: '附录与归档',
            items: [
              { text: '论文与仓库索引', link: '/appendix/a-resources' },
              { text: '史料核查与勘误', link: '/appendix/b-errata-and-archive' },
              { text: '更新日志', link: '/changelog' },
            ],
          },
          {
            text: '返回主线',
            items: [
              { text: '正文（序言）', link: '/chapters/00-preface' },
              { text: '社区故事', link: '/stories/' },
            ],
          },
        ],

        '/stories/': [
          {
            text: '社区故事（26 篇）',
            items: [{ text: '故事总览｜Humanize 社群纪事', link: '/stories/' }],
          },
          {
            text: '第一辑｜凌晨终端与减法哲学（3 至 4 月）',
            items: [
              { text: '01｜凌晨编译 tmux 3.6a 与 Pre-move', link: '/stories/01-premove-and-tmux' },
              { text: '02｜“干活的小兵不需要沟通”', link: '/stories/02-no-talking-soldiers' },
              { text: '03｜星巴克刷看板与规整 PPT', link: '/stories/03-starbucks-and-ppt' },
              { text: '04｜砍掉 60 个 Agent 之后', link: '/stories/04-cutting-sixty-agents' },
              { text: '05｜哄 Codex 放行的 80% 时间', link: '/stories/05-long-tail-and-pid' },
            ],
          },
          {
            text: '第二辑｜造语言、撞模型墙与做题家（4 至 5 月）',
            items: [
              { text: '06｜七天造出编译器与 DSL 反问', link: '/stories/06-compiler-and-dsl-debate' },
              { text: '07｜/goal 之夜与 Worktree 越狱', link: '/stories/07-goal-night-and-worktree' },
              { text: '08｜“明天 AI 都消失，你还能修 Bug 吗？”', link: '/stories/08-when-ai-vanishes' },
              { text: '09｜omp 与“最怕大家都太快了”', link: '/stories/09-omp-and-too-fast' },
            ],
          },
          {
            text: '第三辑｜手机监工、错题本与 80 小时（6 月）',
            items: [
              { text: '10｜手机同时管十条 Monitor Loop', link: '/stories/10-ten-monitor-loops' },
              { text: '11｜被亲手删掉的错题本', link: '/stories/11-deleted-mistake-notebook' },
              { text: '12｜九个内置 Flow 上线两天全撤回', link: '/stories/12-eighty-hour-gate' },
              { text: '13｜“龙虾”退潮与极简 Pi 翻红', link: '/stories/13-lobster-and-bare-pi' },
            ],
          },
          {
            text: '第四辑｜101 并发失控、裸 Pi 与 2.0 刷榜（7 至 11 月）',
            items: [
              { text: '14｜101 个子 Agent 与“不需要 Harness”', link: '/stories/14-101-subagents-and-compaction' },
              { text: '15｜Arch、PM 与 Audit 开大会', link: '/stories/15-arch-pm-audit-meeting' },
              { text: '16｜星舰、裸 Pi、删一万行与填空题', link: '/stories/16-starship-and-fill-in-blank' },
              { text: '17｜118 到 7 个文件与 864 周期之夜', link: '/stories/17-from-118-to-7-and-864-cycles' },
              { text: '18｜Outworlder、141 并发与 MFCP 交锋', link: '/stories/18-outworlder-and-mfcp' },
            ],
          },
          {
            text: '第五辑｜秋末冬初的众生相（9 至 12 月）',
            items: [
              { text: '19｜Opus 5.5 十天大迁徙与全群复读', link: '/stories/19-opus55-migration-and-rate-cut' },
              { text: '20｜0.5 秒 Lean 抓 Bug 与无编排器实验', link: '/stories/20-git-imitation-and-lean-bug' },
              { text: '21｜Astra 流口水、乱防御与祭祀模型', link: '/stories/21-drooling-astra-and-priest-model' },
              { text: '22｜“肉全都埋在大白饭下面了”', link: '/stories/22-meat-under-white-rice' },
              { text: '23｜50 行铁律对决 4,248 行记忆巨无霸', link: '/stories/23-fifty-lines-vs-4248-monster' },
              { text: '24｜Gemini 4 Neon、冒险者公会与 $120k', link: '/stories/24-neon-adventurer-guild-and-120k' },
              { text: '25｜KDA² 3.4x、四篇论文与 1,737 万行之夜', link: '/stories/25-ligeng-kda2-and-token-maxing' },
              { text: '26｜两小时网课、Manual Coding 与 hmz 发版', link: '/stories/26-zijian-manual-coding-and-hmz-sprint' },
            ],
          },
        ],
      },

      socialLinks: [{ icon: 'github', link: 'https://github.com/zevorn/humanize-book' }],

      footer: {
        message: 'Humanize 社区一线工程实践记录 · 持续更新',
        copyright: 'Humanize Book',
      },
    },

    mermaid: {
      theme: 'base',
      themeVariables: {
        fontFamily: "ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace",
        fontSize: '13px',
        primaryColor: '#ffffff',
        primaryTextColor: '#141a1f',
        primaryBorderColor: '#0b7080',
        secondaryColor: '#e8f0f2',
        secondaryTextColor: '#141a1f',
        secondaryBorderColor: '#141a1f',
        tertiaryColor: '#f4f8f9',
        tertiaryTextColor: '#435058',
        tertiaryBorderColor: '#c7d3d7',
        lineColor: '#0b7080',
        textColor: '#141a1f',
        edgeLabelBackground: '#f4f8f9',
        clusterBkg: '#e8f0f2',
        clusterBorder: '#141a1f',
      },
      flowchart: {
        curve: 'linear',
        nodeSpacing: 42,
        rankSpacing: 48,
        padding: 14,
      },
    },
  }),
)
