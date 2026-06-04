<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { getLetterDetail } from '@/api'
import type { LetterItem } from './LetterTable.vue'

const visible = ref(false)
const letter = ref<LetterItem | null>(null)
const loading = ref(false)
const error = ref('')
const modalReady = ref(false)

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${d.getFullYear()} 年 ${pad(d.getMonth() + 1)} 月 ${pad(d.getDate())} 日 ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function timeUntil(dateStr: string): string {
  const target = new Date(dateStr).getTime()
  const now = Date.now()
  const diff = target - now
  if (diff <= 0) return '已抵达'
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  if (days > 0) return `${days} 天 ${hours} 小时后`
  return `${hours} 小时后`
}

async function open(id: number) {
  visible.value = true
  modalReady.value = false
  loading.value = true
  error.value = ''
  try {
    const res = await getLetterDetail(id)
    letter.value = res.data.data
    await nextTick()
    // 延迟一点让入场动画播放
    setTimeout(() => { modalReady.value = true }, 50)
  } catch {
    error.value = '加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

function close() {
  modalReady.value = false
  setTimeout(() => {
    visible.value = false
    letter.value = null
  }, 200)
}

defineExpose({ open })
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="visible" class="overlay" @click.self="close">
        <Transition name="nebula" appear>
          <div v-if="visible" class="modal" :class="{ 'modal-ready': modalReady }">
            <!-- 关闭按钮 -->
            <button class="close-btn" @click="close">
              <span>✕</span>
            </button>

            <!-- 加载态 -->
            <div v-if="loading" class="modal-loading">
              <div class="cosmic-loader">
                <span class="loader-core">✦</span>
                <span class="loader-ring"></span>
              </div>
              <p class="loader-text">调取档案...</p>
            </div>

            <!-- 错误态 -->
            <div v-else-if="error" class="modal-error">
              <span class="error-icon">!</span>
              <p>{{ error }}</p>
            </div>

            <!-- 内容 -->
            <template v-else-if="letter">
              <div class="modal-header">
                <div class="modal-orb">
                  <span class="orb-letter">✉</span>
                </div>
                <h2 class="modal-title">
                  {{ letter.sender_name || '匿名' }}
                  <span class="modal-title-sub">的信件</span>
                </h2>
                <div class="modal-timeline">
                  <span class="tl-dot"></span>
                  <span class="tl-line"></span>
                  <span class="tl-dot"></span>
                </div>
              </div>

              <div class="modal-meta">
                <div class="meta-row">
                  <span class="meta-label">收件人</span>
                  <span class="meta-value meta-email">{{ letter.recipient_email }}</span>
                </div>
                <div class="meta-row">
                  <span class="meta-label">预定发送</span>
                  <span class="meta-value">{{ formatDate(letter.send_at) }}</span>
                </div>
                <div class="meta-row">
                  <span class="meta-label">距到达</span>
                  <span class="meta-value meta-countdown">{{ timeUntil(letter.send_at) }}</span>
                </div>
                <div class="meta-row">
                  <span class="meta-label">创建时间</span>
                  <span class="meta-value">{{ formatDate(letter.created_at) }}</span>
                </div>
                <div class="meta-row">
                  <span class="meta-label">状态</span>
                  <span class="status-badge" :class="letter.is_sent ? 'status-sent' : 'status-pending'">
                    <span class="status-dot"></span>
                    {{ letter.is_sent ? '已抵达' : '待启程' }}
                  </span>
                </div>
              </div>

              <div class="modal-body">
                <h3 class="body-label">
                  <span class="body-label-line"></span>
                  信件内容
                </h3>
                <div class="body-content">{{ letter.content }}</div>
              </div>
            </template>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* ═══════ 遮罩 ═══════ */
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 1.5rem;
}

/* ═══════ 模态框 — 星云展开 ═══════ */
.nebula-enter-active {
  transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.nebula-leave-active {
  transition: all 0.3s ease;
}

.nebula-enter-from {
  opacity: 0;
  transform: scale(0.8) translateY(30px);
  filter: blur(8px);
}

.nebula-leave-to {
  opacity: 0;
  transform: scale(0.9) translateY(10px);
}

.modal {
  background: linear-gradient(180deg, rgba(20, 20, 45, 0.98) 0%, rgba(15, 15, 35, 0.98) 100%);
  backdrop-filter: blur(30px);
  border: 1px solid rgba(200, 147, 95, 0.12);
  border-radius: 24px;
  width: 100%;
  max-width: 520px;
  max-height: 85vh;
  overflow-y: auto;
  position: relative;
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.4),
    0 0 0 1px rgba(200, 147, 95, 0.05);
  transition: box-shadow 0.5s ease;
}

.modal-ready {
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.4),
    0 0 40px rgba(200, 147, 95, 0.08),
    0 0 0 1px rgba(200, 147, 95, 0.1);
}

/* 关闭按钮 */
.close-btn {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 50%;
  color: rgba(255, 255, 255, 0.3);
  font-size: 0.8rem;
  cursor: pointer;
  transition: all var(--transition);
  z-index: 1;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.7);
  transform: rotate(90deg);
}

/* 加载 */
.modal-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 5rem 2rem;
  gap: 1rem;
}

.cosmic-loader {
  position: relative;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.loader-core {
  font-size: 1.2rem;
  color: var(--color-gold);
  animation: pulse-soft 2s ease-in-out infinite;
}

.loader-ring {
  position: absolute;
  inset: 2px;
  border-radius: 50%;
  border: 1.5px solid rgba(200, 147, 95, 0.2);
  animation: spin 3s linear infinite;
}

.loader-text {
  font-family: var(--font-ui);
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.2);
  letter-spacing: 0.06em;
}

/* 错误 */
.modal-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 4rem 2rem;
  color: var(--color-danger);
  font-family: var(--font-ui);
  font-size: 0.9rem;
}

.error-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-danger-light);
  color: var(--color-danger);
  border-radius: 50%;
  font-size: 1.1rem;
  font-weight: 700;
}

/* 头部 */
.modal-header {
  text-align: center;
  padding: 2.5rem 2rem 1.25rem;
}

.modal-orb {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(200, 147, 95, 0.06);
  border: 1px solid rgba(200, 147, 95, 0.15);
  margin-bottom: 0.85rem;
}

.orb-letter {
  font-size: 1.3rem;
  filter: drop-shadow(0 0 8px rgba(200, 147, 95, 0.3));
}

.modal-title {
  font-family: var(--font-display);
  font-size: 1.3rem;
  font-weight: 600;
  color: #e8d5c4;
  letter-spacing: 0.04em;
}

.modal-title-sub {
  font-weight: 400;
  opacity: 0.5;
}

.modal-timeline {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
  margin-top: 0.75rem;
}

.tl-dot {
  width: 4px;
  height: 4px;
  background: var(--color-gold);
  border-radius: 50%;
  opacity: 0.4;
}

.tl-line {
  width: 30px;
  height: 1px;
  background: linear-gradient(90deg, var(--color-gold), transparent, var(--color-gold));
  opacity: 0.2;
}

/* 元数据 */
.modal-meta {
  padding: 0 2rem 1.25rem;
}

.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.55rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
}

.meta-row:last-child {
  border-bottom: none;
}

.meta-label {
  font-family: var(--font-ui);
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.25);
  letter-spacing: 0.04em;
}

.meta-value {
  font-family: var(--font-ui);
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.6);
  font-weight: 500;
}

.meta-email {
  color: var(--color-accent);
}

.meta-countdown {
  font-family: var(--font-mono);
  color: #f1c40f;
}

/* 状态 */
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.2rem 0.65rem;
  border-radius: 100px;
  font-size: 0.7rem;
  font-weight: 500;
}

.status-pending {
  background: rgba(241, 196, 15, 0.08);
  color: #f1c40f;
  border: 1px solid rgba(241, 196, 15, 0.15);
}

.status-sent {
  background: rgba(39, 174, 96, 0.08);
  color: #27ae60;
  border: 1px solid rgba(39, 174, 96, 0.15);
}

.status-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
}

/* 主体内容 */
.modal-body {
  padding: 0 2rem 2.5rem;
}

.body-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-ui);
  font-size: 0.7rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.2);
  margin-bottom: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.body-label-line {
  flex: 1;
  height: 1px;
  background: rgba(255, 255, 255, 0.05);
}

.body-content {
  font-family: var(--font-body);
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.65);
  line-height: 2;
  white-space: pre-wrap;
  word-wrap: break-word;
  padding: 1.25rem 1.5rem;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.04);
  border-radius: var(--radius-sm);
}

@media (max-width: 480px) {
  .modal-header { padding: 2rem 1.5rem 1rem; }
  .modal-meta { padding: 0 1.5rem 1rem; }
  .modal-body { padding: 0 1.5rem 2rem; }
}
</style>
