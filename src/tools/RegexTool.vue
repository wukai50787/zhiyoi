<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { CopyDocument, Document } from '@element-plus/icons-vue'
import { testRegex, replaceRegex, getRegexExplanation } from '@/utils/dev'
import { useCopy } from '@/composables/useCopy'

const pattern = ref('')
const flagList = ref(['g'])
const text = ref('')
const replacement = ref('')
const { copy } = useCopy()

function fillExample() {
  pattern.value = '\\d{4}-\\d{2}-\\d{2}'
  text.value = '会议时间：2026-11-04，截止时间 2026-12-31，上次会议 2026-10-15'
}

const flagOptions = [
  { value: 'g', label: 'g 全局' },
  { value: 'i', label: 'i 忽略大小写' },
  { value: 'm', label: 'm 多行' },
  { value: 's', label: 's 点号匹配换行' },
  { value: 'u', label: 'u Unicode' },
]

const result = computed(() => testRegex(pattern.value, flagList.value.join(''), text.value))
const explanation = computed(() => (pattern.value ? getRegexExplanation(pattern.value) : []))
const replaced = computed(() =>
  result.value.valid && pattern.value ? replaceRegex(pattern.value, flagList.value.join(''), text.value, replacement.value) : ''
)

function doCopy() {
  if (!replaced.value) {
    ElMessage.warning('没有可复制的替换结果')
    return
  }
  copy(replaced.value)
}
</script>

<template>
  <div>
    <div class="panel">
      <h3>正则表达式</h3>
      <div class="regex-row">
        <el-input v-model="pattern" placeholder="正则表达式，如：\d{4}-\d{2}-\d{2}" class="pattern">
          <template #prepend>/</template>
          <template #append>/{{ flagList.join('') }}</template>
        </el-input>
        <el-checkbox-group v-model="flagList">
          <el-checkbox v-for="f in flagOptions" :key="f.value" :value="f.value">{{ f.label }}</el-checkbox>
        </el-checkbox-group>
        <el-button :icon="Document" @click="fillExample">示例</el-button>
      </div>
    </div>

    <div v-if="explanation.length" class="panel" style="margin-top: 16px">
      <h3>正则说明</h3>
      <ul class="explain">
        <li v-for="(e, i) in explanation" :key="i">{{ e }}</li>
      </ul>
    </div>

    <div class="panel" style="margin-top: 16px">
      <h3>测试文本</h3>
      <el-input v-model="text" type="textarea" :rows="6" placeholder="输入要匹配的文本" />
    </div>

    <el-alert v-if="!result.valid" :title="result.error" type="error" :closable="false" style="margin-top: 16px" />

    <div v-else class="panel" style="margin-top: 16px">
      <h3>匹配结果（{{ result.matches.length }} 处）</h3>
      <el-empty v-if="pattern && !result.matches.length" description="没有匹配项" :image-size="60" />
      <el-table v-else-if="result.matches.length" :data="result.matches" size="small" max-height="320">
        <el-table-column type="index" label="#" width="50" />
        <el-table-column prop="fullMatch" label="匹配内容" show-overflow-tooltip />
        <el-table-column prop="index" label="位置" width="90" />
        <el-table-column label="分组">
          <template #default="{ row }">{{ row.groups.length ? row.groups.join(' | ') : '—' }}</template>
        </el-table-column>
      </el-table>
      <div v-else class="hint">输入正则和文本后实时匹配</div>
    </div>

    <div class="panel" style="margin-top: 16px">
      <h3 class="result-head">
        替换
        <el-button size="small" text type="primary" :icon="CopyDocument" @click="doCopy">复制结果</el-button>
      </h3>
      <el-input v-model="replacement" placeholder="替换为（支持 $1、$& 等引用）" style="margin-bottom: 12px" />
      <el-input :model-value="replaced" type="textarea" :rows="5" readonly placeholder="替换结果会显示在这里" />
    </div>
  </div>
</template>

<style scoped>
.regex-row { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
.pattern { max-width: 420px; }
.result-head { display: flex; align-items: center; justify-content: space-between; }
.explain { margin: 0; padding-left: 18px; font-size: 13px; line-height: 2; color: var(--fg); }
.hint { color: var(--muted); font-size: 13px; }
</style>
