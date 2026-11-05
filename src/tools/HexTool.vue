<script setup lang="ts">
import CodecPanel from '@/components/CodecPanel.vue'
import { hexEncode, hexDecode } from '@/utils/hexhtml'
</script>

<template>
  <CodecPanel
    :encode="hexEncode"
    :decode="hexDecode" :auto-detect="(s: string) => /^(\s*[0-9a-fA-F]{2})+\s*$/.test(s) ? 'de' : 'en'" example="Hello 你好 123"
    show-uppercase
    encode-label="转 Hex ↓"
    decode-label="Hex 还原 ↑"
    input-placeholder="输入文本或十六进制字符串"
  />
</template>
