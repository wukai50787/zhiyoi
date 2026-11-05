<script setup lang="ts">
import CodecPanel from '@/components/CodecPanel.vue'
import { urlEncode, urlDecode } from '@/utils/encode'
</script>

<template>
  <CodecPanel :encode="urlEncode" :decode="urlDecode" :auto-detect="(s: string) => /%[0-9A-Fa-f]{2}/.test(s) ? 'de' : 'en'" example="https://例子.com/搜索?q=你好&lang=中文" input-placeholder="输入要编码 / 解码的 URL 文本" />
</template>
