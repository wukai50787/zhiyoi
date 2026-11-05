<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import YAML from 'yaml'
import { CopyDocument, Right, Back, Delete, Document } from '@element-plus/icons-vue'
import { useCopy } from '@/composables/useCopy'

const input = ref('')
const output = ref('')
const { copy } = useCopy()

// 自动模式：{ 或 [ 开头按 JSON→YAML，否则按 YAML→JSON
watch(input, v => {
  const t = v.trim()
  if (!t) {
    output.value = ''
    return
  }
  try {
    if (t.startsWith('{') || t.startsWith('[')) {
      output.value = YAML.stringify(JSON.parse(t))
    } else {
      output.value = JSON.stringify(YAML.parse(t), null, 2)
    }
  } catch {
    // 输入不完整时静默
  }
})

function fillExample() {
  input.value = 'server:\n  host: example.com\n  port: 8080\n  tags:\n    - web\n    - api'
}

function toJson() {
  try {
    output.value = JSON.stringify(YAML.parse(input.value), null, 2)
  } catch (e) {
    ElMessage.error('YAML 解析失败：' + (e as Error).message)
  }
}
function toYaml() {
  try {
    output.value = YAML.stringify(JSON.parse(input.value))
  } catch (e) {
    ElMessage.error('JSON 解析失败：' + (e as Error).message)
  }
}
</script>

<template>
  <div>
    <div class="actions">
      <el-button type="primary" :icon="Right" @click="toJson">YAML → JSON</el-button>
            <el-button type="primary" plain :icon="Back" @click="toYaml">JSON → YAML</el-button>
      <el-button :icon="Delete" @click="input = ''; output = ''">清空</el-button>
      <el-button text type="primary" :icon="Document" @click="fillExample">示例</el-button>
    </div>
    <div class="tool-grid">
      <div class="panel">
        <h3>输入</h3>
        <el-input v-model="input" type="textarea" :rows="12" placeholder="输入 YAML 或 JSON" />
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
