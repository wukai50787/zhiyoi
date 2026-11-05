<script setup lang="ts">
import { ref, computed } from 'vue'
import { CopyDocument } from '@element-plus/icons-vue'
import { getDateDiff, addToDate, getWeekDay, isLeapYear, formatDate } from '@/utils/time'
import { useCopy } from '@/composables/useCopy'

const { copy } = useCopy()

// 日期差
const start = ref('')
const end = ref('')
const diff = computed(() => {
  if (!start.value || !end.value) return null
  return {
    days: getDateDiff(start.value, end.value, 'day', true),
    hours: getDateDiff(start.value, end.value, 'hour'),
    minutes: getDateDiff(start.value, end.value, 'minute'),
    seconds: getDateDiff(start.value, end.value, 'second'),
  }
})

// 日期加减
const base = ref('')
const amount = ref<number>(7)
const unit = ref<'day' | 'hour' | 'minute' | 'second' | 'month' | 'year'>('day')
const addResult = computed(() => (base.value ? addToDate(base.value, amountValue(), unit.value) : ''))
function amountValue() { return amount.value || 0 }

const meta = computed(() => {
  if (!base.value) return null
  const y = new Date(base.value).getFullYear()
  return { week: getWeekDay(base.value), leap: isLeapYear(y) }
})
</script>

<template>
  <div class="tool-grid">
    <div class="panel">
      <h3 class="head-row">日期间隔<el-button size="small" text type="primary" @click="start = '2026-01-01'; end = '2026-12-31'">示例</el-button></h3>
      <el-date-picker v-model="start" type="date" placeholder="开始日期" value-format="YYYY-MM-DD" style="width: 100%" />
      <el-date-picker v-model="end" type="date" placeholder="结束日期" value-format="YYYY-MM-DD" style="width: 100%; margin-top: 10px" />
      <div v-if="diff" class="diff-list">
        <div class="big">{{ Math.abs(diff.days) }}<span> 天</span></div>
        <div class="sub">≈ {{ diff.hours }} 小时 · {{ diff.minutes }} 分钟 · {{ diff.seconds }} 秒</div>
      </div>
    </div>
    <div class="panel">
      <h3>日期加减</h3>
      <el-date-picker v-model="base" type="date" placeholder="基准日期" value-format="YYYY-MM-DD" style="width: 100%" />
      <div class="row" style="margin-top: 10px">
        <el-input-number v-model="amount" style="flex: 1" />
        <el-select v-model="unit" style="width: 110px">
          <el-option label="天" value="day" />
          <el-option label="小时" value="hour" />
          <el-option label="分钟" value="minute" />
          <el-option label="秒" value="second" />
          <el-option label="月" value="month" />
          <el-option label="年" value="year" />
        </el-select>
      </div>
      <div v-if="addResult" class="out">
        <code>{{ formatDate(addResult) }}（{{ getWeekDay(addResult) }}）</code>
        <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(formatDate(addResult))" />
      </div>
      <div v-if="meta" class="hint">基准日：{{ meta.week }} · {{ isLeapYear(new Date(base).getFullYear()) ? '闰年' : '平年' }}</div>
    </div>
  </div>
</template>

<style scoped>
.head-row { display: flex; align-items: center; justify-content: space-between; }
.tool-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.row { display: flex; gap: 10px; }
.diff-list { margin-top: 16px; text-align: center; }
.big { font-size: 34px; font-weight: 700; color: var(--primary); font-family: Consolas, monospace; }
.big span { font-size: 16px; font-weight: 400; color: var(--muted); }
.sub { font-size: 12px; color: var(--muted); margin-top: 6px; }
.out {
  margin-top: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
}
.hint { font-size: 12px; color: var(--muted); margin-top: 10px; }
code { font-family: Consolas, monospace; font-size: 13px; }
@media (max-width: 900px) {
  .tool-grid { grid-template-columns: 1fr; }
}
</style>
