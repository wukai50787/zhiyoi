<script setup lang="ts">
import CodecPanel from '@/components/CodecPanel.vue'
import { unicodeEncode, unicodeDecode } from '@/utils/encode'
</script>

<template>
  <CodecPanel
    :encode="unicodeEncode"
    :decode="unicodeDecode" :auto-detect="(s: string) => /\\u[0-9a-fA-F]{4}/.test(s) ? 'de' : 'en'" example="你好，工具箱 Toolbox"
    encode-label="转 Unicode ↓"
    decode-label="转中文 ↑"
    input-placeholder="输入中文或 \uXXXX 形式的 Unicode"
  />
</template>
