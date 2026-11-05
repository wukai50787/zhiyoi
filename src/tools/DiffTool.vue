<script setup lang="ts">
import { ref, computed } from 'vue'
import { Delete, Document } from '@element-plus/icons-vue'
import { diffLines } from '@/utils/diff'

const left = ref('')
const right = ref('')

// 输入即对比
const tooLong = computed(() =>
  (left.value && left.value.split('\n').length > 3000) ||
  (right.value && right.value.split('\n').length > 3000)
)
const result = computed(() => {
  if (!left.value && !right.value) return null
  if (tooLong.value) return null
  return diffLines(left.value, right.value)
})

function fillExample() {
  left.value = '苹果\n香蕉\n橙子\n西瓜'
  right.value = '苹果\n葡萄\n橙子\n草莓'
}
</script>

<template>
  <div>
    <div class="tool-grid">
      <div class="panel">
        <h3>原文本</h3>
        <el-input v-model="left" type="textarea" :rows="10" placeholder="输入后自动对比" />
      </div>
      <div class="panel">
        <h3>新文本</h3>
        <el-input v-model="right" type="textarea" :rows="10" placeholder="输入后自动对比" />
      </div>
    </div>
    <div class="actions">
      <el-button :icon="Delete" @click="left = ''; right = ''">清空</el-button>
      <el-button text type="primary" :icon="Document" @click="fillExample">示例</el-button>
      <template v-if="result">
        <el-tag type="success">+{{ result.added }} 新增</el-tag>
        <el-tag type="danger">-{{ result.removed }} 删除</el-tag>
        <el-tag type="info">{{ result.same }} 相同</el-tag>
      </template>
    </div>
    <el-alert
      v-if="tooLong"
      title="文本行数超过 3000 行上限，请精简后再对比"
      type="warning"
      :closable="false"
      style="margin-bottom: 16px"
    />

    <div v-if="result" class="panel diff-panel">
      <div v-for="(l, i) in result.lines" :key="i" class="line" :class="l.type">
        <span class="no">{{ l.leftNo ?? '' }}</span>
        <span class="no">{{ l.rightNo ?? '' }}</span>
        <span class="sign">{{ l.type === 'add' ? '+' : l.type === 'del' ? '-' : ' ' }}</span>
        <span class="content">{{ l.left ?? l.right }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tool-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.actions { display: flex; gap: 10px; align-items: center; margin: 16px 0; flex-wrap: wrap; }
.diff-panel { padding: 8px 0; font-family: Consolas, monospace; font-size: 13px; max-height: 560px; overflow: auto; }
.line { display: flex; padding: 1px 12px; white-space: pre-wrap; word-break: break-all; }
.line.add { background: rgba(22, 163, 74, 0.12); }
.line.add .sign { color: #16a34a; }
.line.del { background: rgba(220, 38, 38, 0.1); }
.line.del .sign { color: #dc2626; }
.no { width: 44px; flex-shrink: 0; color: var(--muted); text-align: right; padding-right: 8px; user-select: none; }
.sign { width: 18px; flex-shrink: 0; user-select: none; color: var(--muted); }
.content { flex: 1; }
@media (max-width: 900px) {
  .tool-grid { grid-template-columns: 1fr; }
}
</style>
