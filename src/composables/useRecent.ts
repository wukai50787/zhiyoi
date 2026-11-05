import { ref, watch } from 'vue'

const KEY = 'toolbox:recent'

export interface RecentRecord {
  id: string
  at: number
}

const records = ref<RecentRecord[]>(JSON.parse(localStorage.getItem(KEY) || '[]'))

watch(records, v => localStorage.setItem(KEY, JSON.stringify(v)), { deep: true })

export function useRecent() {
  const add = (id: string) => {
    const i = records.value.findIndex(r => r.id === id)
    if (i >= 0) records.value.splice(i, 1)
    records.value.unshift({ id, at: Date.now() })
    if (records.value.length > 6) records.value.length = 6
  }
  return { records, add }
}
