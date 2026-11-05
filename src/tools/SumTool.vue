<script setup lang="ts">
import { ref, computed } from 'vue'
import { sumNumbers } from '@/utils/finance'

const input = ref('')

function fillExample() {
  input.value = '128.5\n64\n32.75\nabc\n256'
}
const result = computed(() => (input.value.trim() ? sumNumbers(input.value) : null))

const fmt = (n: number) => Number(n.toFixed(6)).toLocaleString('zh-CN')
</script>

<template>
  <div class="tool-grid">
    <div class="panel">
      <h3 class="head-row">输入数字（每行一个，或用逗号 / 空格分隔）<el-button size="small" text type="primary" @click="fillExample">示例</el-button></h3>
      <el-input v-model="input" type="textarea" :rows="12" placeholder="123&#10;45.6&#10;789" />
    </div>
    <div class="panel">
      <h3>统计结果</h3>
      <div v-if="result" class="stat-list">
        <div class="stat"><span>合计</span><b>{{ fmt(result.sum) }}</b></div>
        <div class="stat"><span>数量</span><b>{{ result.count }}</b></div>
        <div class="stat"><span>平均值</span><b>{{ fmt(result.average) }}</b></div>
        <div class="stat"><span>最大值</span><b>{{ fmt(result.max) }}</b></div>
        <div class="stat"><span>最小值</span><b>{{ fmt(result.min) }}</b></div>
        <div v-if="result.invalid.length" class="invalid">
          忽略了 {{ result.invalid.length }} 个无效项：{{ result.invalid.slice(0, 5).join('、') }}{{ result.invalid.length > 5 ? '…' : '' }}
        </div>
      </div>
      <el-empty v-else description="输入数字后自动统计" :image-size="80" />
    </div>
  </div>
</template>

<style scoped>
.tool-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.head-row { display: flex; align-items: center; justify-content: space-between; }
.stat-list { display: flex; flex-direction: column; gap: 10px; }
.stat {
  display: flex;
  justify-content: space-between;
  padding: 10px 14px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  font-size: 14px;
}
.stat b { color: var(--primary); font-family: Consolas, monospace; }
.invalid { font-size: 12px; color: var(--el-color-warning); margin-top: 4px; }
@media (max-width: 900px) {
  .tool-grid { grid-template-columns: 1fr; }
}
</style>
