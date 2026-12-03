// Sanitize a lesson fragment, then render its MathJax-style \(...\) / \[...\]
// delimiters to KaTeX HTML at build time so SSR and client output are identical.
import { parseFragment, serialize, defaultTreeAdapter } from 'parse5'
import katex from 'katex'
import { sanitizeHtml } from './sanitize-html.mjs'

const MATH = /\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g

function escapeText(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function renderText(value) {
  let out = ''
  let last = 0
  for (const match of value.matchAll(MATH)) {
    out += escapeText(value.slice(last, match.index))
    const display = match[2] !== undefined
    const tex = (match[1] ?? match[2]).trim()
    out += katex.renderToString(tex, { displayMode: display, throwOnError: true, strict: 'ignore' })
    last = match.index + match[0].length
  }
  return out + escapeText(value.slice(last))
}

function compileMath(node) {
  const children = node.childNodes
  if (!children) return
  for (let i = 0; i < children.length; i += 1) {
    const child = children[i]
    if (defaultTreeAdapter.isTextNode(child)) {
      if (!child.value.includes('\\(') && !child.value.includes('\\[')) continue
      const replacement = parseFragment(renderText(child.value))
      children.splice(i, 1, ...replacement.childNodes)
      i += replacement.childNodes.length - 1
    } else {
      compileMath(child)
    }
  }
}

export function compileLessonHtml(html) {
  const clean = sanitizeHtml(html)
  const fragment = parseFragment(clean)
  compileMath(fragment)
  return serialize(fragment)
}
