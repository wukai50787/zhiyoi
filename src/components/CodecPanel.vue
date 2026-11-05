<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { CopyDocument, Bottom, Top, Refresh, Delete, Document } from '@element-plus/icons-vue'
import { useCopy } from '@/composables/useCopy'

const props = withDefaults(defineProps<{
  encode: (s: string, upper?: boolean) => string | null
  decode: (s: string) => string | null
  encodeLabel?: string
  decodeLabel?: string
  showUppercase?: boolean
  inputPlaceholder?: string
  example?: string
  /** 传入后启用自动模式：根据输入判断编码/解码方向 */
  autoDetect?: (s: string) => 'en' | 'de'
}>(), {
  encodeLabel: '编码 ↓',
  decodeLabel: '解码 ↑',
  inputPlaceholder: '输入要处理的内容',
})

const input = ref('')
const output = ref('')
const upper = ref(false)
const { copy } = useCopy()

function run(mode: 'en' | 'de', silent = false) {
  if (!input.value) {
    if (!silent) ElMessage.warning('请输入内容')
    return
  }
  const r = mode === 'en' ? props.encode(input.value, upper.value) : props.decode(input.value)
  if (r === null) {
    if (!silent) ElMessage.error('处理失败：输入格式不正确')
  } else {
    output.value = r
  }
}

// 自动模式：输入变化时按内容猜测方向并即时处理
watch(input, v => {
  if (!props.autoDetect) return
  if (!v.trim()) {
    output.value = ''
    return
  }
  run(props.autoDetect(v), true)
})

function fillExample() {
  if (props.example) input.value = props.example
}

function swap() {
  const t = input.value
  input.value = output.value
  output.value = t
}
</script>

<template>
  <div>
    <div class="actions">
      <el-button type="primary" :icon="Bottom" @click="run('en')">{{ encodeLabel }}</el-button>
      <el-button type="primary" plain :icon="Top" @click="run('de')">{{ decodeLabel }}</el-button>
      <el-button :icon="Refresh" @click="swap">交换</el-button>
      <el-button :icon="Delete" @click="input = ''; output = ''">清空</el-button>
      <el-button v-if="example" text type="primary" :icon="Document" @click="fillExample">示例</el-button>
      <el-checkbox v-if="showUppercase" v-model="upper" style="margin-left: 8px">结果大写</el-checkbox>
    </div>
    <div class="tool-grid">
      <div class="panel">
        <h3>输入</h3>
        <el-input v-model="input" type="textarea" :rows="10" :placeholder="inputPlaceholder" />
      </div>
      <div class="panel">
        <h3 class="result-head">
          结果
          <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(output)">复制</el-button>
        </h3>
        <el-input v-model="output" type="textarea" :rows="10" readonly placeholder="结果会显示在这里" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.actions { display: flex; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; align-items: center; }
.tool-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.result-head { display: flex; align-items: center; justify-content: space-between; }
@media (max-width: 900px) {
  .tool-grid { grid-template-columns: 1fr; }
}
</style>
