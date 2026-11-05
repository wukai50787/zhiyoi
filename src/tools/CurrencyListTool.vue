<script setup lang="ts">
import { ref, computed } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { CURRENCIES } from '@/utils/currencies'

const keyword = ref('')

const list = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  if (!k) return CURRENCIES
  return CURRENCIES.filter(c =>
    c.code.toLowerCase().includes(k) ||
    c.name.includes(k) ||
    c.nameEn.toLowerCase().includes(k) ||
    c.country.includes(k)
  )
})
</script>

<template>
  <div class="panel">
    <el-input
      v-model="keyword"
      :prefix-icon="Search"
      placeholder="搜索货币代码 / 名称 / 国家"
      style="max-width: 320px; margin-bottom: 14px"
      clearable
    />
    <el-table :data="list" size="default" stripe max-height="560">
      <el-table-column prop="symbol" label="符号" width="80" align="center" />
      <el-table-column prop="code" label="代码" width="100">
        <template #default="{ row }"><code class="code">{{ row.code }}</code></template>
      </el-table-column>
      <el-table-column prop="name" label="名称" min-width="130" />
      <el-table-column prop="nameEn" label="英文名" min-width="180" show-overflow-tooltip />
      <el-table-column prop="country" label="国家 / 地区" min-width="120" />
    </el-table>
  </div>
</template>

<style scoped>
.code { font-family: Consolas, monospace; color: var(--primary); font-weight: 600; }
</style>
