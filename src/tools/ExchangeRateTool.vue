<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, Switch } from '@element-plus/icons-vue'
import { CURRENCIES, DEFAULT_RATES } from '@/utils/currencies'

const amount = ref<number | undefined>(100)
const from = ref('USD')
const to = ref('CNY')
const rates = ref<Record<string, number>>(Object.fromEntries(DEFAULT_RATES.map(r => [r.code, r.rate])))
const rateDate = ref('')
const loading = ref(false)

const options = computed(() => [
  { value: 'CNY', label: '人民币 CNY' },
  ...DEFAULT_RATES.map(r => {
    const c = CURRENCIES.find(x => x.code === r.code)
    return { value: r.code, label: (c ? c.name : r.code) + ' ' + r.code }
  }),
])

const result = computed(() => {
  const value = amount.value
  if (value == null || isNaN(value)) return null
  const toCny = (code: string) => (code === 'CNY' ? 1 : rates.value[code])
  const fr = toCny(from.value)
  const tr = toCny(to.value)
  if (!fr || !tr) return null
  return value * fr / tr
})

const toInfo = computed(() => CURRENCIES.find(c => c.code === to.value))

function swap() {
  const t = from.value
  from.value = to.value
  to.value = t
}

async function fetchLive(silent = true) {
  loading.value = true
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/CNY')
    if (!res.ok) throw new Error('HTTP ' + res.status)
    const j = await res.json()
    if (j.result !== 'success' || !j.rates) throw new Error('数据格式异常')
    const next: Record<string, number> = {}
    for (const r of DEFAULT_RATES) {
      if (j.rates[r.code]) next[r.code] = 1 / j.rates[r.code]
    }
    rates.value = next
    rateDate.value = j.time_last_update_utc ? String(j.time_last_update_utc).slice(0, 16) : ''
    if (!silent) ElMessage.success('汇率已更新')
  } catch {
    if (!silent) ElMessage.warning('在线汇率获取失败，使用内置参考汇率')
  } finally {
    loading.value = false
  }
}

onMounted(() => { fetchLive(true) })

const fmt = (n: number) => n.toLocaleString('zh-CN', { maximumFractionDigits: 4 })

// 参考汇率表（1 外币 ≈ 多少人民币）
const rateRows = computed(() =>
  DEFAULT_RATES.map(r => {
    const c = CURRENCIES.find(x => x.code === r.code)
    return { code: r.code, name: c ? c.name : r.code, symbol: c?.symbol || '', rate: rates.value[r.code] }
  }).filter(r => r.rate)
)
</script>

<template>
  <div class="panel">
    <div class="row">
      <el-input-number v-model="amount" :min="0" :controls="false" style="width: 180px" placeholder="金额" />
      <el-select v-model="from" style="width: 170px" filterable>
        <el-option v-for="o in options" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <button class="swap-btn" @click="swap"><el-icon :size="16"><Switch /></el-icon></button>
      <el-select v-model="to" style="width: 170px" filterable>
        <el-option v-for="o in options" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
    </div>
    <div v-if="result !== null" class="result">
      <span class="num">{{ toInfo?.symbol || '' }}{{ fmt(result) }}</span>
      <span class="unit">{{ toInfo?.name || to }}</span>
    </div>
    <el-divider />
    <h3 style="margin-bottom: 10px">参考汇率（1 外币 ≈ 多少人民币）</h3>
    <el-table :data="rateRows" size="small" max-height="320" stripe>
      <el-table-column label="货币" width="90">
        <template #default="{ row }"><code class="code">{{ row.symbol }} {{ row.code }}</code></template>
      </el-table-column>
      <el-table-column prop="name" label="名称" width="140" />
      <el-table-column label="兑人民币">
        <template #default="{ row }">{{ fmt(row.rate) }}</template>
      </el-table-column>
    </el-table>

    <div class="foot">
      <span class="hint">{{ rateDate ? '在线汇率 · 更新于 ' + rateDate : '内置参考汇率（联网失败时）' }}</span>
      <el-button size="small" :icon="Refresh" :loading="loading" @click="fetchLive(false)">更新汇率</el-button>
    </div>
  </div>
</template>

<style scoped>
.row { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.swap-btn {
  width: 36px; height: 36px; border-radius: 10px;
  border: 1px solid var(--border); background: var(--card); color: var(--fg);
  cursor: pointer; display: flex; align-items: center; justify-content: center;
}
.swap-btn:hover { border-color: var(--primary); color: var(--primary); }
.result { margin-top: 20px; padding: 18px; background: var(--bg); border-radius: 12px; }
.num { font-size: 28px; font-weight: 700; color: var(--primary); font-family: Consolas, monospace; }
.unit { margin-left: 10px; color: var(--muted); }
.foot { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; }
.code { font-family: Consolas, monospace; color: var(--primary); font-weight: 600; }
.hint { font-size: 12px; color: var(--muted); }
</style>
