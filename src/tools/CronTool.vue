<script setup lang="ts">
import { ref, computed } from 'vue'
import { parseCron } from '@/utils/cron'

const expr = ref('0 9 * * 1-5')

const examples = [
  { label: '每分钟', value: '* * * * *' },
  { label: '每小时整点', value: '0 * * * *' },
  { label: '每天 9 点', value: '0 9 * * *' },
  { label: '工作日 9 点', value: '0 9 * * 1-5' },
  { label: '每 5 分钟', value: '*/5 * * * *' },
  { label: '每月 1 号零点', value: '0 0 1 * *' },
]

const result = computed(() => parseCron(expr.value))
</script>

<template>
  <div class="panel">
    <h3>Cron 表达式（支持 5 段或 6 段带秒）</h3>
    <el-input v-model="expr" size="large" placeholder="分 时 日 月 周，如：0 9 * * 1-5" class="expr" />
    <div class="examples">
      <span class="hint">常用：</span>
      <button v-for="e in examples" :key="e.value" class="chip" @click="expr = e.value">{{ e.label }}</button>
    </div>

    <template v-if="expr">
      <el-alert v-if="!result.valid" :title="result.error" type="error" :closable="false" />
      <template v-else>
        <el-alert :title="result.description" type="success" :closable="false" />
        <h3 style="margin-top: 16px">未来 {{ result.nextRuns?.length ?? 0 }} 次执行时间</h3>
        <ul class="runs">
          <li v-for="(r, i) in result.nextRuns" :key="i"><code>{{ r }}</code></li>
        </ul>
      </template>
    </template>
  </div>
</template>

<style scoped>
.expr { max-width: 480px; font-family: Consolas, monospace; }
.examples { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin: 14px 0; }
.hint { font-size: 12px; color: var(--muted); }
.chip {
  padding: 5px 12px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 99px;
  font-size: 12px;
  color: var(--fg);
  cursor: pointer;
  transition: border-color 0.15s ease;
}
.chip:hover { border-color: var(--primary); color: var(--primary); }
.runs { list-style: none; display: flex; flex-direction: column; gap: 8px; }
.runs li { padding: 8px 14px; border: 1px solid var(--border); border-radius: 8px; background: var(--bg); }
code { font-family: Consolas, monospace; font-size: 13px; }
</style>
