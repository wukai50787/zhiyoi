<script setup lang="ts">
import { ref, computed } from 'vue'
import { calcLoan, calcPrepayment } from '@/utils/finance'

const principal = ref<number | undefined>(100)
const rate = ref<number | undefined>(3.6)
const years = ref<number | undefined>(30)
const type = ref<'equal-payment' | 'equal-principal'>('equal-payment')

// 提前还款（选填）
const prepayMonth = ref<number | undefined>(undefined)
const prepayAmount = ref<number | undefined>(undefined)

const fmt = (n: number) => n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const result = computed(() => {
  if (!principal.value || rate.value == null || !years.value) return null
  return calcLoan(principal.value * 10000, rate.value, years.value * 12, type.value)
})

const prepayment = computed(() => {
  if (!principal.value || rate.value == null || !years.value) return null
  if (!prepayMonth.value || !prepayAmount.value) return null
  return calcPrepayment(
    principal.value * 10000,
    rate.value,
    years.value * 12,
    type.value,
    prepayMonth.value,
    prepayAmount.value * 10000
  )
})

const summary = computed(() => {
  const r = result.value
  if (!r) return null
  return [
    { label: type.value === 'equal-payment' ? '月供' : '首月月供', value: fmt(r.monthlyPayment) + ' 元' },
    ...(r.monthlyDecrease != null ? [{ label: '每月递减', value: fmt(r.monthlyDecrease) + ' 元' }] : []),
    { label: '总利息', value: fmt(r.totalInterest) + ' 元' },
    { label: '还款总额', value: fmt(r.totalPayment) + ' 元' },
  ]
})
</script>

<template>
  <div class="panel">
    <div class="form">
      <div class="field">
        <label>贷款金额（万元）</label>
        <el-input-number v-model="principal" :min="0" :controls="false" style="width: 100%" />
      </div>
      <div class="field">
        <label>年利率（%）</label>
        <el-input-number v-model="rate" :min="0" :precision="2" :controls="false" style="width: 100%" />
      </div>
      <div class="field">
        <label>期限（年）</label>
        <el-input-number v-model="years" :min="1" :max="30" :controls="false" style="width: 100%" />
      </div>
      <div class="field">
        <label>第几个月后提前还款（选填）</label>
        <el-input-number v-model="prepayMonth" :min="1" :controls="false" style="width: 100%" />
      </div>
      <div class="field">
        <label>提前还款金额（万元，选填）</label>
        <el-input-number v-model="prepayAmount" :min="0" :controls="false" style="width: 100%" />
      </div>
      <div class="field">
        <label>还款方式</label>
        <el-radio-group v-model="type">
          <el-radio-button value="equal-payment">等额本息</el-radio-button>
          <el-radio-button value="equal-principal">等额本金</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <div v-if="summary" class="summary">
      <div v-for="s in summary" :key="s.label" class="sum-card">
        <div class="s-label">{{ s.label }}</div>
        <div class="s-value">{{ s.value }}</div>
      </div>
    </div>

    <template v-if="prepayment">
      <h3 style="margin: 20px 0 10px">提前还款测算</h3>
      <div class="prepay-info">
        <div class="sum-card"><div class="s-label">已支付利息</div><div class="s-value">{{ fmt(prepayment.interestPaid) }} 元</div></div>
        <div class="sum-card"><div class="s-label">已还本金</div><div class="s-value">{{ fmt(prepayment.principalPaid) }} 元</div></div>
        <div class="sum-card"><div class="s-label">剩余本金</div><div class="s-value">{{ fmt(prepayment.remainingPrincipal) }} 元</div></div>
        <div class="sum-card"><div class="s-label">原计划总利息</div><div class="s-value">{{ fmt(prepayment.originalTotalInterest) }} 元</div></div>
      </div>
      <el-alert
        v-if="prepayment.fullyRepaid"
        title="提前还款金额足以结清贷款"
        type="success"
        :closable="false"
        style="margin-top: 12px"
      />
      <div v-else class="plan-grid">
        <div v-if="prepayment.reducePayment" class="panel sub-panel">
          <h3>方案一：期限不变，减少月供</h3>
          <div class="kv"><span>新月供</span><code>{{ fmt(prepayment.reducePayment.monthlyPayment) }} 元</code></div>
          <div class="kv"><span>剩余期数</span><code>{{ prepayment.reducePayment.months }} 期</code></div>
          <div class="kv"><span>未来利息</span><code>{{ fmt(prepayment.reducePayment.futureInterest) }} 元</code></div>
          <div class="kv"><span>全程总利息</span><code>{{ fmt(prepayment.reducePayment.totalInterest) }} 元</code></div>
          <div class="kv save"><span>节省利息</span><code>{{ fmt(prepayment.reducePayment.interestSaved) }} 元</code></div>
        </div>
        <div v-if="prepayment.shortenTerm" class="panel sub-panel">
          <h3>方案二：月供不变，缩短期限</h3>
          <div class="kv"><span>月供</span><code>{{ fmt(prepayment.shortenTerm.monthlyPayment) }} 元</code></div>
          <div class="kv"><span>剩余期数</span><code>{{ prepayment.shortenTerm.months }} 期</code></div>
          <div class="kv"><span>未来利息</span><code>{{ fmt(prepayment.shortenTerm.futureInterest) }} 元</code></div>
          <div class="kv"><span>全程总利息</span><code>{{ fmt(prepayment.shortenTerm.totalInterest) }} 元</code></div>
          <div class="kv save"><span>节省利息</span><code>{{ fmt(prepayment.shortenTerm.interestSaved) }} 元</code></div>
        </div>
      </div>
    </template>

    <template v-if="result">
      <h3 style="margin: 20px 0 10px">还款计划（共 {{ result.schedule.length }} 期）</h3>
      <el-table :data="result.schedule" size="small" max-height="420" stripe>
        <el-table-column prop="month" label="期数" width="70" />
        <el-table-column label="月供（元）" :formatter="(r: any) => fmt(r.payment)" />
        <el-table-column label="本金（元）" :formatter="(r: any) => fmt(r.principal)" />
        <el-table-column label="利息（元）" :formatter="(r: any) => fmt(r.interest)" />
        <el-table-column label="剩余本金（元）" :formatter="(r: any) => fmt(r.remaining)" />
      </el-table>
    </template>
  </div>
</template>

<style scoped>
.form { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px 20px; }
.field label { display: block; font-size: 13px; color: var(--muted); margin-bottom: 6px; }
.summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 14px; margin-top: 20px; }
.sum-card { background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 16px; }
.s-label { font-size: 12px; color: var(--muted); }
.s-value { font-size: 20px; font-weight: 700; color: var(--primary); margin-top: 6px; font-family: Consolas, monospace; }
.prepay-info { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 14px; }
.plan-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 14px; }
.sub-panel { box-shadow: none; }
.kv { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 12px; border-radius: 8px; background: var(--bg); margin-top: 8px; font-size: 13px; }
.kv span { color: var(--muted); }
.kv code { font-family: Consolas, monospace; }
.kv.save code { color: #16a34a; font-weight: 700; }
@media (max-width: 900px) { .plan-grid { grid-template-columns: 1fr; } }
</style>
