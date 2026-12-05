import { h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme-without-fonts'
import 'katex/dist/katex.min.css'
import './styles/custom.css'
import './styles/lesson.css'
import HtmlLesson from './components/HtmlLesson.vue'
import SidebarToggle from './components/SidebarToggle.vue'
import ThemeToggle from './components/ThemeToggle.vue'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, {
    'sidebar-nav-before': () => h(SidebarToggle, { mode: 'inside' }),
    'layout-bottom': () => h(SidebarToggle, { mode: 'edge' }),
    'nav-bar-content-after': () => h('div', { class: 'nav-toggles' }, [
      h(ThemeToggle)
    ])
  }),
  enhanceApp({ app }) {
    app.component('HtmlLesson', HtmlLesson)
  }
} satisfies Theme
