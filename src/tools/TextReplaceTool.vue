<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { CopyDocument } from '@element-plus/icons-vue'
import { useCopy } from '@/composables/useCopy'

const find = ref('')
const replacement = ref('')
const useRegex = ref(false)
const ignoreCase = ref(false)
const input = ref('')
const { copy } = useCopy()

function fillExample() {
  input.value = '联系电话 138-0000-1111，备用 139-2222-3333'
  find.value = '\\d{3}-\\d{4}-\\d{4}'
  replacement.value = '[手机号]'
  useRegex.value = true
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const result = computed(() => {
  if (!find.value || !input.value) return { text: input.value, count: 0 }
  try {
    const pattern = useRegex.value ? find.value : escapeRegExp(find.value)
    const flags = 'g' + (ignoreCase.value ? 'i' : '')
    const re = new RegExp(pattern, flags)
    const matches = input.value.match(re)
    return { text: input.value.replace(re, replacement.value), count: matches ? matches.length : 0 }
  } catch (e) {
    return { text: input.value, count: -1, error: (e as Error).message }
  }
})

function doCopy() {
  if (result.value.count === -1) {
    ElMessage.error('正则表达式不合法')
    return
  }
  copy(result.value.text, '已复制替换结果')
}
</script>

<template>
  <div>
    <div class="panel">
      <div class="form-row">
        <el-input v-model="find" placeholder="查找内容" style="max-width: 260px" />
        <span class="arrow">→</span>
        <el-input v-model="replacement" placeholder="替换为" style="max-width: 260px" />
        <el-checkbox v-model="useRegex">正则</el-checkbox>
        <el-checkbox v-model="ignoreCase">忽略大小写</el-checkbox>
        <el-button text type="primary" @click="fillExample">示例</el-button>
      </div>
      <el-input v-model="input" type="textarea" :rows="7" placeholder="输入原文本" style="margin-top: 12px" />
    </div>

    <div class="panel" style="margin-top: 16px">
      <h3 class="result-head">
        结果
        <span class="meta">
          <el-tag v-if="result.count > 0" size="small" type="success">替换 {{ result.count }} 处</el-tag>
          <el-tag v-if="result.count === -1" size="small" type="danger">正则错误</el-tag>
          <el-button size="small" text type="primary" :icon="CopyDocument" @click="doCopy">复制</el-button>
        </span>
      </h3>
      <el-input :model-value="result.text" type="textarea" :rows="7" readonly placeholder="替换结果会显示在这里" />
    </div>
  </div>
</template>

<style scoped>
.form-row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.arrow { color: var(--muted); }
.result-head { display: flex; align-items: center; justify-content: space-between; }
.meta { display: inline-flex; align-items: center; gap: 10px; }
</style>
