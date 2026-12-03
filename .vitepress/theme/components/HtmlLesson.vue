<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { mountLessonRuntime } from '../lesson-runtime'

const props = defineProps({
  id: { type: String, required: true }
})

const fragments = import.meta.glob('../../../docs/lessons/html/*.html', {
  query: '?raw',
  import: 'default',
  eager: true
})
// The ?raw strings are already sanitized and KaTeX-compiled at build time in
// .vitepress/config.mts. Lesson scripts are standalone IIFEs; the build wraps
// each as mount(root) with a lesson-scoped document facade.
const scripts = import.meta.glob('../../../src/lessons/*.js', {
  query: '?lesson-mount'
})

const { isDark } = useData()
const el = ref(null)
const html = computed(() => fragments[`../../../docs/lessons/html/${props.id}.html`] ?? '')

let active = true
let stopWatch
let cleanupRuntime
let cleanupLesson

onMounted(async () => {
  const root = el.value
  if (!root) return
  cleanupRuntime = mountLessonRuntime(root)

  stopWatch = watch(isDark, async () => {
    await nextTick()
    if (root.isConnected) document.dispatchEvent(new Event('themechange'))
  })

  const load = scripts[`../../../src/lessons/${props.id}.js`]
  if (!load) return
  const module = await load()
  if (!active || !root.isConnected) return
  cleanupLesson = module.mount(root)
})

onUnmounted(() => {
  active = false
  stopWatch?.()
  cleanupLesson?.()
  cleanupRuntime?.()
})
</script>

<template>
  <div v-if="html" ref="el" class="html-lesson" :data-lesson-id="id" v-html="html"></div>
  <p v-else class="html-lesson-missing" role="alert">
    منبع این جلسهٔ HTML پیدا نشد: {{ id }}
  </p>
</template>
