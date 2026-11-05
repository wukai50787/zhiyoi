<script setup lang="ts">
import { ref, computed } from 'vue'
import { getTextStats } from '@/utils/text'

const input = ref('')

function fillExample() {
  input.value = 'The quick brown fox jumps over the lazy dog.\n工具箱是一个便捷的免费在线工具网站。'
}
const stats = computed(() => getTextStats(input.value))

const items = computed(() => [
  { label: '字符数', value: stats.value.chars },
  { label: '字符数（去空白）', value: stats.value.charsNoSpace },
  { label: '词数', value: stats.value.words },
  { label: '行数', value: stats.value.lines },
  { label: '字节数（UTF-8）', value: stats.value.bytes },
])
</script>

<template>
  <div>
    <div class="panel">
      <h3 class="head-row">输入文本<el-button size="small" text type="primary" @click="fillExample">示例</el-button></h3>
      <el-input v-model="input" type="textarea" :rows="8" placeholder="输入文本，统计结果实时更新" />
    </div>
    <div class="stat-grid">
      <div v-for="it in items" :key="it.label" class="stat-card">
        <div class="value">{{ it.value }}</div>
        <div class="label">{{ it.label }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.head-row { display: flex; align-items: center; justify-content: space-between; }
.stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 14px;
  margin-top: 16px;
}
.stat-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 18px;
  text-align: center;
  box-shadow: var(--shadow-sm);
}
.value { font-size: 26px; font-weight: 700; color: var(--primary); }
.label { font-size: 12px; color: var(--muted); margin-top: 6px; }
</style>
