<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { CopyDocument, Refresh } from '@element-plus/icons-vue'
import { generatePassword, calculatePasswordStrength } from '@/utils/daily'
import { useCopy } from '@/composables/useCopy'

const length = ref(16)
const uppercase = ref(true)
const lowercase = ref(true)
const numbers = ref(true)
const symbols = ref(true)
const excludeAmbiguous = ref(false)
const password = ref('')
const { copy } = useCopy()

const strength = computed(() => (password.value ? calculatePasswordStrength(password.value) : null))
const strengthMeta = computed(() => {
  if (strength.value === 'strong') return { label: '强', type: 'success' as const }
  if (strength.value === 'medium') return { label: '中', type: 'warning' as const }
  return { label: '弱', type: 'danger' as const }
})

function generate() {
  if (!uppercase.value && !lowercase.value && !numbers.value && !symbols.value) {
    password.value = ''
    return
  }
  password.value = generatePassword({
    length: length.value,
    uppercase: uppercase.value,
    lowercase: lowercase.value,
    numbers: numbers.value,
    symbols: symbols.value,
    excludeAmbiguous: excludeAmbiguous.value,
  })
}
watch([length, uppercase, lowercase, numbers, symbols, excludeAmbiguous], generate)
generate()
</script>

<template>
  <div class="panel">
    <div class="pwd-row">
      <code class="pwd">{{ password || '请至少勾选一种字符类型' }}</code>
      <el-tag v-if="strengthMeta" :type="strengthMeta.type">强度：{{ strengthMeta.label }}</el-tag>
      <el-button type="primary" :icon="Refresh" @click="generate">重新生成</el-button>
      <el-button :icon="CopyDocument" @click="copy(password)">复制</el-button>
    </div>
    <div class="slider-row">
      <span class="label">长度 {{ length }}</span>
      <el-slider v-model="length" :min="4" :max="64" />
    </div>
    <div class="opts">
      <el-checkbox v-model="uppercase">大写 A-Z</el-checkbox>
      <el-checkbox v-model="lowercase">小写 a-z</el-checkbox>
      <el-checkbox v-model="numbers">数字 0-9</el-checkbox>
      <el-checkbox v-model="symbols">符号 !@#…</el-checkbox>
      <el-checkbox v-model="excludeAmbiguous">排除易混淆字符（l、1、O、0 等）</el-checkbox>
    </div>
  </div>
</template>

<style scoped>
.pwd-row { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
.pwd {
  font-family: Consolas, monospace;
  font-size: 17px;
  padding: 10px 16px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  word-break: break-all;
  flex: 1;
  min-width: 220px;
}
.slider-row { display: flex; align-items: center; gap: 14px; margin-top: 18px; max-width: 420px; }
.label { font-size: 13px; color: var(--muted); white-space: nowrap; }
.opts { display: flex; gap: 8px 24px; flex-wrap: wrap; margin-top: 10px; }
</style>
