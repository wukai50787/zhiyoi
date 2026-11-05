import { ref, watch } from 'vue'

const KEY = 'toolbox:favorites'
const favorites = ref<string[]>(JSON.parse(localStorage.getItem(KEY) || '[]'))

watch(favorites, v => localStorage.setItem(KEY, JSON.stringify(v)), { deep: true })

export function useFavorites() {
  const toggle = (id: string) => {
    const i = favorites.value.indexOf(id)
    if (i >= 0) favorites.value.splice(i, 1)
    else favorites.value.push(id)
  }
  const has = (id: string) => favorites.value.includes(id)
  return { favorites, toggle, has }
}
