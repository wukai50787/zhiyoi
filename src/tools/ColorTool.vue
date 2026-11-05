<script setup lang="ts">
import { ref, computed } from 'vue'
import { CopyDocument, Refresh } from '@element-plus/icons-vue'
import { generateRandomColor, hexToRgb, rgbToHex, rgbToHsl } from '@/utils/daily'
import { useCopy } from '@/composables/useCopy'

const hex = ref(generateRandomColor().hex)
const { copy } = useCopy()

const rgb = computed(() => hexToRgb(hex.value))
const hsl = computed(() => (rgb.value ? rgbToHsl(rgb.value.r, rgb.value.g, rgb.value.b) : null))

const rows = computed(() => {
  if (!rgb.value || !hsl.value) return []
  return [
    { label: 'HEX', value: hex.value.toUpperCase() },
    { label: 'RGB', value: 'rgb(' + rgb.value.r + ', ' + rgb.value.g + ', ' + rgb.value.b + ')' },
    { label: 'HSL', value: 'hsl(' + Math.round(hsl.value.h) + ', ' + Math.round(hsl.value.s) + '%, ' + Math.round(hsl.value.l) + '%)' },
  ]
})

function random() {
  hex.value = generateRandomColor().hex
}
function onHexInput(v: string) {
  const t = v.trim()
  if (hexToRgb(t)) hex.value = t.startsWith('#') ? t : '#' + t
}
</script>

<template>
  <div class="tool-grid">
    <div class="panel">
      <h3>选择颜色</h3>
      <div class="picker-row">
        <el-color-picker v-model="hex" />
        <el-input
          :model-value="hex"
          placeholder="#3B5BFD"
          style="width: 160px"
          @update:model-value="onHexInput"
        />
        <el-button :icon="Refresh" @click="random">随机</el-button>
      </div>
    </div>
    <div class="panel">
      <div class="preview" :style="{ background: hex }"></div>
      <div class="rows">
        <div v-for="r in rows" :key="r.label" class="row">
          <span class="rlabel">{{ r.label }}</span>
          <code>{{ r.value }}</code>
          <el-button size="small" text type="primary" :icon="CopyDocument" @click="copy(r.value)" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tool-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.picker-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.preview { height: 90px; border-radius: 10px; border: 1px solid var(--border); margin-bottom: 14px; }
.rows { display: flex; flex-direction: column; gap: 10px; }
.row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 14px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
}
.rlabel { width: 40px; font-size: 12px; color: var(--muted); }
code { font-family: Consolas, monospace; font-size: 13px; flex: 1; }
@media (max-width: 900px) {
  .tool-grid { grid-template-columns: 1fr; }
}
</style>
