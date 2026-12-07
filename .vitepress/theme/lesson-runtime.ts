// Shared study-mode behaviour for SPR lesson fragments: tab switching, bottom
// tab navigation and answer reveal. Scoped to the lesson root; no global state.
export function mountLessonRuntime(root: HTMLElement): () => void {
  const tabs = () => Array.from(root.querySelectorAll<HTMLButtonElement>('.tab'))
  const panels = () => Array.from(root.querySelectorAll<HTMLElement>('.panel'))

  let prevButton: HTMLButtonElement | null = null
  let nextButton: HTMLButtonElement | null = null
  let nav: HTMLElement | null = null

  function syncNav() {
    const list = tabs()
    const index = list.findIndex((tab) => tab.getAttribute('aria-selected') === 'true')
    if (prevButton) prevButton.disabled = index <= 0
    if (nextButton) nextButton.disabled = index < 0 || index >= list.length - 1
  }

  function activate(tab: HTMLButtonElement) {
    for (const item of tabs()) item.setAttribute('aria-selected', String(item === tab))
    const target = tab.getAttribute('aria-controls')
    for (const panel of panels()) panel.classList.toggle('active', panel.id === target)
    syncNav()
    document.dispatchEvent(new Event('tabchange'))
  }

  function step(delta: number) {
    const list = tabs()
    const index = list.findIndex((tab) => tab.getAttribute('aria-selected') === 'true')
    const target = list[index + delta]
    if (!target) return
    activate(target)
    root.querySelector('.tabs')?.scrollIntoView({ block: 'start' })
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

  const lesson = root.querySelector('.l-lesson')
  if (lesson && tabs().length > 1) {
    const button = (label: string, delta: number) => {
      const item = document.createElement('button')
      item.type = 'button'
      item.className = 'btn'
      item.textContent = label
      item.addEventListener('click', () => step(delta))
      return item
    }
    nav = document.createElement('nav')
    nav.className = 'tabnav'
    nav.setAttribute('aria-label', 'پیمایش بخش‌های درس')
    prevButton = button('بخش قبلی', -1)
    nextButton = button('بخش بعدی', 1)
    nav.append(prevButton, nextButton)
    lesson.append(nav)
    syncNav()
  }

  return () => {
    root.removeEventListener('click', onClick)
    root.removeEventListener('keydown', onKeydown)
    nav?.remove()
  }
}
