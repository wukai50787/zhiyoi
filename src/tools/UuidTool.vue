<script setup lang="ts">
import { ref } from 'vue'
import { CopyDocument, Refresh } from '@element-plus/icons-vue'
import { generateUUID, generateRandomString } from '@/utils/dev'
import { useCopy } from '@/composables/useCopy'

const { copy } = useCopy()

// ===== UUID =====
const count = ref(5)
const list = ref<string[]>([])
function generate() {
  list.value = Array.from({ length: count.value }, () => generateUUID())
}
generate()

// ===== 随机字符串 =====
const strLength = ref(16)
const charset = ref('alphanumeric')
const randomStr = ref('')
function generateStr() {
  randomStr.value = generateRandomString(strLength.value, charset.value)
}
generateStr()
</script>

<template>
  <div>
    <div class="panel">
      <h3>UUID v4</h3>
      <div class="bar">
        <span class="label">生成数量</span>
        <el-input-number v-model="count" :min="1" :max="100" size="default" />
        <el-button type="primary" :icon="Refresh" @click="generate">重新生成</el-button>
        <el-button :icon="CopyDocument" @click="copy(list.join('\n'), '已复制全部 UUID')">复制全部</el-button>
      </div>
      <ul class="uuid-list">
        <li v-for="u in list" :key="u">
          <code>{{ u }}</code>
          <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(u)" />
        </li>
      </ul>
    </div>

    <div class="panel" style="margin-top: 16px">
      <h3>随机字符串</h3>
      <div class="bar">
        <span class="label">长度</span>
        <el-input-number v-model="strLength" :min="1" :max="256" size="default" />
        <el-select v-model="charset" style="width: 170px" @change="generateStr">
          <el-option label="字母 + 数字" value="alphanumeric" />
          <el-option label="纯字母" value="alpha" />
          <el-option label="纯数字" value="numeric" />
          <el-option label="十六进制" value="hex" />
          <el-option label="二进制" value="binary" />
        </el-select>
        <el-button type="primary" :icon="Refresh" @click="generateStr">重新生成</el-button>
        <el-button :icon="CopyDocument" @click="copy(randomStr)">复制</el-button>
      </div>
      <div class="str-out"><code>{{ randomStr }}</code></div>
    </div>
  </div>
</template>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.label { font-size: 13px; color: var(--muted); }
.uuid-list { list-style: none; margin-top: 16px; display: flex; flex-direction: column; gap: 8px; }
.uuid-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
}
code { font-family: Consolas, monospace; font-size: 13px; }
.str-out {
  margin-top: 14px;
  padding: 14px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  word-break: break-all;
}
.str-out code { font-size: 15px; color: var(--primary); }
</style>
