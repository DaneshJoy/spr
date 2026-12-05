<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useData } from 'vitepress'

const { localeIndex, isDark } = useData()
const label = computed(() => (localeIndex.value === 'en' ? 'Toggle theme' : 'تغییر پوسته'))

function toggle() {
  const root = document.documentElement
  const next = root.classList.contains('dark') ? 'light' : 'dark'
  root.classList.toggle('dark', next === 'dark')
  root.dataset.theme = next
  isDark.value = next === 'dark'
  try {
    localStorage.setItem('theme', next)
  } catch {
    /* private mode */
  }
}

onMounted(() => {
  isDark.value = document.documentElement.classList.contains('dark')
})
</script>

<template>
  <button class="theme-toggle" type="button" :aria-label="label" @click="toggle">
    <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
    <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
  </button>
</template>
