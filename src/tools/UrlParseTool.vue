<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Plus, Delete, CopyDocument } from '@element-plus/icons-vue'
import { useCopy } from '@/composables/useCopy'
import { ElMessage } from 'element-plus'

const input = ref('')

interface Parsed {
  protocol: string
  host: string
  port: string
  path: string
  hash: string
  params: { key: string; value: string }[]
}

// 参数编辑（从解析结果初始化）
const editParams = ref<{ key: string; value: string }[]>([])

const parsed = computed<URL | null>(() => {
  if (!input.value.trim()) return null
  try {
    return new URL(input.value.trim())
  } catch {
    return null
  }
})

const { copy } = useCopy()

// URL 变化时同步到编辑器
watch(parsed, u => {
  editParams.value = u ? [...u.searchParams.entries()].map(([key, value]) => ({ key, value })) : []
})

const rebuiltUrl = computed(() => {
  const u = parsed.value
  if (!u) return ''
  const nu = new URL(u.toString())
  nu.search = ''
  for (const p of editParams.value) {
    if (p.key) nu.searchParams.append(p.key, p.value)
  }
  return nu.toString()
})

function addParam() {
  editParams.value.push({ key: '', value: '' })
}
function removeParam(i: number) {
  editParams.value.splice(i, 1)
}

const info = computed<Parsed | null>(() => {
  const u = parsed.value
  if (!u) return null
  return {
    protocol: u.protocol.replace(':', ''),
    host: u.hostname,
    port: u.port || '(默认)',
    path: u.pathname,
    hash: u.hash || '—',
    params: [...u.searchParams.entries()].map(([key, value]) => ({ key, value })),
  }
})

function onEnter() {
  if (input.value.trim() && !parsed.value) ElMessage.error('不是合法的 URL，注意需要包含协议（如 https://）')
}
</script>

<template>
  <div class="panel">
    <el-input v-model="input" placeholder="输入完整 URL，如 https://example.com/path?a=1#frag" clearable @blur="onEnter" />
    <el-button style="margin-top: 12px" text type="primary" @click="input = 'https://user:pass@example.com:8080/path/page?id=100&lang=zh#section'">填入示例</el-button>
    <template v-if="info">
      <el-descriptions :column="2" border style="margin-top: 16px">
        <el-descriptions-item label="协议">{{ info.protocol }}</el-descriptions-item>
        <el-descriptions-item label="主机">{{ info.host }}</el-descriptions-item>
        <el-descriptions-item label="端口">{{ info.port }}</el-descriptions-item>
        <el-descriptions-item label="路径">{{ info.path }}</el-descriptions-item>
        <el-descriptions-item label="锚点">{{ info.hash }}</el-descriptions-item>
        <el-descriptions-item label="参数个数">{{ info.params.length }}</el-descriptions-item>
      </el-descriptions>
      <template v-if="info.params.length">
        <h3 style="margin: 16px 0 4px">查询参数</h3>
        <el-table :data="info.params" size="small">
          <el-table-column prop="key" label="参数名" width="220" />
          <el-table-column prop="value" label="值" show-overflow-tooltip />
        </el-table>
      </template>

      <h3 style="margin: 16px 0 4px">参数编辑</h3>
      <div v-for="(p, i) in editParams" :key="i" class="param-row">
        <el-input v-model="p.key" placeholder="参数名" style="width: 220px" />
        <el-input v-model="p.value" placeholder="值" style="flex: 1" />
        <el-button text type="danger" :icon="Delete" @click="removeParam(i)" />
      </div>
      <el-button size="small" :icon="Plus" @click="addParam">添加参数</el-button>
      <div v-if="rebuiltUrl" class="rebuilt">
        <code>{{ rebuiltUrl }}</code>
        <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(rebuiltUrl)">复制新 URL</el-button>
      </div>
    </template>
    <div v-else class="hint" style="margin-top: 14px">输入 URL 后自动解析</div>
  </div>
</template>

<style scoped>
.param-row { display: flex; gap: 10px; align-items: center; margin-bottom: 8px; }
.rebuilt {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  word-break: break-all;
}
.rebuilt code { font-family: Consolas, monospace; font-size: 13px; }
.hint { color: var(--muted); font-size: 13px; }
</style>
