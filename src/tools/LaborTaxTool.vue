<script setup lang="ts">
import { ref, computed } from 'vue'
import { calcLaborTax } from '@/utils/finance'

const income = ref<number | undefined>(10000)
const fmt = (n: number) => n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const result = computed(() => (income.value != null && income.value > 0 ? calcLaborTax(income.value) : null))

const rows = computed(() => {
  const r = result.value
  if (!r) return []
  return [
    { label: '减除费用', value: fmt(r.deduction) },
    { label: '应纳税所得额', value: fmt(r.taxable) },
    { label: '预扣率', value: (r.rate * 100).toFixed(0) + '%' },
    { label: '速算扣除数', value: fmt(r.quickDeduction) },
    { label: '预扣税额', value: fmt(r.tax) },
    { label: '税后收入', value: fmt(r.afterTax) },
  ]
})
</script>

<template>
  <div class="panel">
    <div class="field" style="max-width: 280px">
      <label>劳务报酬收入（元，单次）</label>
      <el-input-number v-model="income" :min="0" :controls="false" style="width: 100%" />
    </div>
    <div v-if="rows.length" class="summary">
      <div v-for="r in rows" :key="r.label" class="sum-card">
        <div class="s-label">{{ r.label }}</div>
        <div class="s-value">{{ r.value }}</div>
      </div>
    </div>
    <p class="hint" style="margin-top: 14px">按居民个人劳务报酬所得预扣预缴规则计算，汇算清缴时并入综合所得。</p>
  </div>
</template>

<style scoped>
.field label { display: block; font-size: 13px; color: var(--muted); margin-bottom: 6px; }
.summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 14px; margin-top: 20px; }
.sum-card { background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 16px; }
.s-label { font-size: 12px; color: var(--muted); }
.s-value { font-size: 20px; font-weight: 700; color: var(--primary); margin-top: 6px; font-family: Consolas, monospace; }
.hint { font-size: 12px; color: var(--muted); }
</style>
