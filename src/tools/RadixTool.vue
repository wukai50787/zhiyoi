<script setup lang="ts">
import { ref, computed } from 'vue'
import { CopyDocument } from '@element-plus/icons-vue'
import { convertRadix } from '@/utils/dev'
import { useCopy } from '@/composables/useCopy'

const input = ref('')
const from = ref(10)
const { copy } = useCopy()

const bases = [
  { label: '二进制', value: 2 },
  { label: '八进制', value: 8 },
  { label: '十进制', value: 10 },
  { label: '十六进制', value: 16 },
]

const results = computed(() => {
  if (!input.value.trim()) return []
  return bases
    .filter(b => b.value !== from.value)
    .map(b => ({ ...b, out: convertRadix(input.value.trim(), from.value, b.value) }))
})
</script>

<template>
  <div class="panel">
    <div class="bar">
      <el-input v-model="input" placeholder="输入数值" style="max-width: 280px" />
      <el-select v-model="from" style="width: 160px">
        <el-option v-for="b in bases" :key="b.value" :label="b.label" :value="b.value" />
      </el-select>
      <el-button text type="primary" @click="input = '255'; from = 10">示例</el-button>
    </div>
    <div v-if="results.length" class="rows">
      <div v-for="r in results" :key="r.value" class="row">
        <span class="label">{{ r.label }}</span>
        <code>{{ r.out || '输入不合法' }}</code>
        <el-button v-if="r.out" size="small" text type="primary" :icon="CopyDocument" @click="copy(r.out)" />
      </div>
    </div>
    <div v-else class="hint" style="margin-top: 14px">输入数值后自动转换为其他进制</div>
  </div>
</template>

<style scoped>
.bar { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.rows { margin-top: 16px; display: flex; flex-direction: column; gap: 10px; }
.row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
}
.label { width: 70px; font-size: 13px; color: var(--muted); flex-shrink: 0; }
code { font-family: Consolas, monospace; font-size: 14px; flex: 1; word-break: break-all; }
.hint { color: var(--muted); font-size: 13px; }
</style>
