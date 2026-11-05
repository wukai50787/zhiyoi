<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { CopyDocument, Bottom, Top, Refresh, Delete, Document } from '@element-plus/icons-vue'
import { useCopy } from '@/composables/useCopy'

const input = ref('')
const output = ref('')
const { copy } = useCopy()

function encode() {
  try {
    output.value = btoa(String.fromCharCode(...new TextEncoder().encode(input.value)))
  } catch {
    ElMessage.error('编码失败')
  }
}

function decode() {
  try {
    const bin = atob(input.value.trim())
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0))
    output.value = new TextDecoder().decode(bytes)
  } catch {
    ElMessage.error('解码失败：输入不是合法的 Base64')
  }
}

function fillExample() {
  input.value = '你好，这是一段 Base64 编码示例文本'
}

// 自动模式：内容看着像合法 Base64 就解码，否则编码
watch(input, v => {
  const t = v.trim()
  if (!t) {
    output.value = ''
    return
  }
  const compact = t.replace(/\s/g, '')
  const looksEncoded = /^[A-Za-z0-9+/=]+$/.test(compact) && compact.length % 4 === 0
  if (looksEncoded) {
    try {
      const bin = atob(compact)
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0))
      output.value = new TextDecoder().decode(bytes)
    } catch {
      // 解码失败按编码处理
      try { output.value = btoa(String.fromCharCode(...new TextEncoder().encode(v))) } catch { /* 忽略中间态 */ }
    }
  } else {
    try { output.value = btoa(String.fromCharCode(...new TextEncoder().encode(v))) } catch { /* 忽略中间态 */ }
  }
})

function swap() {
  const t = input.value
  input.value = output.value
  output.value = t
}
</script>

<template>
  <div>
    <div class="actions">
      <el-button type="primary" :icon="Bottom" @click="encode">编码 ↓</el-button>
      <el-button type="primary" plain :icon="Top" @click="decode">解码 ↑</el-button>
      <el-button :icon="Refresh" @click="swap">交换</el-button>
      <el-button :icon="Delete" @click="input = ''; output = ''">清空</el-button>
      <el-button text type="primary" :icon="Document" @click="fillExample">示例</el-button>
    </div>
    <div class="tool-grid">
      <div class="panel">
        <h3>输入</h3>
        <el-input
          v-model="input"
          type="textarea"
          :rows="10"
          placeholder="输入要编码 / 解码的内容，支持中文"
        />
      </div>
      <div class="panel">
        <h3 class="result-head">
          结果
          <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(output)">
            复制
          </el-button>
        </h3>
        <el-input v-model="output" type="textarea" :rows="10" readonly placeholder="结果会显示在这里" />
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
