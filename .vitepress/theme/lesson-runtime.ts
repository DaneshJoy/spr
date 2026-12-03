// Shared study-mode behaviour for SPR lesson fragments: tab switching and
// answer reveal. Scoped to the lesson root; no global state.
export function mountLessonRuntime(root: HTMLElement): () => void {
  const tabs = () => Array.from(root.querySelectorAll<HTMLButtonElement>('.tab'))
  const panels = () => Array.from(root.querySelectorAll<HTMLElement>('.panel'))

  function activate(tab: HTMLButtonElement) {
    for (const item of tabs()) item.setAttribute('aria-selected', String(item === tab))
    const target = tab.getAttribute('aria-controls')
    for (const panel of panels()) panel.classList.toggle('active', panel.id === target)
    document.dispatchEvent(new Event('tabchange'))
  }

  function onClick(event: Event) {
    const target = event.target as Element
    const tab = target.closest('.tab')
    if (tab && root.contains(tab)) {
      activate(tab as HTMLButtonElement)
      return
    }
    const reveal = target.closest('[data-reveal]')
    if (!reveal || !root.contains(reveal)) return
    const answer = root.querySelector('#' + reveal.getAttribute('data-reveal'))
    if (!answer) return
    const shown = answer.classList.toggle('show')
    reveal.textContent = shown ? 'پنهان کردن پاسخ' : 'نمایش پاسخ'
  }

  function onKeydown(event: KeyboardEvent) {
    const target = event.target as Element
    const tab = target.closest('.tab') as HTMLButtonElement | null
    if (!tab || !root.contains(tab)) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const list = tabs()
    const index = list.indexOf(tab)
    if (index < 0) return
    const next = event.key === 'ArrowLeft'
      ? (index + 1) % list.length
      : (index - 1 + list.length) % list.length
    event.preventDefault()
    list[next].focus()
    activate(list[next])
  }

  root.addEventListener('click', onClick)
  root.addEventListener('keydown', onKeydown)

  return () => {
    root.removeEventListener('click', onClick)
    root.removeEventListener('keydown', onKeydown)
  }
}
