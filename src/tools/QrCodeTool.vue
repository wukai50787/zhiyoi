<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue'
import QRCode from 'qrcode'
import { ElMessage } from 'element-plus'
import { Download } from '@element-plus/icons-vue'

type QrType = 'text' | 'url' | 'email' | 'phone' | 'wifi' | 'vcard'
type EcLevel = 'L' | 'M' | 'Q' | 'H'

const TYPE_TABS: { id: QrType; name: string }[] = [
  { id: 'text', name: '文本' },
  { id: 'url', name: '网址' },
  { id: 'email', name: '邮件' },
  { id: 'phone', name: '电话' },
  { id: 'wifi', name: 'WiFi' },
  { id: 'vcard', name: '名片' },
]

const type = ref<QrType>('text')
const text = ref('')
const url = ref('')
const email = ref({ to: '', subject: '', body: '' })
const phone = ref('')
const wifi = ref({ ssid: '', password: '', encryption: 'WPA', hidden: false })
const vcard = ref({ name: '', phone: '', email: '', org: '', title: '', url: '' })

// 外观
const size = ref(256)
const margin = ref(2)
const ecLevel = ref<EcLevel>('M')

const dataUrl = ref('')

// WiFi / vCard 特殊字符转义
const escapeWifi = (s: string) => s.replace(/([\\;,:"'])/g, '\\$1')

const content = computed(() => {
  switch (type.value) {
    case 'text':
      return text.value.trim()
    case 'url': {
      const u = url.value.trim()
      if (!u) return ''
      return /^https?:\/\//i.test(u) ? u : 'https://' + u
    }
    case 'email': {
      const to = email.value.to.trim()
      if (!to) return ''
      const qs = [
        email.value.subject.trim() ? 'subject=' + encodeURIComponent(email.value.subject.trim()) : '',
        email.value.body.trim() ? 'body=' + encodeURIComponent(email.value.body.trim()) : '',
      ].filter(Boolean).join('&')
      return 'mailto:' + to + (qs ? '?' + qs : '')
    }
    case 'phone':
      return phone.value.trim() ? 'tel:' + phone.value.trim() : ''
    case 'wifi': {
      if (!wifi.value.ssid.trim()) return ''
      let s = 'WIFI:T:' + wifi.value.encryption + ';S:' + escapeWifi(wifi.value.ssid.trim()) + ';'
      if (wifi.value.encryption !== 'nopass' && wifi.value.password) {
        s += 'P:' + escapeWifi(wifi.value.password) + ';'
      }
      if (wifi.value.hidden) s += 'H:true;'
      return s + ';'
    }
    case 'vcard': {
      const v = vcard.value
      if (!v.name.trim()) return ''
      const lines = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + v.name.trim()]
      if (v.phone) lines.push('TEL:' + v.phone.trim())
      if (v.email) lines.push('EMAIL:' + v.email.trim())
      if (v.org) lines.push('ORG:' + v.org.trim())
      if (v.title) lines.push('TITLE:' + v.title.trim())
      if (v.url) lines.push('URL:' + v.url.trim())
      lines.push('END:VCARD')
      return lines.join('\n')
    }
  }
})

// 内容或外观变化时实时重新生成（防抖 300ms）
let debounceTimer: ReturnType<typeof setTimeout> | undefined
onUnmounted(() => clearTimeout(debounceTimer))
watch([content, size, margin, ecLevel], () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(async () => {
    if (!content.value) {
      dataUrl.value = ''
      return
    }
    try {
      dataUrl.value = await QRCode.toDataURL(content.value, {
        width: size.value,
        margin: margin.value,
        errorCorrectionLevel: ecLevel.value,
      })
    } catch {
      ElMessage.error('生成失败：内容可能过长')
    }
  }, 300)
}, { immediate: true })

function download() {
  const a = document.createElement('a')
  a.href = dataUrl.value
  a.download = 'qrcode.png'
  a.click()
}
</script>

<template>
  <div class="tool-grid">
    <div class="panel">
      <div class="type-tabs">
        <button
          v-for="t in TYPE_TABS"
          :key="t.id"
          class="chip"
          :class="{ active: type === t.id }"
          @click="type = t.id"
        >
          {{ t.name }}
        </button>
      </div>

      <el-input v-if="type === 'text'" v-model="text" type="textarea" :rows="5" placeholder="输入任意文本内容…" />
      <el-input v-else-if="type === 'url'" v-model="url" placeholder="example.com 或 https://example.com" />
      <template v-else-if="type === 'email'">
        <el-input v-model="email.to" placeholder="收件人 someone@example.com" />
        <el-input v-model="email.subject" placeholder="主题（选填）" style="margin-top: 10px" />
        <el-input v-model="email.body" type="textarea" :rows="3" placeholder="正文（选填）" style="margin-top: 10px" />
      </template>
      <el-input v-else-if="type === 'phone'" v-model="phone" placeholder="+86 138 0000 0000" />
      <template v-else-if="type === 'wifi'">
        <el-input v-model="wifi.ssid" placeholder="网络名称（SSID）" />
        <div class="inline-row" style="margin-top: 10px">
          <el-select v-model="wifi.encryption" style="width: 130px">
            <el-option label="WPA/WPA2" value="WPA" />
            <el-option label="WEP" value="WEP" />
            <el-option label="无密码" value="nopass" />
          </el-select>
          <el-input v-if="wifi.encryption !== 'nopass'" v-model="wifi.password" placeholder="WiFi 密码" show-password style="flex: 1" />
        </div>
        <el-checkbox v-model="wifi.hidden" style="margin-top: 10px">隐藏网络</el-checkbox>
      </template>
      <template v-else>
        <el-input v-model="vcard.name" placeholder="姓名 *" />
        <el-input v-model="vcard.phone" placeholder="电话" style="margin-top: 10px" />
        <el-input v-model="vcard.email" placeholder="邮箱" style="margin-top: 10px" />
        <el-input v-model="vcard.org" placeholder="公司" style="margin-top: 10px" />
        <el-input v-model="vcard.title" placeholder="职位" style="margin-top: 10px" />
        <el-input v-model="vcard.url" placeholder="网址" style="margin-top: 10px" />
      </template>

      <el-divider />
      <div class="opt-row">
        <span class="label">尺寸 {{ size }}px</span>
        <el-slider v-model="size" :min="128" :max="512" :step="32" style="flex: 1" />
      </div>
      <div class="opt-row">
        <span class="label">容错率</span>
        <el-radio-group v-model="ecLevel" size="small">
          <el-radio-button value="L">L 7%</el-radio-button>
          <el-radio-button value="M">M 15%</el-radio-button>
          <el-radio-button value="Q">Q 25%</el-radio-button>
          <el-radio-button value="H">H 30%</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <div class="panel qr-panel">
      <template v-if="dataUrl">
        <img :src="dataUrl" alt="二维码" class="qr-img" />
        <el-button type="primary" :icon="Download" @click="download">下载 PNG</el-button>
      </template>
      <el-empty v-else description="填写内容后自动生成二维码" :image-size="80" />
    </div>
  </div>
</template>

<style scoped>
.tool-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 16px; }
.type-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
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
.inline-row { display: flex; gap: 10px; }
.opt-row { display: flex; align-items: center; gap: 14px; margin-top: 4px; }
.label { font-size: 13px; color: var(--muted); white-space: nowrap; }
.qr-panel { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; min-height: 340px; }
.qr-img { border-radius: 10px; border: 1px solid var(--border); max-width: 100%; }
@media (max-width: 900px) {
  .tool-grid { grid-template-columns: 1fr; }
}
</style>
