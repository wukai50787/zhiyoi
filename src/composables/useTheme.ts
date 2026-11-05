import { ref, watchEffect } from 'vue'

type Theme = 'light' | 'dark'

const theme = ref<Theme>(localStorage.getItem('toolbox:theme') === 'dark' ? 'dark' : 'light')

// 模块级 watchEffect 只执行一次，负责同步 <html class="dark">
watchEffect(() => {
  document.documentElement.classList.toggle('dark', theme.value === 'dark')
  localStorage.setItem('toolbox:theme', theme.value)
})

export function useTheme() {
  const toggle = () => { theme.value = theme.value === 'dark' ? 'light' : 'dark' }
  return { theme, toggle }
}
