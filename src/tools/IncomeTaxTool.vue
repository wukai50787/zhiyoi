<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { CopyDocument } from '@element-plus/icons-vue'
import {
  calcIncomeTaxCumulative,
  compareBonusTax,
  calcBonusSeparateTax,
} from '@/utils/finance'
import { useCopy } from '@/composables/useCopy'

const { copy } = useCopy()
const fmt = (n: number) => n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const salary = ref<number | undefined>(undefined)
const social = ref<number | undefined>(0)
const special = ref<number | undefined>(0)
const bonus = ref<number | undefined>(undefined)
const mode = ref<'cumulative' | 'single'>('cumulative')
const month = ref(1)

// ===== 五险一金估算（基数手动填写，自动填入上方扣除项） =====
const siBase = ref<number | undefined>(undefined)
const siGjjRate = ref(12)
// 个人缴纳比例：养老 8% + 医疗 2% + 失业 0.5% + 公积金（可选 5%–12%）
const siEstimate = computed(() => {
  const b = siBase.value
  if (b == null || isNaN(b) || b <= 0) return null
  return b * (0.105 + siGjjRate.value / 100)
})
watch(siEstimate, v => {
  if (v !== null) social.value = Number(v.toFixed(2))
})

const bonusInfo = computed(() =>
  bonus.value && bonus.value > 0 ? calcBonusSeparateTax(bonus.value) : null
)

// 任何字段变化时自动重算
const cumulative = computed(() =>
  salary.value != null && salary.value >= 0
    ? calcIncomeTaxCumulative(salary.value, social.value || 0, special.value || 0)
    : null
)

const single = computed(() => {
  const r = cumulative.value
  const s = salary.value
  if (!r || s == null || mode.value !== 'single') return null
  const m = Math.min(12, Math.max(1, Math.round(month.value) || 1))
  const row = r.rows[m - 1]
  const monthTaxable = Math.max(0, s - 5000 - (social.value || 0) - (special.value || 0))
  // 速算扣除数由「累计应纳税所得额 × 预扣率 − 累计税额」反推
  const quickDeduction = Math.max(0, row.cumulativeTaxable * row.rate - row.cumulativeTax)
  return {
    month: m,
    monthTaxable,
    cumulativeTaxable: row.cumulativeTaxable,
    rate: row.rate,
    quickDeduction,
    monthTax: row.monthTax,
    afterTax: row.afterTax,
    cumulativeTax: row.cumulativeTax,
    effectiveRate: s > 0 ? row.monthTax / s : 0,
  }
})

const bonusResult = computed(() =>
  salary.value != null && bonus.value && bonus.value > 0
    ? compareBonusTax(salary.value, social.value || 0, special.value || 0, bonus.value)
    : null
)

// 预扣率跳档标记
const jumpMonths = computed(() => {
  const r = cumulative.value
  if (!r) return new Set<number>()
  const s = new Set<number>()
  for (let i = 1; i < r.rows.length; i++) {
    if (r.rows[i].rate > r.rows[i - 1].rate) s.add(r.rows[i].month)
  }
  return s
})

const singleRows = computed(() => {
  const s = single.value
  if (!s) return []
  return [
    ['当月应纳税所得额', fmt(s.monthTaxable) + ' 元'],
    ['累计应纳税所得额', fmt(s.cumulativeTaxable) + ' 元'],
    ['适用预扣率', (s.rate * 100).toFixed(0) + '%'],
    ['速算扣除数', fmt(s.quickDeduction) + ' 元'],
    ['当月应缴个税', fmt(s.monthTax) + ' 元'],
    ['当月税后实发', fmt(s.afterTax) + ' 元'],
    ['累计已缴税额', fmt(s.cumulativeTax) + ' 元'],
    ['当月实际税负', (s.effectiveRate * 100).toFixed(2) + '%'],
  ] as [string, string][]
})

function copyYear() {
  const c = cumulative.value
  if (c) copy('全年个税合计 ' + fmt(c.yearTax) + ' 元，全年税后 ' + fmt(c.yearAfterTax) + ' 元')
}
function copyBonus() {
  const b = bonusResult.value
  if (b) copy('单独计税合计 ' + fmt(b.separateTotal) + ' 元，并入综合所得合计 ' + fmt(b.mergedTotal) + ' 元')
}
</script>

<template>
  <div>
    <div class="panel">
      <h3>个人所得税计算器</h3>
      <p class="desc">
        默认按累计预扣法计算——这是实际执行口径：各月税额不同，累计应纳税所得额越高，预扣率逐档跳升；填写年终奖可对比计税方式。填写后自动计算
      </p>
      <div class="form">
        <div class="field">
          <label>税前月薪（元）</label>
          <el-input-number v-model="salary" :min="0" :controls="false" placeholder="如 15000" style="width: 100%" />
        </div>
        <div class="field">
          <label>五险一金（元/月）</label>
          <el-input-number v-model="social" :min="0" :controls="false" placeholder="如 2000" style="width: 100%" />
        </div>
        <div class="field">
          <label>专项附加扣除（元/月）</label>
          <el-input-number v-model="special" :min="0" :controls="false" placeholder="如 1500" style="width: 100%" />
        </div>
        <div class="field">
          <label>年终奖（元），选填</label>
          <el-input-number v-model="bonus" :min="0" :controls="false" placeholder="如 36000" style="width: 100%" />
        </div>
        <div class="field">
          <label>计算方式</label>
          <el-select v-model="mode" style="width: 100%">
            <el-option label="累计预扣法（实际口径）" value="cumulative" />
            <el-option label="单月查询（按月份）" value="single" />
          </el-select>
        </div>
        <div v-if="mode === 'single'" class="field">
          <label>月份</label>
          <el-select v-model="month" style="width: 100%">
            <el-option v-for="m in 12" :key="m" :label="m + ' 月'" :value="m" />
          </el-select>
        </div>
      </div>

      <div class="si-box">
        <div class="si-title">五险一金估算（选填，基数手动填写，自动填入上方扣除项）</div>
        <div class="si-form">
          <div class="field">
            <label>缴费基数（元/月）</label>
            <el-input-number v-model="siBase" :min="0" :controls="false" placeholder="如 10000" style="width: 100%" />
          </div>
          <div class="field">
            <label>公积金比例</label>
            <el-select v-model="siGjjRate" style="width: 100%">
              <el-option v-for="r in [5, 6, 7, 8, 9, 10, 11, 12]" :key="r" :label="r + '%'" :value="r" />
            </el-select>
          </div>
        </div>
        <p v-if="siEstimate !== null" class="si-hint">
          个人每月缴纳 ≈ <b>{{ fmt(siEstimate) }}</b> 元
          （养老 8% + 医疗 2% + 失业 0.5% + 公积金 {{ siGjjRate }}%，基数 {{ fmt(siBase || 0) }} 元），已自动填入「五险一金」
        </p>
      </div>
    </div>

    <!-- 累计预扣：全年明细 -->
    <div v-if="mode === 'cumulative' && cumulative" class="panel" style="margin-top: 16px">
      <h3 class="head-row">
        全年 12 个月预扣明细
        <el-button size="small" text type="primary" :icon="CopyDocument" @click="copyYear">复制汇总</el-button>
      </h3>
      <div class="year-cards">
        <div class="y-card">
          <div class="y-label">全年个税合计</div>
          <div class="y-value">{{ fmt(cumulative.yearTax) }} 元</div>
        </div>
        <div class="y-card">
          <div class="y-label">全年税后收入</div>
          <div class="y-value">{{ fmt(cumulative.yearAfterTax) }} 元</div>
        </div>
      </div>
      <el-table :data="cumulative.rows" size="small" max-height="420" stripe>
        <el-table-column label="月份" width="90">
          <template #default="{ row }">{{ row.month }} 月</template>
        </el-table-column>
        <el-table-column label="累计应纳税所得额" :formatter="(r: any) => fmt(r.cumulativeTaxable)" />
        <el-table-column label="预扣率" width="110">
          <template #default="{ row }">
            {{ (row.rate * 100).toFixed(0) }}%
            <el-tag v-if="jumpMonths.has(row.month)" size="small" type="warning" style="margin-left: 4px">跳档</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="当月个税" :formatter="(r: any) => fmt(r.monthTax)" />
        <el-table-column label="当月税后实发" :formatter="(r: any) => fmt(r.afterTax)" />
        <el-table-column label="累计已缴" :formatter="(r: any) => fmt(r.cumulativeTax)" />
      </el-table>
    </div>

    <!-- 单月查询 -->
    <div v-if="mode === 'single' && single" class="panel" style="margin-top: 16px">
      <h3>{{ single.month }} 月预扣详情</h3>
      <div class="kv-list">
        <div v-for="[label, value] in singleRows" :key="label" class="kv">
          <span class="k">{{ label }}</span>
          <code class="v">{{ value }}</code>
        </div>
      </div>
      <p class="note">说明：按累计预扣法计算所选月份的实际预扣税额——累计应纳税所得额越高，年内后期月份预扣率逐档跳升，各月税额不同</p>
    </div>

    <!-- 年终奖方案对比 -->
    <template v-if="bonusResult">
      <div class="bonus-grid">
        <div class="panel" :class="{ best: bonusResult.better === 'separate' }">
          <h3>方案一：奖金单独计税</h3>
          <div v-if="bonusResult.better === 'separate'" class="best-tag">✓ 推荐方案，更省税</div>
          <div class="kv-list">
            <div class="kv"><span class="k">奖金适用税率 / 速算扣除数</span><code class="v">{{ bonusInfo ? (bonusInfo.rate * 100).toFixed(0) + '% / ' + fmt(bonusInfo.quickDeduction) + ' 元' : '-' }}</code></div>
            <div class="kv"><span class="k">奖金个税</span><code class="v">{{ fmt(bonusResult.separateBonusTax) }} 元</code></div>
            <div class="kv"><span class="k">工资全年个税</span><code class="v">{{ fmt(bonusResult.salaryYearTax) }} 元</code></div>
            <div class="kv"><span class="k">全年个税合计</span><code class="v">{{ fmt(bonusResult.separateTotal) }} 元</code></div>
          </div>
        </div>
        <div class="panel" :class="{ best: bonusResult.better === 'merged' }">
          <h3>方案二：并入综合所得</h3>
          <div v-if="bonusResult.better === 'merged'" class="best-tag">✓ 推荐方案，更省税</div>
          <div class="kv-list">
            <div class="kv"><span class="k">计税方式</span><code class="v">奖金并入工资按年汇算</code></div>
            <div class="kv"><span class="k">全年个税合计</span><code class="v">{{ fmt(bonusResult.mergedTotal) }} 元</code></div>
          </div>
        </div>
      </div>

      <div class="panel" style="margin-top: 16px">
        <h3 class="head-row">
          结论
          <el-button size="small" text type="primary" :icon="CopyDocument" @click="copyBonus">复制</el-button>
        </h3>
        <p v-if="bonusResult.better === 'same'">两种方案税额相同，均为 {{ fmt(bonusResult.separateTotal) }} 元</p>
        <p v-else>
          选择「{{ bonusResult.better === 'separate' ? '奖金单独计税' : '并入综合所得' }}」更省税，
          全年少缴 <b class="save">{{ fmt(bonusResult.saving) }}</b> 元
        </p>
        <p class="note">说明：单独计税以奖金 ÷ 12 对照月度税率表；并入方案按年度综合所得税率表汇算。2027 年底前全年一次性奖金可自主选择计税方式</p>
      </div>
    </template>
  </div>
</template>

<style scoped>
.desc { font-size: 13px; color: var(--muted); margin: 0 0 16px; line-height: 1.7; }
.form { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 14px 16px; }
.field label { display: block; font-size: 13px; color: var(--muted); margin-bottom: 6px; }
.si-box { margin-top: 16px; border: 1px solid var(--border); border-radius: 12px; padding: 14px; }
.si-title { font-size: 13px; font-weight: 600; margin-bottom: 10px; }
.si-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px 16px; }
.si-hint { font-size: 12px; color: var(--muted); margin: 10px 0 0; }
.si-hint b { color: var(--fg); font-family: Consolas, monospace; }
.head-row { display: flex; align-items: center; justify-content: space-between; }
.year-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px; }
.y-card { background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 14px; text-align: center; }
.y-label { font-size: 12px; color: var(--muted); }
.y-value { font-size: 20px; font-weight: 700; color: var(--primary); margin-top: 6px; font-family: Consolas, monospace; }
.kv-list { display: flex; flex-direction: column; gap: 8px; }
.kv { display: flex; align-items: center; gap: 12px; padding: 9px 14px; border-radius: 10px; background: var(--bg); }
.kv .k { width: 190px; flex-shrink: 0; font-size: 13px; color: var(--muted); }
.kv .v { font-family: Consolas, monospace; font-size: 13px; }
.note { font-size: 12px; color: var(--muted); margin: 12px 0 0; line-height: 1.7; }
.bonus-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 16px; }
.panel.best { border-color: #16a34a; box-shadow: 0 0 0 1px #16a34a; }
.best-tag { font-size: 12px; font-weight: 600; color: #16a34a; margin: -4px 0 10px; }
.save { color: #16a34a; font-family: Consolas, monospace; }
@media (max-width: 900px) {
  .bonus-grid { grid-template-columns: 1fr; }
  .kv .k { width: 140px; }
}
</style>
