<script setup lang="ts">
import { ref, computed } from 'vue'
import { CopyDocument } from '@element-plus/icons-vue'
import { checkDateToChinese } from '@/utils/finance'
import { useCopy } from '@/composables/useCopy'

const todayLocal = () => {
  const d = new Date()
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}
const date = ref(todayLocal())
const { copy } = useCopy()

const result = computed(() => {
  if (!date.value) return null
  const [y, m, d] = date.value.split('-').map(Number)
  return checkDateToChinese(y, m, d)
})
</script>

<template>
  <div class="panel">
    <el-date-picker v-model="date" type="date" value-format="YYYY-MM-DD" placeholder="选择出票日期" />
    <div v-if="result" class="out">
      <div>
        <div class="hint">支票 / 票据大写日期</div>
        <div class="big">{{ result }}</div>
      </div>
      <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(result)">复制</el-button>
    </div>
    <p class="hint" style="margin-top: 12px">按银行票据规范生成大写日期（如 壹月、零壹拾日 前缀补零规则）。</p>
  </div>
</template>

<style scoped>
.out {
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg);
}
.big { font-size: 22px; font-weight: 700; color: var(--primary); margin-top: 4px; }
.hint { font-size: 12px; color: var(--muted); }
</style>
