<script setup lang="ts">
import { ref } from 'vue'
import { CopyDocument } from '@element-plus/icons-vue'
import {
  removeSpaces, removeExtraSpaces, removeEmptyLines, removeDuplicateLines,
  reverseText, reverseLines, sortLines, toCRLF, toLF, escapeString, unescapeString,
} from '@/utils/text'
import { useCopy } from '@/composables/useCopy'

const input = ref('')
const output = ref('')
const { copy } = useCopy()

const groups: { label: string; actions: { label: string; fn: (s: string) => string }[] }[] = [
  {
    label: '清理',
    actions: [
      { label: '去除所有空格', fn: removeSpaces },
      { label: '压缩多余空格', fn: removeExtraSpaces },
      { label: '去除空行', fn: removeEmptyLines },
      { label: '去除重复行', fn: removeDuplicateLines },
    ],
  },
  {
    label: '排序 / 倒序',
    actions: [
      { label: '行升序', fn: (s: string) => sortLines(s, true) },
      { label: '行降序', fn: (s: string) => sortLines(s, false) },
      { label: '整段倒序', fn: reverseText },
      { label: '行倒序', fn: reverseLines },
    ],
  },
  {
    label: '换行 / 转义',
    actions: [
      { label: '转 CRLF', fn: toCRLF },
      { label: '转 LF', fn: toLF },
      { label: '转义（\\n 等）', fn: escapeString },
      { label: '反转义', fn: unescapeString },
    ],
  },
]

function fillExample() {
  input.value = '  带首尾空格的行  \n\n\n第二行\n第二行\n第三行'
}

function run(fn: (s: string) => string) {
  output.value = fn(input.value)
}
</script>

<template>
  <div>
    <div class="panel">
      <div class="group">
        <el-button text type="primary" @click="fillExample">填入示例</el-button>
      </div>
      <div v-for="g in groups" :key="g.label" class="group">
        <span class="glabel">{{ g.label }}</span>
        <el-button v-for="a in g.actions" :key="a.label" size="default" @click="run(a.fn)">{{ a.label }}</el-button>
      </div>
    </div>
    <div class="tool-grid" style="margin-top: 16px">
      <div class="panel">
        <h3>输入</h3>
        <el-input v-model="input" type="textarea" :rows="10" placeholder="输入要处理的文本" />
      </div>
      <div class="panel">
        <h3 class="result-head">
          结果
          <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(output)">复制</el-button>
        </h3>
        <el-input v-model="output" type="textarea" :rows="10" readonly placeholder="结果会显示在这里" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.group { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; padding: 6px 0; }
.glabel { width: 90px; font-size: 13px; color: var(--muted); flex-shrink: 0; }
.tool-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.result-head { display: flex; align-items: center; justify-content: space-between; }
@media (max-width: 900px) {
  .tool-grid { grid-template-columns: 1fr; }
}
</style>
