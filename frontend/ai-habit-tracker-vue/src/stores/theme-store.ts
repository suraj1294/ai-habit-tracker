import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useThemeStore = defineStore('theme', () => {
  const getInitial = () => {
    const saved = localStorage.getItem('theme')
    if (saved === 'light' || saved === 'dark') return saved
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark'
    return 'light'
  }

  const theme = ref(getInitial())

  function setTheme(newTheme: 'light' | 'dark') {
    theme.value = newTheme
    const root = document.documentElement
    root.classList.toggle('dark', newTheme === 'dark')
    localStorage.setItem('theme', newTheme)
  }

  // Apply theme on initialization
  setTheme(theme.value as 'light' | 'dark')

  function toggle() {
    const newTheme = theme.value === 'dark' ? 'light' : 'dark'
    setTheme(newTheme)
  }

  return { theme, setTheme, toggle }
})
