<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { convertZoneTime, nowInZone, zoneConvertOptions } from '@/utils/timezone'

const pad2 = (n: number) => String(n).padStart(2, '0')


// 注意：不能用 toISOString()（那是 UTC），要按本地时区格式化
const nowLocal = () => {
  const d = new Date()
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + 'T' + pad2(d.getHours()) + ':' + pad2(d.getMinutes())
}
const dateTime = ref(nowLocal())
const fromZone = ref('Asia/Shanghai')
const toZone = ref('America/New_York')

const result = computed(() =>
  dateTimeValid() ? convertZoneTime(dateTime.value.replace('T', ' '), fromZone.value, toZone.value) : null
)
function dateTimeValid() { return !!dateTime.value }

// 世界时钟
const now = ref(Date.now())
let timer: ReturnType<typeof setInterval>
onMounted(() => { timer = setInterval(() => { now.value = Date.now() }, 1000) })
onUnmounted(() => clearInterval(timer))
const worldClock = computed(() => {
  void now.value // 触发每秒刷新
  return zoneConvertOptions.slice(0, 8).map(z => ({ label: z.label, time: nowInZone(z.value) }))
})
</script>

<template>
  <div class="panel">
    <h3>时区转换</h3>
    <div class="row">
      <el-date-picker v-model="dateTime" type="datetime" value-format="YYYY-MM-DDTHH:mm" style="width: 220px" />
      <el-select v-model="fromZone" style="width: 190px">
        <el-option v-for="z in zoneConvertOptions" :key="z.value" :label="z.label" :value="z.value" />
      </el-select>
      <span class="arrow">→</span>
      <el-select v-model="toZone" style="width: 190px">
        <el-option v-for="z in zoneConvertOptions" :key="z.value" :label="z.label" :value="z.value" />
      </el-select>
    </div>
    <div v-if="result" class="out">
      <code>{{ result.time }}</code>
      <span class="hint">时差 {{ result.offsetHours > 0 ? '+' : '' }}{{ result.offsetHours }} 小时</span>
    </div>
  </div>

  <div class="panel" style="margin-top: 16px">
    <h3>世界时钟</h3>
    <div class="clock-grid">
      <div v-for="c in worldClock" :key="c.label" class="clock-cell">
        <div class="clock-time">{{ c.time.slice(11) }}</div>
        <div class="clock-date">{{ c.time.slice(0, 10) }}</div>
        <div class="clock-label">{{ c.label }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.row { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.arrow { color: var(--muted); }
.out {
  margin-top: 14px;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
}
code { font-family: Consolas, monospace; font-size: 15px; }
.hint { font-size: 12px; color: var(--muted); }
.clock-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; }
.clock-cell { background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 14px; text-align: center; }
.clock-time { font-size: 20px; font-weight: 700; font-family: Consolas, monospace; color: var(--primary); }
.clock-date { font-size: 12px; color: var(--fg); margin-top: 2px; }
.clock-label { font-size: 11px; color: var(--muted); margin-top: 4px; }
</style>
