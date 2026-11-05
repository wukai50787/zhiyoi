<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { CopyDocument, Lock, Unlock, Delete, Document } from '@element-plus/icons-vue'
import { aesEncrypt, aesDecrypt } from '@/utils/encode'
import { useCopy } from '@/composables/useCopy'

const input = ref('')
const output = ref('')
const passphrase = ref('')
const { copy } = useCopy()

function fillExample() {
  input.value = '这是一段需要加密的秘密内容'
  passphrase.value = 'demo-key-2026'
}

function encrypt() {
  if (!input.value || !passphrase.value) {
    ElMessage.warning('请输入内容和密钥')
    return
  }
  output.value = aesEncrypt(input.value, passphrase.value)
}
function decrypt() {
  if (!input.value || !passphrase.value) {
    ElMessage.warning('请输入密文和密钥')
    return
  }
  const r = aesDecrypt(input.value, passphrase.value)
  if (r === null) ElMessage.error('解密失败：密钥错误或密文损坏')
  else output.value = r
}
</script>

<template>
  <div>
    <div class="actions">
      <el-input v-model="passphrase" placeholder="密钥（本地运算，不会上传）" show-password style="width: 280px" />
      <el-button type="primary" :icon="Lock" @click="encrypt">加密 ↓</el-button>
      <el-button type="primary" plain :icon="Unlock" @click="decrypt">解密 ↑</el-button>
      <el-button :icon="Delete" @click="input = ''; output = ''">清空</el-button>
      <el-button text type="primary" :icon="Document" @click="fillExample">示例</el-button>
    </div>
    <div class="tool-grid">
      <div class="panel">
        <h3>输入</h3>
        <el-input v-model="input" type="textarea" :rows="10" placeholder="明文或密文" />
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
.actions { display: flex; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
.tool-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.result-head { display: flex; align-items: center; justify-content: space-between; }
@media (max-width: 900px) {
  .tool-grid { grid-template-columns: 1fr; }
}
</style>
