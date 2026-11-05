<script setup lang="ts">
import { ref, computed } from 'vue'
import { CopyDocument, Document } from '@element-plus/icons-vue'
import { hash, hmac, crc32, type HashType } from '@/utils/encode'
import { useCopy } from '@/composables/useCopy'

const input = ref('')
const algo = ref<HashType | 'crc32'>('md5')
const useHmac = ref(false)
const key = ref('')
const { copy } = useCopy()

function fillExample() {
  input.value = 'hello world 你好'
}

const result = computed(() => {
  if (!input.value) return ''
  if (algo.value === 'crc32') return crc32(input.value)
  if (useHmac.value) return key.value ? hmac(input.value, key.value, algo.value) : ''
  return hash(input.value, algo.value)
})
</script>

<template>
  <div class="panel">
    <h3 class="head-row">输入内容<el-button size="small" text type="primary" :icon="Document" @click="fillExample">示例</el-button></h3>
    <el-input v-model="input" type="textarea" :rows="6" placeholder="输入要计算哈希的内容，结果实时生成" />
    <div class="options">
      <el-select v-model="algo" style="width: 140px">
        <el-option label="MD5" value="md5" />
        <el-option label="SHA-1" value="sha1" />
        <el-option label="SHA-256" value="sha256" />
        <el-option label="SHA-512" value="sha512" />
        <el-option label="CRC32" value="crc32" />
      </el-select>
      <el-checkbox v-if="algo !== 'crc32'" v-model="useHmac">HMAC</el-checkbox>
      <el-input
        v-if="useHmac && algo !== 'crc32'"
        v-model="key"
        placeholder="HMAC 密钥"
        style="width: 220px"
        show-password
      />
    </div>
    <div class="result">
      <code>{{ result || '结果会显示在这里' }}</code>
      <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(result)">复制</el-button>
    </div>
  </div>
</template>

<style scoped>
.head-row { display: flex; align-items: center; justify-content: space-between; }
.options { display: flex; gap: 12px; align-items: center; margin-top: 14px; flex-wrap: wrap; }
.result {
  margin-top: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  word-break: break-all;
}
code { font-family: Consolas, monospace; font-size: 13px; }
</style>
