<script setup lang="ts">
import { ref, computed } from 'vue'
import { CopyDocument, Document } from '@element-plus/icons-vue'
import { parseJwt } from '@/utils/jwt'
import { useCopy } from '@/composables/useCopy'

const token = ref('')
const { copy } = useCopy()
const result = computed(() => (token.value.trim() ? parseJwt(token.value.trim()) : null))

const b64u = (o: unknown) =>
  btoa(unescape(encodeURIComponent(JSON.stringify(o))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

function fillExample() {
  token.value =
    b64u({ alg: 'HS256', typ: 'JWT' }) + '.' +
    b64u({ sub: '1234567890', name: '张三', iat: 1730000000, exp: 1767225600 }) +
    '.demo_signature'
}

const headerJson = computed(() => (result.value?.header ? JSON.stringify(result.value.header, null, 2) : ''))
const payloadJson = computed(() => (result.value?.payload ? JSON.stringify(result.value.payload, null, 2) : ''))
</script>

<template>
  <div>
    <div class="panel">
      <h3 class="head-row">JWT Token<el-button size="small" text type="primary" :icon="Document" @click="fillExample">示例</el-button></h3>
      <el-input v-model="token" type="textarea" :rows="4" placeholder="粘贴 JWT，形如 xxxxx.yyyyy.zzzzz" />
    </div>

    <el-alert v-if="result && !result.valid" :title="result.error" type="error" :closable="false" style="margin-top: 16px" />

    <template v-if="result?.valid">
      <div v-if="result.claims?.length" class="panel" style="margin-top: 16px">
        <h3>标准声明</h3>
        <el-table :data="result.claims" size="small">
          <el-table-column prop="key" label="字段" width="100" />
          <el-table-column prop="label" label="含义" width="140" />
          <el-table-column prop="value" label="值" />
        </el-table>
      </div>
      <div class="tool-grid" style="margin-top: 16px">
        <div class="panel">
          <h3 class="result-head">
            Header
            <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(headerJson)">复制</el-button>
          </h3>
          <pre class="json">{{ headerJson }}</pre>
        </div>
        <div class="panel">
          <h3 class="result-head">
            Payload
            <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(payloadJson)">复制</el-button>
          </h3>
          <pre class="json">{{ payloadJson }}</pre>
        </div>
      </div>
      <el-alert
        title="提示：此处仅解码展示，不做签名校验。请勿在不可信环境粘贴敏感 Token。"
        type="warning"
        :closable="false"
        style="margin-top: 16px"
      />
    </template>
  </div>
</template>

<style scoped>
.head-row { display: flex; align-items: center; justify-content: space-between; }
.tool-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.result-head { display: flex; align-items: center; justify-content: space-between; }
.json {
  font-family: Consolas, monospace;
  font-size: 12px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 12px;
  overflow: auto;
  max-height: 360px;
  white-space: pre-wrap;
  word-break: break-all;
}
@media (max-width: 900px) {
  .tool-grid { grid-template-columns: 1fr; }
}
</style>
