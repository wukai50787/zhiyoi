<script setup lang="ts">
import { ref, computed } from 'vue'
import { CopyDocument } from '@element-plus/icons-vue'
import { numberToRmb } from '@/utils/rmb'
import { useCopy } from '@/composables/useCopy'

const input = ref('')
const { copy } = useCopy()

const result = computed(() => {
  if (!input.value.trim()) return null
  return numberToRmb(input.value.trim())
})
</script>

<template>
  <div class="panel">
    <el-input v-model="input" placeholder="输入金额，如 12345.67" style="max-width: 320px" clearable />
    <el-button style="margin-left: 10px" text type="primary" @click="input = '12345.67'">示例</el-button>
    <div v-if="input.trim()" class="out" :class="{ err: result === null }">
      <template v-if="result !== null">
        <span class="rmb">{{ result }}</span>
        <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(result)">复制</el-button>
      </template>
      <span v-else class="hint">输入不合法：仅支持数字，最多两位小数</span>
    </div>
    <p class="hint" style="margin-top: 12px">用于票据、合同等场景的人民币大写金额转换。</p>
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
.out.err { border-color: var(--el-color-error-light-5); }
.rmb { font-size: 20px; font-weight: 700; color: var(--primary); }
.hint { font-size: 12px; color: var(--muted); }
</style>
