<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { categoryOf, type ToolMeta } from '@/config/tools'

const props = defineProps<{ tool: ToolMeta }>()
const router = useRouter()
const gradient = computed(() => categoryOf(props.tool.category)?.gradient)
</script>

<template>
  <div class="tool-card" @click="router.push('/tool/' + tool.id)">
    <div class="tile" :style="{ background: gradient }">
      <el-icon :size="20" color="#fff"><component :is="tool.icon" /></el-icon>
    </div>
    <div class="meta">
      <div class="name">
        {{ tool.name }}
      </div>
      <div class="desc">{{ tool.desc }}</div>
    </div>
  </div>
</template>

<style scoped>
.tool-card {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 16px;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}
.tool-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
  border-color: var(--primary);
}
.tile {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.name { font-size: 14px; font-weight: 600; }
.desc { font-size: 12px; color: var(--muted); margin-top: 4px; line-height: 1.5; }
</style>
