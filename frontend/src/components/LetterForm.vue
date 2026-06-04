<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { submitLetter } from '@/api'

const emit = defineEmits<{
  success: [{ id: number; token: string; letter_url: string }]
}>()

const form = reactive({
  recipient_email: '',
  sender_name: '',
  content: '',
  send_at: '',
})

const loading = ref(false)
const errors = ref<Record<string, string>>({})
const typewriterMode = ref(false)
const charIndex = ref(0)
const previewText = ref('')
let typewriterTimer: ReturnType<typeof setInterval> | null = null

/* ── 字符计数 ── */
const contentLength = computed(() => form.content.length)
const contentProgress = computed(() => Math.min((contentLength.value / 2000) * 100, 100))
const isNearLimit = computed(() => contentLength.value > 1800)

/* ── 时间轴 ── */
const minDate = computed(() => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(0, 0, 0, 0)
  return d.toISOString().slice(0, 16)
})

const timelinePosition = computed(() => {
  if (!form.send_at) return 0
  const now = Date.now()
  const target = new Date(form.send_at).getTime()
  const maxFuture = now + 365 * 24 * 60 * 60 * 1000 // 1 year max
  const ratio = Math.min((target - now) / (maxFuture - now), 1)
  return Math.max(ratio, 0) * 100
})

const timelineLabel = computed(() => {
  if (!form.send_at) return '选择日期'
  const days = Math.round((new Date(form.send_at).getTime() - Date.now()) / (24 * 60 * 60 * 1000))
  if (days <= 1) return '明天'
  if (days < 30) return `${days} 天后`
  if (days < 365) return `${Math.round(days / 30)} 个月后`
  return `${Math.round(days / 365)} 年后`
})

/* ── 打字机效果 ── */
function toggleTypewriter() {
  typewriterMode.value = !typewriterMode.value
  if (typewriterMode.value && form.content) {
    startTypewriter()
  } else {
    stopTypewriter()
    previewText.value = form.content
  }
}

function startTypewriter() {
  stopTypewriter()
  charIndex.value = 0
  previewText.value = ''
  const text = form.content
  if (!text) return

  typewriterTimer = setInterval(() => {
    if (charIndex.value < text.length) {
      charIndex.value++
      previewText.value = text.substring(0, charIndex.value)
    } else {
      stopTypewriter()
    }
  }, 30 + Math.random() * 40) // 30-70ms per char = realistic typewriter speed
}

function stopTypewriter() {
  if (typewriterTimer) {
    clearInterval(typewriterTimer)
    typewriterTimer = null
  }
}

watch(() => form.content, (val) => {
  if (typewriterMode.value) {
    startTypewriter()
  } else {
    previewText.value = val
  }
})

/* ── 验证 ── */
function clearError(field: string) {
  if (errors.value[field]) {
    delete errors.value[field]
  }
}

function validate(): boolean {
  const errs: Record<string, string> = {}

  if (!form.recipient_email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.recipient_email)) {
    errs.recipient_email = '请输入有效的邮箱地址'
  }

  if (!form.content || form.content.length < 10) {
    errs.content = '信件内容至少需要 10 个字符'
  }

  if (form.content.length > 2000) {
    errs.content = '信件内容不能超过 2000 个字符'
  }

  if (!form.send_at) {
    errs.send_at = '请选择一个未来的时间'
  }

  errors.value = errs
  return Object.keys(errs).length === 0
}

/* ── 提交 ── */
async function handleSubmit() {
  if (!validate()) return

  loading.value = true
  try {
    const res = await submitLetter({
      recipient_email: form.recipient_email,
      sender_name: form.sender_name || undefined,
      content: form.content,
      send_at: form.send_at + ':00',
    })

    const data = res.data.data
    emit('success', data)
    form.recipient_email = ''
    form.sender_name = ''
    form.content = ''
    form.send_at = ''
    previewText.value = ''
    charIndex.value = 0
  } catch {
    errors.value['_general'] = '投递失败，请稍后重试'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="form">
    <!-- 收件邮箱 -->
    <div class="field" :class="{ 'field-error': errors.recipient_email }">
      <label class="label">
        <span class="label-icon">📧</span>
        收件邮箱 <span class="required">*</span>
      </label>
      <div class="input-wrap">
        <input
          v-model="form.recipient_email"
          type="email"
          placeholder="收件人的邮箱地址"
          class="input"
          @input="clearError('recipient_email')"
        />
      </div>
      <Transition name="slide-up">
        <p v-if="errors.recipient_email" class="field-msg field-msg-error">
          {{ errors.recipient_email }}
        </p>
      </Transition>
    </div>

    <!-- 寄信人 -->
    <div class="field">
      <label class="label">
        <span class="label-icon">✍</span>
        寄信人
      </label>
      <div class="input-wrap">
        <input
          v-model="form.sender_name"
          type="text"
          placeholder="你的名字（选填）"
          class="input"
        />
      </div>
    </div>

    <!-- 信件内容 -->
    <div class="field" :class="{ 'field-error': errors.content }">
      <div class="label-row">
        <label class="label">
          <span class="label-icon">📝</span>
          信件内容 <span class="required">*</span>
        </label>
        <button
          type="button"
          class="typewriter-toggle"
          :class="{ active: typewriterMode }"
          @click="toggleTypewriter"
          title="打字机模式"
        >
          <span class="typewriter-icon">⌨</span>
          <span class="typewriter-label">打字机</span>
        </button>
      </div>

      <!-- 信纸区域 -->
      <div class="paper-wrap" :class="{ 'paper-typewriter': typewriterMode }">
        <!-- 打字机模式下显示渲染文本 -->
        <div v-if="typewriterMode && previewText" class="paper-render">
          {{ previewText }}
          <span class="typewriter-cursor" :class="{ blink: charIndex >= form.content.length }">_</span>
        </div>

        <!-- 输入框（打字机模式下隐藏但保留值） -->
        <textarea
          v-model="form.content"
          :placeholder="typewriterMode ? '' : '嗨，未来的自己……\n\n写下你想说的话...'"
          class="textarea"
          :class="{ 'textarea-hidden': typewriterMode }"
          rows="6"
          @input="clearError('content')"
        ></textarea>

        <!-- 进度环 + 字符计数 -->
        <div class="paper-footer">
          <div class="char-ring" :class="{ 'char-ring-warn': isNearLimit }">
            <svg viewBox="0 0 36 36" class="char-ring-svg">
              <circle
                cx="18" cy="18" r="15"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                class="char-ring-bg"
              />
              <circle
                cx="18" cy="18" r="15"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                :stroke-dasharray="94.2"
                :stroke-dashoffset="94.2 - (contentProgress / 100) * 94.2"
                stroke-linecap="round"
                class="char-ring-fill"
              />
            </svg>
            <span class="char-ring-text">{{ contentLength }}</span>
          </div>
          <span class="char-label">/ 2000</span>
        </div>
      </div>

      <Transition name="slide-up">
        <p v-if="errors.content" class="field-msg field-msg-error">
          {{ errors.content }}
        </p>
      </Transition>
    </div>

    <!-- 发送时间 — 时间轴滑块 -->
    <div class="field" :class="{ 'field-error': errors.send_at }">
      <label class="label">
        <span class="label-icon">⏳</span>
        发送时间 <span class="required">*</span>
      </label>

      <!-- 自定义时间轴 -->
      <div class="timeline-picker">
        <div class="timeline-track">
          <div class="timeline-fill" :style="{ width: timelinePosition + '%' }"></div>
          <div
            class="timeline-thumb"
            :style="{ left: timelinePosition + '%' }"
          ></div>
          <div class="timeline-mark timeline-mark-now">现在</div>
          <div class="timeline-mark timeline-mark-3m">3月</div>
          <div class="timeline-mark timeline-mark-6m">6月</div>
          <div class="timeline-mark timeline-mark-1y">1年</div>
        </div>
        <div class="timeline-info">
          <span class="timeline-label">{{ timelineLabel }}</span>
        </div>
      </div>

      <!-- 原生日期选择器 -->
      <div class="input-wrap">
        <input
          v-model="form.send_at"
          type="datetime-local"
          :min="minDate"
          class="input input-date"
          @input="clearError('send_at')"
        />
      </div>

      <Transition name="slide-up">
        <p v-if="errors.send_at" class="field-msg field-msg-error">
          {{ errors.send_at }}
        </p>
      </Transition>
    </div>

    <!-- 通用错误 -->
    <Transition name="slide-up">
      <p v-if="errors._general" class="general-error">
        <span class="error-icon-inline">!</span>
        {{ errors._general }}
      </p>
    </Transition>

    <!-- 提交按钮 -->
    <button
      type="submit"
      class="submit-btn btn-shine"
      :class="{ 'submit-btn-loading': loading }"
      :disabled="loading"
    >
      <span v-if="loading" class="submit-text">
        <span class="hourglass">
          <span class="hourglass-top"></span>
          <span class="hourglass-bottom"></span>
        </span>
        投递中...
      </span>
      <span v-else class="submit-text">
        <span class="submit-icon">✉</span>
        封存并投递
      </span>
    </button>
  </form>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 1.4rem;
}

/* ── 字段 ── */
.field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.label {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--color-text-secondary);
}

.label-icon {
  font-size: 0.85rem;
}

.required {
  color: var(--color-danger);
}

.label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* ── 输入框 ── */
.input-wrap {
  position: relative;
}

.input {
  width: 100%;
  padding: 0.8rem 1rem;
  background: var(--color-input-bg);
  border: 1.5px solid var(--color-input-border);
  border-radius: var(--radius-sm);
  font-size: 0.9375rem;
  color: var(--color-text);
  outline: none;
  transition: all var(--transition);
  font-family: var(--font-ui);
}

.input:focus {
  border-color: var(--color-input-border-focus);
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 0 0 4px rgba(200, 147, 95, 0.08);
  transform: translateY(-1px);
}

html.dark .input:focus {
  background: rgba(255, 255, 255, 0.06);
}

.input::placeholder {
  color: var(--color-text-light);
}

.field-error .input {
  border-color: var(--color-danger);
}

.input-date {
  cursor: pointer;
}

/* ── 打字机切换按钮 ── */
.typewriter-toggle {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.3rem 0.7rem;
  background: rgba(200, 147, 95, 0.06);
  border: 1px solid rgba(200, 147, 95, 0.12);
  border-radius: 100px;
  cursor: pointer;
  font-size: 0.7rem;
  font-family: var(--font-ui);
  color: var(--color-text-secondary);
  transition: all var(--transition);
}

.typewriter-toggle:hover {
  background: rgba(200, 147, 95, 0.12);
  border-color: rgba(200, 147, 95, 0.25);
}

.typewriter-toggle.active {
  background: var(--color-accent);
  border-color: var(--color-accent);
  color: #fff;
}

.typewriter-icon {
  font-size: 0.75rem;
}

.typewriter-label {
  font-weight: 500;
}

/* ── 信纸区域 ── */
.paper-wrap {
  position: relative;
  background:
    repeating-linear-gradient(
      transparent,
      transparent 30px,
      rgba(200, 147, 95, 0.08) 30px,
      rgba(200, 147, 95, 0.08) 31px
    ),
    linear-gradient(180deg, #fdfaf7 0%, #f8f3ec 100%);
  border: 1.5px solid var(--color-input-border);
  border-radius: var(--radius-sm);
  overflow: hidden;
  transition: all var(--transition);
}

html.dark .paper-wrap {
  background:
    repeating-linear-gradient(
      transparent,
      transparent 30px,
      rgba(200, 147, 95, 0.06) 30px,
      rgba(200, 147, 95, 0.06) 31px
    ),
    linear-gradient(180deg, rgba(20, 20, 40, 0.5) 0%, rgba(15, 15, 35, 0.5) 100%);
}

.paper-typewriter {
  border-color: var(--color-input-border-focus);
  box-shadow: 0 0 0 4px rgba(200, 147, 95, 0.06);
}

.paper-render {
  min-height: 140px;
  padding: 1rem 1.2rem;
  font-family: var(--font-mono);
  font-size: 0.95rem;
  line-height: 1.9;
  color: var(--color-text);
  white-space: pre-wrap;
  word-wrap: break-word;
}

.typewriter-cursor {
  display: inline;
  color: var(--color-accent);
  font-weight: 300;
}

.typewriter-cursor.blink {
  animation: cursor-blink 1s step-end infinite;
}

.textarea {
  width: 100%;
  padding: 1rem 1.2rem;
  padding-bottom: 2.8rem;
  background: transparent;
  border: none;
  font-size: 0.9375rem;
  color: var(--color-text);
  outline: none;
  font-family: var(--font-body);
  line-height: 1.9;
  resize: vertical;
  min-height: 140px;
}

.textarea-hidden {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  height: 0;
  min-height: 0;
  padding: 0;
}

.textarea::placeholder {
  color: var(--color-text-light);
  font-style: italic;
}

/* 字符计数底栏 */
.paper-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.3rem;
  padding: 0.5rem 1rem;
  border-top: 1px solid rgba(200, 147, 95, 0.08);
}

.char-ring {
  position: relative;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.char-ring-svg {
  position: absolute;
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.char-ring-bg {
  color: rgba(200, 147, 95, 0.1);
}

.char-ring-fill {
  color: var(--color-accent);
  transition: stroke-dashoffset 0.3s ease;
}

.char-ring-warn .char-ring-fill {
  color: var(--color-danger);
}

.char-ring-text {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--color-text-secondary);
  font-weight: 600;
}

.char-label {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--color-text-light);
}

/* ── 时间轴选择器 ── */
.timeline-picker {
  margin-bottom: 0.5rem;
}

.timeline-track {
  position: relative;
  height: 4px;
  background: rgba(200, 147, 95, 0.1);
  border-radius: 2px;
  margin: 1.5rem 0 0.3rem;
}

.timeline-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--color-accent), #d4a574);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.timeline-thumb {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 14px;
  height: 14px;
  background: var(--color-accent);
  border: 2px solid #fff;
  border-radius: 50%;
  box-shadow: 0 0 8px rgba(200, 147, 95, 0.4);
  transition: left 0.3s ease;
}

html.dark .timeline-thumb {
  border-color: var(--color-bg);
}

.timeline-mark {
  position: absolute;
  top: -18px;
  transform: translateX(-50%);
  font-family: var(--font-mono);
  font-size: 0.6rem;
  color: var(--color-text-light);
  white-space: nowrap;
}

.timeline-mark-now { left: 0%; }
.timeline-mark-3m  { left: 25%; }
.timeline-mark-6m  { left: 50%; }
.timeline-mark-1y  { left: 100%; }

.timeline-info {
  display: flex;
  justify-content: flex-end;
}

.timeline-label {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--color-accent);
  font-weight: 600;
}

/* ── 错误提示 ── */
.field-msg {
  font-family: var(--font-ui);
  font-size: 0.75rem;
  margin-top: 0.15rem;
}

.field-msg-error {
  color: var(--color-danger);
}

.general-error {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  color: var(--color-danger);
  padding: 0.6rem 1rem;
  background: var(--color-danger-light);
  border-radius: var(--radius-xs);
}

.error-icon-inline {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-danger);
  color: #fff;
  border-radius: 50%;
  font-size: 0.65rem;
  font-weight: 700;
  flex-shrink: 0;
}

/* ── 提交按钮 ── */
.submit-btn {
  width: 100%;
  padding: 1rem 1.5rem;
  background: linear-gradient(135deg, var(--color-accent) 0%, #d4a574 100%);
  color: #fff;
  border: none;
  border-radius: var(--radius-sm);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-spring);
  font-family: var(--font-ui);
  letter-spacing: 0.04em;
  margin-top: 0.5rem;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 8px 32px rgba(200, 147, 95, 0.4);
}

.submit-btn:active:not(:disabled) {
  transform: translateY(-1px) scale(0.98);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.submit-btn-loading {
  background: linear-gradient(135deg, var(--color-accent) 0%, #d4a574 100%);
}

.submit-text {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  position: relative;
  z-index: 1;
}

.submit-icon {
  font-size: 1.1rem;
}

/* 沙漏加载动画 */
.hourglass {
  display: inline-block;
  width: 18px;
  height: 18px;
  position: relative;
  animation: hourglass-flip 2s ease-in-out infinite;
}

.hourglass-top,
.hourglass-bottom {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
}

.hourglass-top {
  top: 0;
  border-top: 8px solid #fff;
  opacity: 0.3;
}

.hourglass-bottom {
  bottom: 0;
  border-bottom: 8px solid #fff;
}
</style>
