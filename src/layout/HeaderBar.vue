<script setup lang="ts">
import { Search, Sunny, Moon } from '@element-plus/icons-vue'
import { query } from '@/composables/filters'
import { useTheme } from '@/composables/useTheme'

const { theme, toggle } = useTheme()
</script>

<template>
  <header class="topbar">
    <el-input
      v-model="query"
      class="search"
      size="large"
      placeholder="搜索工具，如：json、base64、uuid…"
      :prefix-icon="Search"
      clearable
    />
    <el-tooltip :content="theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'" placement="bottom">
      <button class="icon-btn" @click="toggle">
        <el-icon :size="18">
          <Sunny v-if="theme === 'dark'" />
          <Moon v-else />
        </el-icon>
      </button>
    </el-tooltip>
  </header>
</template>

<style scoped>
.topbar {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 8px;
  position: sticky;
  top: 0;
  z-index: 10;
  padding: 4px 0 14px;
  background: linear-gradient(var(--bg) 75%, transparent);
}
.search { max-width: 560px; }
.search :deep(.el-input__wrapper) {
  border-radius: 14px;
  padding: 4px 16px;
  background: var(--card);
  box-shadow: 0 0 0 1px var(--border) inset;
  transition: box-shadow 0.15s ease;
}
.search :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px var(--primary) inset, 0 0 0 3px var(--primary-light);
}
.icon-btn {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--card);
  color: var(--fg);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: border-color 0.15s ease, color 0.15s ease;
}
.icon-btn:hover { border-color: var(--primary); color: var(--primary); }
</style>
