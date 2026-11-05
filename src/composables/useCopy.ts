import { ElMessage } from 'element-plus'

export function useCopy() {
  const copy = async (text: string, tip = '已复制到剪贴板') => {
    if (!text) {
      ElMessage.warning('没有可复制的内容')
      return
    }
    try {
      await navigator.clipboard.writeText(text)
      ElMessage.success(tip)
    } catch {
      ElMessage.error('复制失败，请手动选择复制')
    }
  }
  return { copy }
}
