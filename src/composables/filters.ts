import { ref } from 'vue'

// 首页搜索词与分类过滤（跨组件共享）
export const query = ref('')
export const activeCategory = ref<string | null>(null)
