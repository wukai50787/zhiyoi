<script setup lang="ts">
import { ref, computed } from 'vue'
import { CopyDocument } from '@element-plus/icons-vue'
import { numberToEnglishAmount } from '@/utils/finance'
import { useCopy } from '@/composables/useCopy'

const input = ref('')
const currency = ref('US DOLLARS')
const centUnit = ref('CENTS')
const sayOnly = ref(true)
const { copy } = useCopy()

const result = computed(() => {
  if (!input.value.trim()) return null
  return numberToEnglishAmount(input.value, {
    currency: currency.value,
    centUnit: centUnit.value,
    sayOnly: sayOnly.value,
  })
})
</script>

<template>
  <div class="panel">
    <div class="form">
      <div class="field">
        <label>金额（数字）<el-button size="small" text type="primary" style="margin-left: 8px" @click="input = '12345.67'">示例</el-button></label>
        <el-input v-model="input" placeholder="如 12345.67" clearable />
      </div>
      <div class="field">
        <label>币种词</label>
        <el-input v-model="currency" placeholder="如 US DOLLARS，留空为纯数字" />
      </div>
      <div class="field">
        <label>小数单位</label>
        <el-input v-model="centUnit" placeholder="如 CENTS" />
      </div>
      <div class="field">
        <label>&nbsp;</label>
        <el-checkbox v-model="sayOnly">结尾加 ONLY</el-checkbox>
      </div>
    </div>
    <div v-if="input.trim()" class="out" :class="{ err: result === null }">
      <template v-if="result !== null">
        <span class="en">{{ result }}</span>
        <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(result)">复制</el-button>
      </template>
      <span v-else class="hint">输入不合法：仅支持数字，最多两位小数</span>
    </div>
  </div>
</template>

<style scoped>
.form { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px 20px; }
.field label { display: block; font-size: 13px; color: var(--muted); margin-bottom: 6px; }
.out {
  margin-top: 18px;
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
.en { font-size: 16px; font-weight: 600; color: var(--primary); line-height: 1.6; }
.hint { font-size: 12px; color: var(--muted); }
</style>
