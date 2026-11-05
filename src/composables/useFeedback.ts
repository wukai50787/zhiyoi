import { ref } from 'vue'

// 反馈弹窗全局开关（侧边栏与页脚共用）
export const feedbackVisible = ref(false)

export function openFeedback() {
  feedbackVisible.value = true
}
