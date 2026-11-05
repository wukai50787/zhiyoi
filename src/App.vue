<script setup lang="ts">
import Sidebar from '@/layout/Sidebar.vue'
import HeaderBar from '@/layout/HeaderBar.vue'
import FeedbackDialog from '@/components/FeedbackDialog.vue'
import { openFeedback } from '@/composables/useFeedback'

const year = new Date().getFullYear()
</script>

<template>
  <div class="layout">
    <Sidebar />
    <main class="main">
      <HeaderBar />
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
      <footer class="page-footer">
        © {{ year }} cy-tools 便捷在线工具 · 保留所有权利 · 鲁ICP备2023048814号 ·
        <a class="fb-link" @click="openFeedback">意见反馈</a>
      </footer>
    </main>
    <FeedbackDialog />
  </div>
</template>

<style scoped>
.layout { display: flex; min-height: 100vh; }
.main {
  flex: 1;
  min-width: 0;
  padding: 16px 28px 48px;
  display: flex;
  flex-direction: column;
}
.page-footer {
  margin-top: auto;
  padding-top: 32px;
  text-align: center;
  font-size: 12px;
  color: var(--muted);
}
.fb-link { color: var(--muted); cursor: pointer; }
.fb-link:hover { color: var(--primary); }
@media (max-width: 1024px) {
  .main { padding: 16px 16px 48px; }
}
</style>
