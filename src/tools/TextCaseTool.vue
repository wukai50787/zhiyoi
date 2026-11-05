<script setup lang="ts">
import { ref, computed } from 'vue'
import { CopyDocument, Document } from '@element-plus/icons-vue'
import {
  toUpperCase, toLowerCase, toTitleCase, toFirstLowerCase,
  toCamelCase, toSnakeCase, toKebabCase,
} from '@/utils/text'
import { useCopy } from '@/composables/useCopy'

type ModeKey = 'upper' | 'lower' | 'title' | 'firstLower' | 'camel' | 'snake' | 'kebab'

const MODES: { value: ModeKey; label: string; fn: (s: string) => string }[] = [
  { value: 'upper', label: '全大写', fn: toUpperCase },
  { value: 'lower', label: '全小写', fn: toLowerCase },
  { value: 'title', label: '首字母大写', fn: toTitleCase },
  { value: 'firstLower', label: '首字母小写', fn: toFirstLowerCase },
  { value: 'camel', label: '驼峰 camelCase', fn: toCamelCase },
  { value: 'snake', label: '下划线 snake_case', fn: toSnakeCase },
  { value: 'kebab', label: '短横线 kebab-case', fn: toKebabCase },
]

const mode = ref<ModeKey>('camel')
const input = ref('')
const { copy } = useCopy()

// 点击按钮选择方式；之后输入变化会自动重算
const output = computed(() => {
  if (!input.value) return ''
  const m = MODES.find(x => x.value === mode.value)!
  return m.fn(input.value)
})
</script>

<template>
  <div>
    <div class="actions">
      <el-button
        v-for="m in MODES"
        :key="m.value"
        :type="mode === m.value ? 'primary' : 'default'"
        :plain="mode !== m.value"
        @click="mode = m.value"
      >
        {{ m.label }}
      </el-button>
      <el-button text type="primary" :icon="Document" @click="input = 'helloWorld Example_text TEST'">示例</el-button>
    </div>
    <div class="tool-grid">
      <div class="panel">
        <h3>输入</h3>
        <el-input v-model="input" type="textarea" :rows="10" placeholder="输入文本，右侧自动转换" />
      </div>
      <div class="panel">
        <h3 class="result-head">
          结果
          <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(output)">复制</el-button>
        </h3>
        <el-input :model-value="output" type="textarea" :rows="10" readonly placeholder="结果会显示在这里" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.actions { display: flex; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
.tool-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.result-head { display: flex; align-items: center; justify-content: space-between; }
@media (max-width: 900px) {
  .tool-grid { grid-template-columns: 1fr; }
}
</style>
