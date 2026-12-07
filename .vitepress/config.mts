import { defineConfig } from 'vitepress'
import { katex } from '@mdit/plugin-katex'
import postcssRtlcss from 'postcss-rtlcss'
import { readFileSync } from 'node:fs'
import { compileLessonHtml } from '../scripts/compile-lesson-html.mjs'
import course from '../course.json'

const base = `/courses/${course.id}/`

const faNum = (n: number) =>
  String(n).replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)])

const sidebar = [
  {
    text: 'جلسه‌ها',
    items: course.lessons.map((lesson, index) => ({
      text: `${faNum(index + 1)}. ${lesson.title.fa}`,
      link: '/' + lesson.file.replace(/\.md$/, '.html')
    }))
  }
]

export default defineConfig({
  lang: 'fa-IR',
  dir: 'rtl',
  title: course.title.fa,
  description: course.summary.fa,
  base,
  srcDir: 'docs',
  cleanUrls: false,
  appearance: false,
  // Apply the stored theme and sidebar state before first paint.
  head: [
    ['script', {}, "try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';var r=document.documentElement;r.dataset.theme=t;if(t==='dark')r.classList.add('dark')}catch(e){}"],
    ['script', {}, "try{if(localStorage.getItem('vp-sidebar-collapsed')==='1')document.documentElement.classList.add('sidebar-collapsed')}catch(e){}"],
    // The course root is the static card landing (outside VitePress), so the nav
    // title must do a full navigation instead of routing to the VitePress index.
    ['script', {}, "document.addEventListener('click',function(e){if(e.button!==0||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;var a=e.target instanceof Element&&e.target.closest('.VPNavBarTitle a');if(!a||new URL(a.href,location.href).origin!==location.origin)return;e.preventDefault();location.assign(a.href)},true)"]
  ],
  markdown: {
    lineNumbers: true,
    theme: { light: 'github-light', dark: 'github-dark' },
    codeCopyButtonTitle: 'کپی',
    config(md) {
      md.use(katex, { throwOnError: true })
      // @mdit/plugin-katex catches KaTeX ParseError and emits .katex-error, so
      // throwOnError alone never fails the build; turn bad formulas into errors.
      const failOnKatexError = (name) => {
        const rule = md.renderer.rules[name]
        md.renderer.rules[name] = (tokens, idx, options, env, self) => {
          const result = rule(tokens, idx, options, env, self)
          if (result.includes('katex-error')) {
            throw new Error('KaTeX parse error: ' + tokens[idx].content)
          }
          return result
        }
      }
      failOnKatexError('math_inline')
      failOnKatexError('math_block')
    }
  },
  vite: {
    plugins: [
      {
        // Sanitize and compile lesson HTML fragments at build time so the ?raw
        // string HtmlLesson renders is identical on SSR and client, and parse5
        // stays out of the client bundle. Must run before Vite's own ?raw loader.
        name: 'compile-lesson-html-raw',
        enforce: 'pre',
        load(id) {
          if (id.endsWith('.html?raw') && id.replace(/\\/g, '/').includes('/docs/lessons/html/')) {
            const file = id.slice(0, -'?raw'.length)
            return `export default ${JSON.stringify(compileLessonHtml(readFileSync(file, 'utf8')))}`
          }
        }
      },
      {
        // The original SPR lesson scripts are standalone IIFEs that query the
        // whole document. Wrap each one as mount(root) with a scoped document
        // facade, and return an unmount that drops document-level listeners.
        name: 'lesson-mount-wrapper',
        enforce: 'pre',
        load(id) {
          if (!id.includes('?lesson-mount')) return
          const file = id.slice(0, id.indexOf('?'))
          if (!file.replace(/\\/g, '/').includes('/src/lessons/')) return
          const source = readFileSync(file, 'utf8')
          const label = JSON.stringify(file.replace(/\\/g, '/').split('/').pop())
          return `export function mount(root) {
  const listeners = []
  const document = {
    documentElement: globalThis.document.documentElement,
    createElementNS: (...args) => globalThis.document.createElementNS(...args),
    getElementById: (id) => root.querySelector('#' + id),
    addEventListener: (type, fn, options) => {
      globalThis.document.addEventListener(type, fn, options)
      listeners.push([type, fn, options])
    }
  }
  try {
    ${source}
  } catch (error) {
    console.error('[spr lesson] ' + ${label}, error)
  }
  return () => {
    for (const [type, fn, options] of listeners) {
      globalThis.document.removeEventListener(type, fn, options)
    }
  }
}
`
        }
      },
      {
        // KaTeX CSS is positionally exact (absolute/relative margins); rtlcss mirroring
        // shifts math internals, so keep it byte-identical to upstream via the same
        // ignore directive postcss-rtlcss supports elsewhere. enforce:pre is required:
        // normal-enforce plugins run after Vite's core css plugin.
        name: 'rtlcss-ignore-katex-css',
        enforce: 'pre',
        transform(code, id) {
          if (id.includes('katex.min.css')) {
            return `/*rtl:begin:ignore*/\n${code}\n/*rtl:end:ignore*/\n`
          }
        }
      }
    ],
    css: {
      postcss: {
        plugins: [
          postcssRtlcss({
            ltrPrefix: ':where([dir="ltr"])',
            rtlPrefix: ':where([dir="rtl"])'
          })
        ]
      }
    }
  },
  themeConfig: {
    sidebar,
    outline: false,
    docFooter: { prev: 'قبلی', next: 'بعدی' },
    darkModeSwitchLabel: 'تم',
    sidebarMenuLabel: 'فهرست',
    returnToTopLabel: 'بازگشت به بالا'
  }
})
