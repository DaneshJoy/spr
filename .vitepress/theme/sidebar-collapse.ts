import { ref } from 'vue'

const STORAGE_KEY = 'vp-sidebar-collapsed'

const collapsed = ref(false)
let started = false

function apply(value: boolean) {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('sidebar-collapsed', value)
}

export function useSidebarCollapse() {
  if (!started && typeof window !== 'undefined') {
    started = true
    try {
      collapsed.value = localStorage.getItem(STORAGE_KEY) === '1'
    } catch {
      /* storage unavailable */
    }
    apply(collapsed.value)
  }

  function toggle() {
    collapsed.value = !collapsed.value
    apply(collapsed.value)
    try {
      localStorage.setItem(STORAGE_KEY, collapsed.value ? '1' : '0')
    } catch {
      /* storage unavailable */
    }
  }

  return { collapsed, toggle }
}
