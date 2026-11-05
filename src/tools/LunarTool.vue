<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { solarToLunar, lunarToSolar, getCurrentLunar } from '@/utils/lunar'

const today = getCurrentLunar()
const todayStr = () => {
  const d = new Date()
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}
const solarDate = ref(todayStr())

const solarResult = computed(() => {
  if (!solarDate.value) return null
  const [y, m, d] = solarDate.value.split('-').map(Number)
  return solarToLunar(y, m, d)
})

// 农历 → 公历
const ly = ref<number | undefined>(undefined)
const lm = ref<number | undefined>(undefined)
const ld = ref<number | undefined>(undefined)
const lunarResult = ref<string | null>(null)
function convertLunar() {
  if (!ly.value || !lm.value || !ld.value) {
    ElMessage.warning('请完整输入农历年月日')
    return
  }
  const r = lunarToSolar(ly.value, lm.value, ld.value)
  lunarResult.value = r ? r.solarText : null
  if (!r) ElMessage.error('农历日期不合法')
}
</script>

<template>
  <div class="tool-grid">
    <div class="panel">
      <h3>公历 → 农历</h3>
      <el-date-picker v-model="solarDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
      <div v-if="solarResult" class="lunar-info">
        <div class="lunar-big">{{ solarResult.lunarText }}</div>
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="干支">{{ solarResult.ganzhi }}</el-descriptions-item>
          <el-descriptions-item label="生肖">{{ solarResult.zodiac }}</el-descriptions-item>
          <el-descriptions-item label="星期">{{ solarResult.weekDay }}</el-descriptions-item>
          <el-descriptions-item v-if="solarResult.jieqi" label="节气">{{ solarResult.jieqi }}</el-descriptions-item>
          <el-descriptions-item label="宜">
            <el-tag v-for="y in solarResult.yi" :key="y" size="small" type="success" style="margin: 0 6px 4px 0">{{ y }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="忌">
            <el-tag v-for="j in solarResult.ji" :key="j" size="small" type="danger" style="margin: 0 6px 4px 0">{{ j }}</el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </div>
    <div class="panel">
      <h3>农历 → 公历</h3>
      <div class="row">
        <el-input-number v-model="ly" :min="1900" :max="2100" placeholder="年" :controls="false" />
        <el-input-number v-model="lm" :min="1" :max="12" placeholder="月" :controls="false" />
        <el-input-number v-model="ld" :min="1" :max="30" placeholder="日" :controls="false" />
        <el-button type="primary" @click="convertLunar">转换</el-button>
      </div>
      <div v-if="lunarResult" class="out"><code>{{ lunarResult }}</code></div>
      <el-divider />
      <div class="hint">今天是：{{ today.lunarText }}（{{ today.ganzhi }}年 · {{ today.zodiac }}）</div>
    </div>
  </div>
</template>

<style scoped>
.tool-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.lunar-info { margin-top: 16px; }
.lunar-big { font-size: 22px; font-weight: 700; color: var(--primary); margin-bottom: 14px; }
.row { display: flex; gap: 10px; }
.out { margin-top: 14px; padding: 12px 14px; border: 1px solid var(--border); border-radius: 10px; background: var(--bg); }
.hint { font-size: 13px; color: var(--muted); }
code { font-family: Consolas, monospace; }
@media (max-width: 900px) {
  .tool-grid { grid-template-columns: 1fr; }
}
</style>
