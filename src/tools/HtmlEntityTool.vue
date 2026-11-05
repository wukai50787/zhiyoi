<script setup lang="ts">
import CodecPanel from '@/components/CodecPanel.vue'
import { htmlEscape, htmlUnescape } from '@/utils/hexhtml'
</script>

<template>
  <CodecPanel
    :encode="htmlEscape"
    :decode="htmlUnescape" :auto-detect="(s: string) => /&[a-zA-Z#0-9]+;/.test(s) ? 'de' : 'en'" example='<div class="demo">你好 & 世界</div>'
    encode-label="转义 ↓"
    decode-label="反转义 ↑"
    input-placeholder="输入 HTML 文本或实体转义序列"
  />
</template>
