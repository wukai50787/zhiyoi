<script setup lang="ts">
import { ref, computed } from 'vue'
import { Plus, Delete } from '@element-plus/icons-vue'
import { calcContract } from '@/utils/finance'

const amount = ref<number | undefined>(100000)
const taxRate = ref<number | undefined>(6)
const taxInclusive = ref(true)
const phases = ref([
  { name: '首付款', percent: 30 },
  { name: '进度款', percent: 60 },
  { name: '尾款', percent: 10 },
])

const fmt = (n: number) => n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const percentTotal = computed(() => phases.value.reduce((s, p) => s + (p.percent || 0), 0))

const result = computed(() =>
  amount.value != null && taxRate.value != null
    ? calcContract(amount.value, taxRate.value, taxInclusive.value, phases.value.filter(p => p.name && p.percent > 0))
    : null
)

function addPhase() {
  phases.value.push({ name: '第 ' + (phases.value.length + 1) + ' 期', percent: 0 })
}
function removePhase(i: number) {
  phases.value.splice(i, 1)
}
</script>

<template>
  <div class="panel">
    <div class="form">
      <div class="field">
        <label>合同金额（元）</label>
        <el-input-number v-model="amount" :min="0" :controls="false" style="width: 100%" />
      </div>
      <div class="field">
        <label>税率（%）</label>
        <el-input-number v-model="taxRate" :min="0" :max="100" :controls="false" style="width: 100%" />
      </div>
      <div class="field">
        <label>金额口径</label>
        <el-radio-group v-model="taxInclusive">
          <el-radio-button :value="true">含税</el-radio-button>
          <el-radio-button :value="false">不含税</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <h3 style="margin: 18px 0 10px">
      付款阶段
      <span class="hint" :class="{ warn: percentTotal !== 100 }">（合计 {{ percentTotal }}%{{ percentTotal !== 100 ? '，应为 100%' : '' }}）</span>
    </h3>
    <div v-for="(p, i) in phases" :key="i" class="phase-row">
      <el-input v-model="p.name" placeholder="阶段名称" style="width: 180px" />
      <el-input-number v-model="p.percent" :min="0" :max="100" :controls="false" placeholder="比例" style="width: 140px" />
      <span class="pct">%</span>
      <el-button text type="danger" :icon="Delete" @click="removePhase(i)" />
    </div>
    <el-button style="margin-top: 8px" :icon="Plus" @click="addPhase">添加阶段</el-button>

    <template v-if="result && percentTotal === 100">
      <div class="summary">
        <div class="sum-card"><div class="s-label">合同总额</div><div class="s-value">{{ fmt(result.totalAmount) }} 元</div></div>
        <div class="sum-card"><div class="s-label">税额</div><div class="s-value">{{ fmt(result.taxAmount) }} 元</div></div>
        <div class="sum-card"><div class="s-label">不含税金额</div><div class="s-value">{{ fmt(result.netAmount) }} 元</div></div>
      </div>
      <el-table :data="result.phases" size="small" style="margin-top: 16px" stripe>
        <el-table-column prop="name" label="阶段" min-width="140" />
        <el-table-column label="比例" width="100" :formatter="(r: any) => r.percent + '%'" />
        <el-table-column label="金额（元）" :formatter="(r: any) => fmt(r.amount)" />
      </el-table>
    </template>
  </div>
</template>

<style scoped>
.form { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px 20px; }
.field label { display: block; font-size: 13px; color: var(--muted); margin-bottom: 6px; }
.hint { font-size: 12px; color: var(--muted); }
.hint.warn { color: var(--el-color-warning); }
.phase-row { display: flex; gap: 10px; align-items: center; margin-bottom: 8px; }
.pct { color: var(--muted); }
.summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 14px; margin-top: 20px; }
.sum-card { background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 16px; }
.s-label { font-size: 12px; color: var(--muted); }
.s-value { font-size: 20px; font-weight: 700; color: var(--primary); margin-top: 6px; font-family: Consolas, monospace; }
</style>
