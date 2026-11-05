<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { CopyDocument, Upload, Delete, Download } from '@element-plus/icons-vue'
import { useCopy } from '@/composables/useCopy'

const base64 = ref('')
const fileName = ref('')
const { copy } = useCopy()

function onFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.warning('图片超过 5MB，转 Base64 后体积会很大')
  }
  fileName.value = file.name
  const reader = new FileReader()
  reader.onload = () => { base64.value = String(reader.result) }
  reader.readAsDataURL(file)
}

const validDataUrl = () => /^data:image\/[\w.+-]+;base64,/.test(base64.value)

function downloadImage() {
  const m = base64.value.match(/^data:image\/([\w.+-]+);base64,/)
  const ext = m ? m[1].replace('jpeg', 'jpg') : 'png'
  const a = document.createElement('a')
  a.href = base64.value
  a.download = 'image.' + ext
  a.click()
}
</script>

<template>
  <div class="tool-grid">
    <div class="panel">
      <h3>图片 → Base64</h3>
      <label class="upload">
        <input type="file" accept="image/*" hidden @change="onFile" />
        <el-icon :size="28" color="var(--muted)"><Upload /></el-icon>
        <span>{{ fileName || '点击选择图片' }}</span>
      </label>
      <el-input
        v-model="base64"
        type="textarea"
        :rows="8"
        placeholder="Base64 结果（含 data: 前缀）；也可以直接粘贴 Base64 在右侧预览"
        style="margin-top: 12px"
      />
      <div class="actions">
        <el-button type="primary" :icon="CopyDocument" @click="copy(base64)">复制 Base64</el-button>
        <el-button :icon="Delete" @click="base64 = ''; fileName = ''">清空</el-button>
        <el-button v-if="validDataUrl()" :icon="Download" @click="downloadImage">下载图片</el-button>
      </div>
    </div>
    <div class="panel preview-panel">
      <h3>预览</h3>
      <img v-if="validDataUrl()" :src="base64" alt="预览" class="preview" />
      <el-empty v-else description="选择图片或粘贴合法的 data:image Base64" :image-size="80" />
    </div>
  </div>
</template>

<style scoped>
.tool-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 1.5px dashed var(--border);
  border-radius: 12px;
  padding: 28px;
  cursor: pointer;
  color: var(--muted);
  font-size: 13px;
  transition: border-color 0.15s ease;
}
.upload:hover { border-color: var(--primary); color: var(--primary); }
.actions { display: flex; gap: 10px; margin-top: 12px; }
.preview { max-width: 100%; max-height: 380px; border-radius: 10px; border: 1px solid var(--border); }
@media (max-width: 900px) {
  .tool-grid { grid-template-columns: 1fr; }
}
</style>
