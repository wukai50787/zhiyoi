<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { VideoPlay, VideoPause, Refresh, Flag } from '@element-plus/icons-vue'

const tab = ref('target')

// ===== 目标倒计时（持久化） =====
const name = ref('新年')
const target = ref('')
const nowTs = ref(Date.now())

onMounted(() => {
  name.value = localStorage.getItem('toolbox:countdown-name') || name.value
  target.value = localStorage.getItem('toolbox:countdown-target') || ''
})
function save() {
  localStorage.setItem('toolbox:countdown-name', name.value)
  localStorage.setItem('toolbox:countdown-target', target.value)
}
const targetParts = computed(() => {
  if (!target.value) return null
  const diff = new Date(target.value.replace('T', ' ')).getTime() - nowTs.value
  return { ...splitMs(Math.abs(diff)), passed: diff < 0 }
})
function fillExample() {
  name.value = '新年'
  target.value = '2027-01-01 00:00:00'
  save()
}

// ===== 快速倒计时（分钟） =====
const quickMinutes = ref(5)
const quickEnd = ref<number | null>(null)
const quickDone = ref(false)
const quickRemain = computed(() => (quickEnd.value === null ? null : Math.max(0, quickEnd.value - nowTs.value)))
function quickStart() {
  quickEnd.value = Date.now() + quickMinutes.value * 60000
  quickDone.value = false
}
function quickReset() {
  quickEnd.value = null
  quickDone.value = false
}
// 倒计时归零检测
function checkQuickDone() {
  if (quickEnd.value !== null && nowTs.value >= quickEnd.value && !quickDone.value) {
    quickDone.value = true
    quickEnd.value = null
  }
}

// ===== 秒表 =====
const swAccum = ref(0)
const swStart = ref<number | null>(null)
const laps = ref<number[]>([])
const swDisplay = computed(() => swAccum.value + (swStart.value !== null ? nowTs.value - swStart.value : 0))
const swRunning = computed(() => swStart.value !== null)
function swToggle() {
  if (swStart.value !== null) {
    swAccum.value += nowTs.value - swStart.value
    swStart.value = null
  } else {
    swStart.value = nowTs.value
  }
}
function swLap() {
  laps.value.unshift(swDisplay.value)
}
function swReset() {
  swAccum.value = 0
  swStart.value = null
  laps.value = []
}

// ===== 工具函数 =====
function splitMs(ms: number) {
  return {
    d: Math.floor(ms / 86400000),
    h: Math.floor((ms % 86400000) / 3600000),
    m: Math.floor((ms % 3600000) / 60000),
    s: Math.floor((ms % 60000) / 1000),
  }
}
function fmtSw(ms: number) {
  const m = Math.floor(ms / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  const cs = Math.floor((ms % 1000) / 10)
  const p = (n: number) => String(n).padStart(2, '0')
  return p(m) + ':' + p(s) + '.' + p(cs)
}
const p2 = (n: number) => String(n).padStart(2, '0')

// 统一心跳
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  timer = setInterval(() => {
    nowTs.value = Date.now()
    checkQuickDone()
  }, 50)
})
onUnmounted(() => { if (timer) clearInterval(timer) })
</script>

<template>
  <el-tabs v-model="tab">
    <!-- 目标倒计时 -->
    <el-tab-pane label="目标倒计时" name="target">
      <div class="panel">
        <div class="row">
          <el-input v-model="name" placeholder="事件名称" style="width: 220px" @change="save" />
          <el-date-picker
            v-model="target"
            type="datetime"
            placeholder="目标时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            @change="save"
          />
          <el-button text type="primary" @click="fillExample">示例</el-button>
        </div>
        <div v-if="targetParts" class="countdown">
          <div class="cd-title">{{ name || '目标' }}{{ targetParts.passed ? ' 已过' : ' 倒计时' }}</div>
          <div class="cells">
            <div class="cell"><div class="num">{{ targetParts.d }}</div><div class="lbl">天</div></div>
            <div class="cell"><div class="num">{{ p2(targetParts.h) }}</div><div class="lbl">时</div></div>
            <div class="cell"><div class="num">{{ p2(targetParts.m) }}</div><div class="lbl">分</div></div>
            <div class="cell"><div class="num">{{ p2(targetParts.s) }}</div><div class="lbl">秒</div></div>
          </div>
        </div>
        <el-empty v-else description="设置目标时间后开始倒计时" :image-size="80" style="margin-top: 12px" />
      </div>
    </el-tab-pane>

    <!-- 快速倒计时 -->
    <el-tab-pane label="快速倒计时" name="quick">
      <div class="panel center">
        <div class="row" style="justify-content: center">
          <el-input-number v-model="quickMinutes" :min="1" :max="999" :disabled="quickRemain !== null" />
          <span class="hint">分钟</span>
          <el-button type="primary" :icon="VideoPlay" :disabled="quickRemain !== null" @click="quickStart">开始</el-button>
          <el-button :icon="Refresh" @click="quickReset">重置</el-button>
        </div>
        <div class="big-clock">
          <template v-if="quickRemain !== null">{{ p2(Math.floor(quickRemain / 60000)) }}:{{ p2(Math.floor((quickRemain % 60000) / 1000)) }}</template>
          <template v-else-if="quickDone"><span class="done">时间到！</span></template>
          <template v-else>{{ p2(quickMinutes) }}:00</template>
        </div>
      </div>
    </el-tab-pane>

    <!-- 秒表 -->
    <el-tab-pane label="秒表" name="stopwatch">
      <div class="panel center">
        <div class="big-clock">{{ fmtSw(swDisplay) }}</div>
        <div class="row" style="justify-content: center">
          <el-button type="primary" :icon="swRunning ? VideoPause : VideoPlay" @click="swToggle">
            {{ swRunning ? '暂停' : '开始' }}
          </el-button>
          <el-button :icon="Flag" :disabled="!swRunning" @click="swLap">计次</el-button>
          <el-button :icon="Refresh" @click="swReset">重置</el-button>
        </div>
        <ul v-if="laps.length" class="laps">
          <li v-for="(l, i) in laps" :key="i">
            <span class="hint">#{{ laps.length - i }}</span>
            <code>{{ fmtSw(l) }}</code>
          </li>
        </ul>
      </div>
    </el-tab-pane>
  </el-tabs>
</template>

<style scoped>
.row { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
.center { text-align: center; }
.countdown { text-align: center; padding: 28px 0 12px; }
.cd-title { font-size: 14px; color: var(--muted); margin-bottom: 16px; }
.cells { display: flex; justify-content: center; gap: 14px; }
.cell { background: var(--bg); border: 1px solid var(--border); border-radius: 14px; padding: 18px 0; width: 96px; }
.num { font-size: 34px; font-weight: 700; color: var(--primary); font-family: Consolas, monospace; }
.lbl { font-size: 12px; color: var(--muted); margin-top: 4px; }
.big-clock { font-size: 52px; font-weight: 700; font-family: Consolas, monospace; color: var(--primary); padding: 24px 0; }
.done { color: var(--el-color-danger); }
.hint { font-size: 13px; color: var(--muted); }
.laps { list-style: none; max-width: 280px; margin: 12px auto 0; }
.laps li {
  display: flex;
  justify-content: space-between;
  padding: 8px 14px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg);
  margin-bottom: 6px;
}
code { font-family: Consolas, monospace; }
</style>
