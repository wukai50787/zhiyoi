<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { tools, categories, categoryOf, type ToolMeta } from '@/config/tools'
import { query, activeCategory } from '@/composables/filters'
import { useRecent } from '@/composables/useRecent'
import ToolCard from '@/components/ToolCard.vue'

const router = useRouter()
const { records } = useRecent()

const recentTools = computed(() =>
  records.value
    .map(r => tools.find(t => t.id === r.id))
    .filter((t): t is ToolMeta => Boolean(t))
)

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return tools.filter(t => {
    if (activeCategory.value && t.category !== activeCategory.value) return false
    if (!q) return true
    return (
      t.name.toLowerCase().includes(q) ||
      t.desc.toLowerCase().includes(q) ||
      t.keywords.some(k => k.toLowerCase().includes(q))
    )
  })
})
</script>

<template>
  <div>
    <!-- 最近使用 -->
    <template v-if="recentTools.length && !query">
      <div class="section-label">最近使用</div>
      <div class="chip-row">
        <button
          v-for="t in recentTools"
          :key="t.id"
          class="chip"
          @click="router.push('/tool/' + t.id)"
        >
          <span class="mini-tile" :style="{ background: categoryOf(t.category)?.gradient }">
            <el-icon :size="12" color="#fff"><component :is="t.icon" /></el-icon>
          </span>
          {{ t.name }}
        </button>
      </div>
    </template>

    <!-- 分类快捷过滤（移动端替代侧边栏） -->
    <div class="chip-row" style="margin-bottom: 20px">
      <button
        class="chip"
        :class="{ active: activeCategory === null }"
        @click="activeCategory = null"
      >
        全部
      </button>
      <button
        v-for="c in categories"
        :key="c.id"
        class="chip"
        :class="{ active: activeCategory === c.id }"
        @click="activeCategory = c.id"
      >
        {{ c.name }}
      </button>
    </div>

    <!-- 工具网格 -->
    <div v-if="filtered.length" class="grid">
      <ToolCard v-for="t in filtered" :key="t.id" :tool="t" />
    </div>
    <el-empty v-else description="没有找到匹配的工具，换个关键词试试" />
  </div>
</template>

<style scoped>
.section-label { font-size: 13px; color: var(--muted); margin: 8px 0 10px; }
.chip-row { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
.chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 12px;
  font-size: 13px;
  color: var(--fg);
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}
.chip:hover { border-color: var(--primary); box-shadow: 0 2px 8px rgba(59, 91, 253, 0.12); }
.chip.active { background: var(--primary); border-color: var(--primary); color: #fff; }
.mini-tile {
  width: 18px;
  height: 18px;
  border-radius: 5px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}
</style>
