<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { CopyDocument, MagicStick, Delete, Document } from '@element-plus/icons-vue'
import { escapeJSON, unescapeJSON } from '@/utils/dev'
import { useCopy } from '@/composables/useCopy'

const input = ref('')
const output = ref('')
const error = ref('')
const { copy } = useCopy()

// 自动格式化：输入是合法 JSON 时实时美化（不打扰错误提示）
watch(input, v => {
  if (!v.trim()) {
    output.value = ''
    error.value = ''
    return
  }
  try {
    output.value = JSON.stringify(JSON.parse(v), null, 2)
    error.value = ''
  } catch {
    // 输入不完整时静默，等用户点按钮再提示
  }
})

function parse(): unknown | undefined {
  try {
    const v = JSON.parse(input.value)
    error.value = ''
    return v
  } catch (e) {
    error.value = (e as Error).message
    return undefined
  }
}

function format() {
  const v = parse()
  if (v !== undefined) output.value = JSON.stringify(v, null, 2)
}
function minify() {
  const v = parse()
  if (v !== undefined) output.value = JSON.stringify(v)
}
function escapeJson() {
  if (!input.value) return
  output.value = escapeJSON(input.value)
}
function unescapeJson() {
  if (!input.value) return
  output.value = unescapeJSON(input.value)
}
function check() {
  if (parse() !== undefined) ElMessage.success('JSON 格式正确')
}
function sample() {
  input.value = JSON.stringify({
    name: '工具箱',
    stack: ['vue3', 'typescript', 'element-plus'],
    nested: { darkMode: true, tools: [1, 2, 3] },
  })
}
</script>

<template>
  <div>
    <div class="actions">
      <el-button type="primary" :icon="MagicStick" @click="format">格式化</el-button>
      <el-button type="primary" plain @click="minify">压缩</el-button>
      <el-button @click="check">校验</el-button>
      <el-button @click="escapeJson">转义</el-button>
      <el-button @click="unescapeJson">反转义</el-button>
      <el-button :icon="Document" @click="sample">示例</el-button>
      <el-button :icon="Delete" @click="input = ''; output = ''; error = ''">清空</el-button>
    </div>
    <el-alert
      v-if="error"
      :title="'解析失败：' + error"
      type="error"
      :closable="false"
      style="margin-bottom: 16px"
    />
    <div class="tool-grid">
      <div class="panel">
        <h3>输入</h3>
        <el-input v-model="input" type="textarea" :rows="12" placeholder="粘贴 JSON 字符串" />
      </div>
      <div class="panel">
        <h3 class="result-head">
          结果
          <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(output)">
            复制
          </el-button>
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
