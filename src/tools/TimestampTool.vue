<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { CopyDocument } from '@element-plus/icons-vue'
import { timestampToDate, dateToTimestamp, getCurrentTimestamp, timeZoneOptions } from '@/utils/time'
import { useCopy } from '@/composables/useCopy'

const { copy } = useCopy()

const formatOptions = [
  'YYYY-MM-DD HH:mm:ss',
  'YYYY/MM/DD HH:mm:ss',
  'YYYY年MM月DD日 HH:mm:ss',
  'MM-DD-YYYY HH:mm:ss',
  'DD/MM/YYYY HH:mm:ss',
  'YYYY-MM-DD',
  'HH:mm:ss',
]

// 当前时间戳（秒级刷新）
const now = ref(Date.now())
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => { timer = setInterval(() => { now.value = Date.now() }, 1000) })
onUnmounted(() => { if (timer) clearInterval(timer) })

// 选项
const format = ref('YYYY-MM-DD HH:mm:ss')
const isSeconds = ref(false)
const timeZone = ref('')

// 时间戳 → 日期
const tsInput = ref('')
const dateOut = computed(() =>
  tsInput.value.trim()
    ? timestampToDate(tsInput.value.trim(), format.value, isSeconds.value ? 's' : 'ms', timeZone.value || undefined)
    : ''
)

// 日期 → 时间戳
const dateInput = ref('')
const tsOut = computed(() => (dateInput.value ? dateToTimestamp(dateInput.value.replace('T', ' '), false) : null))

// 批量解析
const batchInput = ref('')
const batchResults = computed(() =>
  batchInput.value
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)
    .map(t => ({
      input: t,
      output: timestampToDate(t, format.value, isSeconds.value ? 's' : 'ms', timeZone.value || undefined) || '无效',
    }))
)
function copyBatch() {
  copy(batchResults.value.map(r => r.input + '\t' + r.output).join('\n'), '已复制全部结果')
}
</script>

<template>
  <div>
    <div class="panel now-panel">
      <div>
        <div class="now-label">当前时间戳（秒）</div>
        <code class="now-value">{{ getCurrentTimestamp(true) }}</code>
      </div>
      <div>
        <div class="now-label">毫秒</div>
        <code class="now-value">{{ now }}</code>
      </div>
      <div class="now-actions">
        <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(String(Math.floor(now / 1000)))">复制秒</el-button>
        <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(String(now))">复制毫秒</el-button>
      </div>
    </div>

    <div class="panel" style="margin-bottom: 16px">
      <div class="opt-row">
        <el-select v-model="format" style="width: 240px">
          <el-option v-for="f in formatOptions" :key="f" :label="f" :value="f" />
        </el-select>
        <el-radio-group v-model="isSeconds">
          <el-radio-button :value="true">秒</el-radio-button>
          <el-radio-button :value="false">毫秒</el-radio-button>
        </el-radio-group>
        <el-select v-model="timeZone" placeholder="本地时区" style="width: 200px" clearable>
          <el-option v-for="z in timeZoneOptions" :key="z.value" :label="z.label" :value="z.value" />
        </el-select>
      </div>
    </div>

    <div class="tool-grid">
      <div class="panel">
        <h3 class="head-row">
          时间戳 → 日期
          <el-button size="small" text type="primary" @click="tsInput = '1730000000'; isSeconds = true">示例</el-button>
        </h3>
        <el-input v-model="tsInput" :placeholder="isSeconds ? '如 1730000000' : '如 1730000000000'" />
        <div v-if="dateOut" class="out">
          <code>{{ dateOut }}</code>
          <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(dateOut)" />
        </div>
      </div>
      <div class="panel">
        <h3>日期 → 时间戳</h3>
        <el-date-picker
          v-model="dateInput"
          type="datetime"
          placeholder="选择日期时间"
          value-format="YYYY-MM-DDTHH:mm:ss"
          style="width: 100%"
        />
        <div v-if="tsOut !== null" class="out">
          <code>{{ tsOut }}（秒） / {{ tsOut * 1000 }}（毫秒）</code>
          <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(String(tsOut))" />
        </div>
      </div>
    </div>

    <div class="panel" style="margin-top: 16px">
      <h3 class="head-row">
        批量解析
        <el-button v-if="batchResults.length" size="small" text type="primary" :icon="CopyDocument" @click="copyBatch">复制全部</el-button>
      </h3>
      <p class="hint">每行一个时间戳，按上方选择的单位 / 格式 / 时区自动批量转换</p>
      <el-input v-model="batchInput" type="textarea" :rows="5" :placeholder="'1730000000\n1730003600\n1730086400'" />
      <el-table v-if="batchResults.length" :data="batchResults" size="small" style="margin-top: 12px" max-height="320">
        <el-table-column prop="input" label="时间戳" width="200" />
        <el-table-column prop="output" label="转换结果" />
      </el-table>
    </div>
  </div>
</template>

<style scoped>
.now-panel { display: flex; align-items: center; gap: 36px; flex-wrap: wrap; margin-bottom: 16px; }
.now-label { font-size: 12px; color: var(--muted); margin-bottom: 4px; }
.now-value { font-size: 24px; font-weight: 700; color: var(--primary); font-family: Consolas, monospace; }
.now-actions { margin-left: auto; }
.opt-row { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.head-row { display: flex; align-items: center; justify-content: space-between; }
.tool-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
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
.hint { font-size: 12px; color: var(--muted); margin: 0 0 10px; }
code { font-family: Consolas, monospace; font-size: 14px; }
@media (max-width: 900px) {
  .tool-grid { grid-template-columns: 1fr; }
}
</style>
