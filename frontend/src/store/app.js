import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useAppStore = defineStore('app', () => {
  const darkMode = ref(false)
  const loading = ref(false)

  function initDarkMode() {
    const saved = localStorage.getItem('blog-dark-mode')
    if (saved !== null) {
      darkMode.value = saved === 'true'
    } else {
      darkMode.value = window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    applyDarkMode()
  }

  function toggleDarkMode() {
    darkMode.value = !darkMode.value
    localStorage.setItem('blog-dark-mode', darkMode.value)
    applyDarkMode()
  }

  function applyDarkMode() {
    if (darkMode.value) {
      document.body.classList.add('dark')
      document.documentElement.classList.add('dark')
    } else {
      document.body.classList.remove('dark')
      document.documentElement.classList.remove('dark')
    }
  }

  return { darkMode, loading, initDarkMode, toggleDarkMode }
}, {
  persist: {
    key: 'blog-app',
    storage: localStorage,
    paths: ['darkMode']
  }
})
