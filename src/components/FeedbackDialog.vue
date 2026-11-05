<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { CopyDocument } from '@element-plus/icons-vue'
import { feedbackVisible } from '@/composables/useFeedback'
import { useCopy } from '@/composables/useCopy'

// 反馈接口地址：留空表示同源请求（由 Nginx 将 /white/ 反代到后端服务）
// 如改用独立 API 域名，填完整地址（必须 HTTPS，结尾不要带 /）
const FEEDBACK_API_URL = ''
// 接口不可用时的兜底联系方式
const FEEDBACK_EMAIL = 'xwutxcn@foxmail.com'

const TYPE_OPTIONS = [
  { value: 'suggest', label: '功能建议' },
  { value: 'bug', label: '问题反馈' },
  { value: 'other', label: '其他' },
]
const TYPE_LABELS: Record<string, string> = {
  suggest: '功能建议',
  bug: '问题反馈',
  other: '其他',
}
// mailto 链接过长会被部分客户端截断，内容限制在 1500 字以内
const MAX_CONTENT = 1500

const type = ref('suggest')
const content = ref('')
const contact = ref('')
const submitting = ref(false)
const { copy } = useCopy()

function buildBody() {
  return [
    '反馈类型：' + TYPE_LABELS[type.value] + '。',
    '',
    '反馈内容：',
    content.value.trim().slice(0, MAX_CONTENT) + '。',
    '',
    '联系方式：' + (contact.value.trim() || '未填写') + '。',
    '',
    '—— 自动附带信息 ——',
    '时间：' + new Date().toLocaleString('zh-CN'),
  ].join('\n')
}

function fallbackToMail() {
  const subject = '【cy-tools 反馈】' + TYPE_LABELS[type.value]
  window.location.href =
    'mailto:' + FEEDBACK_EMAIL +
    '?subject=' + encodeURIComponent(subject) +
    '&body=' + encodeURIComponent(buildBody())
  ElMessage.info('接口不可用，已调起邮件客户端')
}

async function handleSend() {
  if (!content.value.trim() || submitting.value) return
  submitting.value = true
  try {
    const res = await fetch(FEEDBACK_API_URL + '/white/feedback/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // 后端 FeedbackBo 字段为大写开头（FeedbackTitle / FeedbackContent / Nickname），
      // 小写键名会绑定为 null 触发 NotBlank 校验失败；两种键名都发以兼容
      body: JSON.stringify({
        FeedbackTitle: TYPE_LABELS[type.value],
        FeedbackContent: buildBody(),
        Nickname: contact.value.trim() || undefined,
        feedbackTitle: TYPE_LABELS[type.value],
        feedbackContent: buildBody(),
        nickname: contact.value.trim() || undefined,
      }),
    })
    const json = await res.json().catch(() => null)
    if (!res.ok || (json && json.code !== undefined && json.code !== 200)) {
      throw new Error(json?.msg || 'HTTP ' + res.status)
    }
    ElMessage.success('反馈提交成功，感谢你的建议！')
    content.value = ''
    contact.value = ''
    feedbackVisible.value = false
  } catch {
    fallbackToMail()
  } finally {
    submitting.value = false
  }
}

function copyEmail() {
  copy(FEEDBACK_EMAIL, '邮箱地址已复制')
}
</script>

<template>
  <el-dialog v-model="feedbackVisible" title="意见反馈" width="440px">
    <el-form label-position="top">
      <el-form-item label="反馈类型">
        <el-select v-model="type" style="width: 100%">
          <el-option v-for="t in TYPE_OPTIONS" :key="t.value" :label="t.label" :value="t.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="反馈内容">
        <el-input
          v-model="content"
          type="textarea"
          :rows="5"
          :maxlength="MAX_CONTENT"
          show-word-limit
          placeholder="描述你的建议或遇到的问题…"
        />
      </el-form-item>
      <el-form-item label="联系方式（选填）">
        <el-input v-model="contact" placeholder="邮箱 / 微信，方便回复你" />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-foot">
        <span class="mail-hint">
          提交失败会自动调起邮件，或手动发送至
          <code>{{ FEEDBACK_EMAIL }}</code>
          <el-button size="small" text type="primary" :icon="CopyDocument" @click="copyEmail">复制</el-button>
        </span>
        <div class="btns">
          <el-button @click="feedbackVisible = false">取消</el-button>
          <el-button
            type="primary"
            :disabled="!content.trim()"
            :loading="submitting"
            @click="handleSend"
          >
            {{ submitting ? '提交中…' : '提交反馈' }}
          </el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.dialog-foot { display: flex; flex-direction: column; gap: 12px; }
.mail-hint { font-size: 12px; color: var(--muted); display: flex; align-items: center; flex-wrap: wrap; gap: 2px; }
.mail-hint code { font-family: Consolas, monospace; }
.btns { display: flex; justify-content: flex-end; gap: 10px; }
</style>
