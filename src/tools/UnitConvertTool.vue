<script setup lang="ts">
import { ref, computed } from 'vue'
import { CopyDocument } from '@element-plus/icons-vue'
import { unitCategories, convertUnit, type Unit } from '@/utils/daily'
import { useCopy } from '@/composables/useCopy'

// 每个分类的常用默认单位（而不是数组里的最小单位）
const DEFAULT_UNITS: Record<string, string> = {
  length: 'm',
  weight: 'kg',
  temperature: 'c',
  area: 'm2',
  time: 'min',
  storage: 'GB',
  speed: 'Mbps',
}

const categoryId = ref(unitCategories[0].id)
const value = ref<number | undefined>(1)
const fromId = ref(DEFAULT_UNITS[unitCategories[0].id] ?? '')
const useSI = ref(false)
const { copy } = useCopy()

const category = computed(() => unitCategories.find(c => c.id === categoryId.value)!)
const units = computed<Unit[]>(() => category.value.units)
const defaultUnit = computed(() =>
  units.value.find(u => u.id === DEFAULT_UNITS[categoryId.value]) ?? units.value[0]
)
const from = computed(() => units.value.find(u => u.id === fromId.value) ?? defaultUnit.value)
const isStorage = computed(() => categoryId.value === 'storage')

const results = computed(() => {
  if (value.value == null || !from.value) return []
  return units.value.map(u => ({
    unit: u,
    out: convertUnit(value.value!, from.value, u, categoryId.value, useSI.value),
    isFrom: u.id === from.value.id,
  }))
})

const fmt = (n: number) =>
  Number(n.toPrecision(12)).toLocaleString('zh-CN', { maximumFractionDigits: 10 })

function pickFrom(u: Unit) {
  fromId.value = u.id
}
function onCategoryChange() {
  fromId.value = DEFAULT_UNITS[categoryId.value] ?? ''
}
</script>

<template>
  <div class="panel">
    <div class="cat-row">
      <button
        v-for="c in unitCategories"
        :key="c.id"
        class="chip"
        :class="{ active: categoryId === c.id }"
        @click="categoryId = c.id; onCategoryChange()"
      >
        {{ c.name }}
      </button>
    </div>

    <div class="input-row">
      <el-input-number v-model="value" :controls="false" placeholder="数值" style="width: 200px" />
      <el-select v-model="fromId" :placeholder="from?.name" style="width: 180px">
        <el-option v-for="u in units" :key="u.id" :label="u.name" :value="u.id" />
      </el-select>
      <el-checkbox v-if="isStorage" v-model="useSI">按厂商标准（1KB = 1000B）</el-checkbox>
    </div>

    <div class="result-grid">
      <div
        v-for="r in results"
        :key="r.unit.id"
        class="result-cell"
        :class="{ active: r.isFrom }"
        @click="pickFrom(r.unit)"
      >
        <div class="cell-top">
          <span class="cell-value">{{ fmt(r.out) }}</span>
          <el-button
            size="small"
            text
            type="primary"
            :icon="CopyDocument"
            class="copy-btn"
            @click.stop="copy(fmt(r.out) + ' ' + r.unit.name)"
          />
        </div>
        <div class="cell-unit">{{ r.unit.name }}</div>
      </div>
    </div>
    <p class="hint">点击任意卡片可将其设为换算基准单位</p>
  </div>
</template>

<style scoped>
.cat-row { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 18px; }
.chip {
  padding: 6px 14px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 99px;
  font-size: 13px;
  color: var(--fg);
  cursor: pointer;
  transition: all 0.15s ease;
}
.chip:hover { border-color: var(--primary); color: var(--primary); }
.chip.active { background: var(--primary); border-color: var(--primary); color: #fff; }
.input-row { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin-bottom: 18px; }

.result-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}
.result-cell {
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 14px 16px;
  background: var(--bg);
  cursor: pointer;
  transition: border-color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
}
.result-cell:hover {
  border-color: var(--primary);
  transform: translateY(-1px);
  box-shadow: var(--shadow-sm);
}
.result-cell.active {
  border-color: var(--primary);
  background: var(--primary-light);
}
.cell-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.cell-value {
  font-size: 19px;
  font-weight: 700;
  color: var(--primary);
  font-family: Consolas, monospace;
  word-break: break-all;
}
.result-cell.active .cell-value { color: var(--primary); }
.copy-btn { opacity: 0; transition: opacity 0.15s ease; flex-shrink: 0; }
.result-cell:hover .copy-btn { opacity: 1; }
.cell-unit { font-size: 12px; color: var(--muted); margin-top: 4px; }
.hint { font-size: 12px; color: var(--muted); margin-top: 14px; }
</style>
