<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { CopyDocument, Right, Back, Delete, Document } from '@element-plus/icons-vue'
import { csvToJson, jsonToCsv } from '@/utils/csv'
import { useCopy } from '@/composables/useCopy'

const input = ref('')
const output = ref('')
const { copy } = useCopy()

// 自动模式：[ 开头按 JSON→CSV，否则按 CSV→JSON
watch(input, v => {
  const t = v.trim()
  if (!t) {
    output.value = ''
    return
  }
  const r = t.startsWith('[') ? jsonToCsv(t) : csvToJson(t)
  if (r !== null) output.value = r
})

function fillExample() {
  input.value = '姓名,年龄,城市\n张三,28,北京\n李四,35,上海'
}

function toJson() {
  const r = csvToJson(input.value)
  if (r === null) ElMessage.error('CSV 解析失败')
  else output.value = r
}
function toCsv() {
  const r = jsonToCsv(input.value)
  if (r === null) ElMessage.error('JSON 解析失败（需要对象数组）')
  else output.value = r
}
</script>

<template>
  <div>
    <div class="actions">
      <el-button type="primary" :icon="Right" @click="toJson">CSV → JSON</el-button>
      <el-button type="primary" plain :icon="Back" @click="toCsv">JSON → CSV</el-button>
      <el-button :icon="Delete" @click="input = ''; output = ''">清空</el-button>
      <el-button text type="primary" :icon="Document" @click="fillExample">示例</el-button>
    </div>
    <div class="tool-grid">
      <div class="panel">
        <h3>输入</h3>
        <el-input v-model="input" type="textarea" :rows="12" placeholder="输入 CSV 文本或 JSON 对象数组" />
      </div>
      <div class="panel">
        <h3 class="result-head">
          结果
          <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(output)">复制</el-button>
        </h3>
        <el-input v-model="output" type="textarea" :rows="12" readonly placeholder="结果会显示在这里" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.actions { display: flex; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
.tool-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.result-head { display: flex; align-items: center; justify-content: space-between; }
@media (max-width: 900px) {
  .tool-grid { grid-template-columns: 1fr; }
}
</style>
