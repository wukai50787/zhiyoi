<script setup lang="ts">
import { ref, computed } from 'vue'
import { CopyDocument } from '@element-plus/icons-vue'
import { useCopy } from '@/composables/useCopy'

const { copy } = useCopy()
const fmt = (n: number) => n.toFixed(2)

const RATES = [
  { key: 'pension', name: '养老保险', personal: 0.08, employer: 0.16, base: 'social' },
  { key: 'medical', name: '医疗保险（含生育）', personal: 0.02, employer: 0.098, base: 'social' },
  { key: 'unemployment', name: '失业保险', personal: 0.005, employer: 0.005, base: 'social' },
  { key: 'injury', name: '工伤保险', personal: 0, employer: 0.004, base: 'social' },
  { key: 'housing', name: '住房公积金', personal: 0, employer: 0, base: 'gjj' },
] as const

const salary = ref<number | undefined>(undefined)
const base = ref<number | undefined>(undefined)
const gjjRate = ref(12)

const result = computed(() => {
  const s = salary.value
  if (s == null || s <= 0) return null
  const b = base.value != null && base.value > 0 ? base.value : s
  const rate = gjjRate.value / 100
  const rows = RATES.map(item => {
    const itemBase = item.base === 'social' ? b : b
    const personalRate = item.key === 'housing' ? rate : item.personal
    const employerRate = item.key === 'housing' ? rate : item.employer
    return {
      name: item.name,
      base: itemBase,
      personalRate,
      personal: itemBase * personalRate,
      employerRate,
      employer: itemBase * employerRate,
    }
  })
  const personalTotal = rows.reduce((sum, r) => sum + r.personal, 0)
  const employerTotal = rows.reduce((sum, r) => sum + r.employer, 0)
  return { rows, personalTotal, employerTotal, takeHome: s - personalTotal }
})

function copySummary() {
  const r = result.value
  if (!r) return
  copy('个人缴纳合计 ' + fmt(r.personalTotal) + ' 元，单位缴纳合计 ' + fmt(r.employerTotal) + ' 元，扣完五险一金后 ' + fmt(r.takeHome) + ' 元（未扣个税）')
}
</script>

<template>
  <div class="panel">
    <div class="form">
      <div class="field">
        <label>月工资（元）<el-button size="small" text type="primary" style="margin-left: 8px" @click="salary = 15000">示例</el-button></label>
        <el-input-number v-model="salary" :min="0" :controls="false" style="width: 100%" />
      </div>
      <div class="field">
        <label>缴费基数（留空 = 月工资）</label>
        <el-input-number v-model="base" :min="0" :controls="false" style="width: 100%" />
      </div>
      <div class="field">
        <label>公积金比例</label>
        <el-select v-model="gjjRate" style="width: 100%">
          <el-option v-for="r in [5, 7, 8, 10, 12]" :key="r" :label="r + '%'" :value="r" />
        </el-select>
      </div>
    </div>

    <template v-if="result">
      <el-table :data="result.rows" size="small" style="margin-top: 18px" stripe>
        <el-table-column prop="name" label="项目" min-width="150" />
        <el-table-column label="个人比例" width="100" :formatter="(r: any) => (r.personalRate * 100).toFixed(1) + '%'" />
        <el-table-column label="个人缴纳（元）" :formatter="(r: any) => fmt(r.personal)" />
        <el-table-column label="单位比例" width="100" :formatter="(r: any) => (r.employerRate * 100).toFixed(1) + '%'" />
        <el-table-column label="单位缴纳（元）" :formatter="(r: any) => fmt(r.employer)" />
      </el-table>
      <div class="summary">
        <div class="sum-card"><div class="s-label">个人缴纳合计</div><div class="s-value">{{ fmt(result.personalTotal) }} 元</div></div>
        <div class="sum-card"><div class="s-label">单位缴纳合计</div><div class="s-value">{{ fmt(result.employerTotal) }} 元</div></div>
        <div class="sum-card"><div class="s-label">扣后到手（未扣个税）</div><div class="s-value">{{ fmt(result.takeHome) }} 元</div></div>
      </div>
      <el-button style="margin-top: 14px" :icon="CopyDocument" @click="copySummary">复制汇总</el-button>
    </template>
    <p class="hint" style="margin-top: 14px">比例为全国常见水平，各地政策略有差异，结果仅供参考。</p>
  </div>
</template>

<style scoped>
.form { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px 20px; }
.field label { display: block; font-size: 13px; color: var(--muted); margin-bottom: 6px; }
.summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px; margin-top: 18px; }
.sum-card { background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 16px; }
.s-label { font-size: 12px; color: var(--muted); }
.s-value { font-size: 20px; font-weight: 700; color: var(--primary); margin-top: 6px; font-family: Consolas, monospace; }
.hint { font-size: 12px; color: var(--muted); }
</style>
