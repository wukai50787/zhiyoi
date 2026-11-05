<script setup lang="ts">
import { computed, onMounted, type Component } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Star, StarFilled } from '@element-plus/icons-vue'
import { tools, categoryOf } from '@/config/tools'
import { useFavorites } from '@/composables/useFavorites'
import { useRecent } from '@/composables/useRecent'
import JsonTool from '@/tools/JsonTool.vue'
import UuidTool from '@/tools/UuidTool.vue'
import RegexTool from '@/tools/RegexTool.vue'
import CronTool from '@/tools/CronTool.vue'
import JwtTool from '@/tools/JwtTool.vue'
import IpTool from '@/tools/IpTool.vue'
import YamlTool from '@/tools/YamlTool.vue'
import RadixTool from '@/tools/RadixTool.vue'
import UrlParseTool from '@/tools/UrlParseTool.vue'
import Base64Tool from '@/tools/Base64Tool.vue'
import UrlEncodeTool from '@/tools/UrlEncodeTool.vue'
import UnicodeTool from '@/tools/UnicodeTool.vue'
import HexTool from '@/tools/HexTool.vue'
import HtmlEntityTool from '@/tools/HtmlEntityTool.vue'
import HashTool from '@/tools/HashTool.vue'
import AesTool from '@/tools/AesTool.vue'
import DiffTool from '@/tools/DiffTool.vue'
import TextCaseTool from '@/tools/TextCaseTool.vue'
import TextReplaceTool from '@/tools/TextReplaceTool.vue'
import TextFormatTool from '@/tools/TextFormatTool.vue'
import TextStatsTool from '@/tools/TextStatsTool.vue'
import CsvTool from '@/tools/CsvTool.vue'
import QrCodeTool from '@/tools/QrCodeTool.vue'
import ColorTool from '@/tools/ColorTool.vue'
import PasswordTool from '@/tools/PasswordTool.vue'
import CalculatorTool from '@/tools/CalculatorTool.vue'
import ImageBase64Tool from '@/tools/ImageBase64Tool.vue'
import UnitConvertTool from '@/tools/UnitConvertTool.vue'
import TimestampTool from '@/tools/TimestampTool.vue'
import DateCalcTool from '@/tools/DateCalcTool.vue'
import CountdownTool from '@/tools/CountdownTool.vue'
import LunarTool from '@/tools/LunarTool.vue'
import TimeZoneTool from '@/tools/TimeZoneTool.vue'
import LoanCalcTool from '@/tools/LoanCalcTool.vue'
import IncomeTaxTool from '@/tools/IncomeTaxTool.vue'
import LaborTaxTool from '@/tools/LaborTaxTool.vue'
import ExchangeRateTool from '@/tools/ExchangeRateTool.vue'
import RmbUpperTool from '@/tools/RmbUpperTool.vue'
import CheckDateTool from '@/tools/CheckDateTool.vue'
import EnglishAmountTool from '@/tools/EnglishAmountTool.vue'
import ContractPayTool from '@/tools/ContractPayTool.vue'
import SocialInsuranceTool from '@/tools/SocialInsuranceTool.vue'
import SumTool from '@/tools/SumTool.vue'
import CurrencyListTool from '@/tools/CurrencyListTool.vue'

// 全部工具静态导入：首屏一次性加载，之后切换零等待
const registry: Record<string, Component> = {
  'json': JsonTool,
  'uuid': UuidTool,
  'regex': RegexTool,
  'cron': CronTool,
  'jwt': JwtTool,
  'ip': IpTool,
  'yaml': YamlTool,
  'radix': RadixTool,
  'url-parse': UrlParseTool,
  'base64': Base64Tool,
  'url-encode': UrlEncodeTool,
  'unicode': UnicodeTool,
  'hex': HexTool,
  'html-entity': HtmlEntityTool,
  'hash': HashTool,
  'aes': AesTool,
  'diff': DiffTool,
  'text-case': TextCaseTool,
  'text-replace': TextReplaceTool,
  'text-format': TextFormatTool,
  'text-stats': TextStatsTool,
  'csv': CsvTool,
  'qrcode': QrCodeTool,
  'color': ColorTool,
  'password': PasswordTool,
  'calculator': CalculatorTool,
  'img-base64': ImageBase64Tool,
  'unit': UnitConvertTool,
  'timestamp': TimestampTool,
  'date-calc': DateCalcTool,
  'countdown': CountdownTool,
  'lunar': LunarTool,
  'timezone': TimeZoneTool,
  'loan': LoanCalcTool,
  'income-tax': IncomeTaxTool,
  'labor-tax': LaborTaxTool,
  'exchange': ExchangeRateTool,
  'rmb-upper': RmbUpperTool,
  'check-date': CheckDateTool,
  'english-amount': EnglishAmountTool,
  'contract-pay': ContractPayTool,
  'social': SocialInsuranceTool,
  'sum': SumTool,
  'currency-list': CurrencyListTool,
}

const route = useRoute()
const router = useRouter()
const id = computed(() => route.params.id as string)
const tool = computed(() => tools.find(t => t.id === id.value))
const gradient = computed(() => (tool.value ? categoryOf(tool.value.category)?.gradient : undefined))
const impl = computed(() => registry[id.value])

const { has, toggle } = useFavorites()
const { add } = useRecent()

onMounted(() => {
  if (tool.value) add(tool.value.id)
})
</script>

<template>
  <div v-if="tool" class="tool-page">
    <div class="tool-head">
      <button class="icon-btn" @click="router.push('/')">
        <el-icon :size="16"><ArrowLeft /></el-icon>
      </button>
      <div class="tile" :style="{ background: gradient }">
        <el-icon :size="20" color="#fff"><component :is="tool.icon" /></el-icon>
      </div>
      <div>
        <h2>{{ tool.name }}</h2>
        <p>{{ tool.desc }}</p>
      </div>
      <button class="icon-btn fav" :class="{ on: has(tool.id) }" @click="toggle(tool.id)">
        <el-icon :size="18">
          <StarFilled v-if="has(tool.id)" />
          <Star v-else />
        </el-icon>
      </button>
    </div>

    <component :is="impl" />
  </div>
  <el-result v-else icon="error" title="工具不存在">
    <template #extra>
      <el-button type="primary" @click="router.push('/')">返回首页</el-button>
    </template>
  </el-result>
</template>

<style scoped>
.tool-page { max-width: 1080px; }
.tool-head { display: flex; align-items: center; gap: 14px; margin: 8px 0 20px; }
.tile {
  width: 42px;
  height: 42px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.tool-head h2 { font-size: 18px; }
.tool-head p { color: var(--muted); font-size: 13px; margin-top: 2px; }
.icon-btn {
  width: 38px;
  height: 38px;
  border-radius: 10px;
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
.fav { margin-left: auto; }
.fav.on { color: #f5a623; border-color: #f5a623; }
</style>
