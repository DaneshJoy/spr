<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { useSidebarCollapse } from '../sidebar-collapse'

defineProps<{ mode: 'inside' | 'edge' }>()

const { frontmatter, theme } = useData()
const { collapsed, toggle } = useSidebarCollapse()

const label = computed(() => (collapsed.value ? 'نمایش فهرست جلسه‌ها' : 'پنهان کردن فهرست جلسه‌ها'))
const insideText = computed(() => (collapsed.value ? 'نمایش فهرست' : 'پنهان کردن فهرست'))

const hasSidebar = computed(() => (
  frontmatter.value.sidebar !== false
  && frontmatter.value.layout !== 'home'
  && Array.isArray(theme.value.sidebar)
  && theme.value.sidebar.length > 0
))
</script>

<template>
  <button
    v-if="hasSidebar"
    type="button"
    :class="mode === 'inside' ? 'sidebar-toggle-in' : 'sidebar-toggle-edge'"
    :aria-expanded="!collapsed"
    :aria-label="label"
    :title="label"
    @click="toggle"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
    <span v-if="mode === 'inside'">{{ insideText }}</span>
  </button>
</template>
