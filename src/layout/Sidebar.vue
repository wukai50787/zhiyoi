<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Star, ChatDotSquare } from '@element-plus/icons-vue'
import { categories, tools } from '@/config/tools'
import { activeCategory } from '@/composables/filters'
import { useFavorites } from '@/composables/useFavorites'
import { openFeedback } from '@/composables/useFeedback'

const router = useRouter()
const { favorites } = useFavorites()

const countBy = (cat: string) => tools.filter(t => t.category === cat).length
const favTools = computed(() => tools.filter(t => favorites.value.includes(t.id)))

function pick(id: string | null) {
  activeCategory.value = id
  router.push('/')
}
</script>

<template>
  <aside class="sidebar">
    <div class="logo" @click="router.push('/')">
      <img class="logo-icon" src="/tool.svg" alt="cy-tools" />
      <div>
        <b>cy-tools</b>
        <small>便捷的免费在线工具网站</small>
      </div>
    </div>

    <div class="side-label">分类</div>
    <div class="side-cat" :class="{ active: activeCategory === null }" @click="pick(null)">
      <span class="dot" style="background: linear-gradient(135deg,#3b82f6,#8b5cf6)"></span>
      全部工具
      <span class="count">{{ tools.length }}</span>
    </div>
    <div
      v-for="c in categories"
      :key="c.id"
      class="side-cat"
      :class="{ active: activeCategory === c.id }"
      @click="pick(c.id)"
    >
      <span class="dot" :style="{ background: c.gradient }"></span>
      {{ c.name }}
      <span class="count">{{ countBy(c.id) }}</span>
    </div>

    <template v-if="favTools.length">
      <div class="side-label" style="margin-top: 12px">收藏</div>
      <div
        v-for="t in favTools"
        :key="t.id"
        class="side-cat"
        @click="router.push('/tool/' + t.id)"
      >
        <el-icon :size="14" color="#f5a623"><Star /></el-icon>
        {{ t.name }}
      </div>
    </template>

    <div class="side-cat feedback-entry" @click="openFeedback">
      <el-icon :size="15"><ChatDotSquare /></el-icon>
      意见反馈
    </div>
    <div class="side-note">本地运行 · 数据不出浏览器</div>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 240px;
  flex-shrink: 0;
  background: var(--card);
  border-right: 1px solid var(--border);
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
}
.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 8px 16px;
  cursor: pointer;
}
.logo-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  flex-shrink: 0;
}
.logo b { font-size: 16px; display: block; }
.logo small { color: var(--muted); font-size: 11px; }
.side-label { font-size: 12px; color: var(--muted); padding: 6px 10px 4px; }
.side-cat {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  color: var(--fg);
  transition: background 0.15s ease, color 0.15s ease;
}
.side-cat:hover { background: var(--bg); }
.side-cat.active { background: var(--primary-light); color: var(--primary); font-weight: 600; }
.dot { width: 8px; height: 8px; border-radius: 3px; flex-shrink: 0; }
.count { margin-left: auto; font-size: 11px; color: var(--muted); }
.side-cat.active .count { color: var(--primary); }
.feedback-entry { margin-top: auto; }
.feedback-entry:hover { color: var(--primary); }
.side-note {
  font-size: 11px;
  color: var(--muted);
  border-top: 1px solid var(--border);
  padding: 12px 10px 4px;
  line-height: 1.8;
  margin-top: 8px;
}
@media (max-width: 1024px) {
  .sidebar { display: none; }
}
</style>
