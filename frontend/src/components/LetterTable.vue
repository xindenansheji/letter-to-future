<script setup lang="ts">
import { ref, computed } from 'vue'
import { deleteLetter } from '@/api'
import LetterDetail from '@/components/LetterDetail.vue'

export interface LetterItem {
  id: number
  sender_name: string
  recipient_email: string
  content: string
  send_at: string
  is_sent: number | boolean
  created_at: string
}

const props = defineProps<{
  letters: LetterItem[]
  loading: boolean
  searchQuery: string
}>()

const emit = defineEmits<{
  deleted: []
}>()

const detailRef = ref<InstanceType<typeof LetterDetail> | null>(null)

const filteredLetters = computed(() => {
  if (!props.searchQuery) return props.letters
  const q = props.searchQuery.toLowerCase()
  return props.letters.filter(
    l =>
      l.recipient_email.toLowerCase().includes(q) ||
      (l.sender_name && l.sender_name.toLowerCase().includes(q))
  )
})

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function openDetail(id: number) {
  detailRef.value?.open(id)
}

async function handleDelete(id: number) {
  try {
    await deleteLetter(id)
    emit('deleted')
  } catch {
    alert('删除失败，请稍后重试')
  }
}

function confirmDelete(id: number) {
  if (confirm('确定要删除这封信吗？此操作不可恢复。')) {
    handleDelete(id)
  }
}
</script>

<template>
  <!-- 加载骨架 -->
  <div v-if="loading" class="table-loading">
    <div v-for="i in 5" :key="i" class="skeleton-row">
      <div class="skeleton" style="width:36px;height:18px;border-radius:4px"></div>
      <div class="skeleton" style="width:140px;height:18px;border-radius:4px"></div>
      <div class="skeleton" style="width:180px;height:18px;border-radius:4px"></div>
      <div class="skeleton" style="width:100px;height:18px;border-radius:4px"></div>
      <div class="skeleton" style="width:60px;height:18px;border-radius:4px"></div>
      <div class="skeleton" style="width:80px;height:18px;border-radius:4px"></div>
    </div>
  </div>

  <!-- 表格 -->
  <table v-else-if="filteredLetters.length > 0" class="table">
    <thead>
      <tr>
        <th class="th th-id">#</th>
        <th class="th">寄信人</th>
        <th class="th th-email">发送到</th>
        <th class="th th-date">发送时间</th>
        <th class="th th-status">状态</th>
        <th class="th th-actions">操作</th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="letter in filteredLetters"
        :key="letter.id"
        class="row"
        @click="openDetail(letter.id)"
      >
        <td class="td td-id">
          <span class="id-badge">#{{ letter.id }}</span>
        </td>
        <td class="td td-sender">
          <span class="sender-name">{{ letter.sender_name || '匿名' }}</span>
        </td>
        <td class="td td-email">{{ letter.recipient_email }}</td>
        <td class="td td-date">{{ formatDate(letter.send_at) }}</td>
        <td class="td td-status">
          <span
            class="status-badge"
            :class="letter.is_sent ? 'status-sent' : 'status-pending'"
          >
            <span class="status-dot"></span>
            {{ letter.is_sent ? '已抵达' : '待启程' }}
          </span>
        </td>
        <td class="td td-actions" @click.stop>
          <button class="action-btn action-view" @click="openDetail(letter.id)">
            <span class="action-icon">👁</span>
          </button>
          <button class="action-btn action-delete" @click="confirmDelete(letter.id)">
            <span class="action-icon">🗑</span>
          </button>
        </td>
      </tr>
    </tbody>
  </table>

  <!-- 空状态 -->
  <div v-else class="empty">
    <div class="empty-visual">
      <span class="empty-constellation">✦</span>
      <span v-for="i in 5" :key="'ed-' + i" class="empty-star" :style="{ animationDelay: (i * 0.3) + 's' }"></span>
    </div>
    <p class="empty-text">暂无信件</p>
    <p class="empty-hint">当有人向未来投递信件时，会在这里化作星辰</p>
  </div>

  <LetterDetail ref="detailRef" />
</template>

<style scoped>
.table-loading {
  padding: 0.75rem 1.5rem;
}

.skeleton-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
}

.skeleton-row:last-child {
  border-bottom: none;
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-family: var(--font-ui);
}

.th {
  padding: 0.85rem 1rem;
  font-size: 0.7rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.25);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  text-align: left;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  background: rgba(255, 255, 255, 0.015);
  white-space: nowrap;
}

.th-id { width: 55px; padding-left: 1.5rem; }
.th-actions { width: 90px; }

.row {
  transition: all var(--transition);
  cursor: pointer;
}

.row:hover {
  background: rgba(200, 147, 95, 0.04);
}

.row:active {
  background: rgba(200, 147, 95, 0.08);
}

.td {
  padding: 0.85rem 1rem;
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.7);
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
  white-space: nowrap;
}

.td-id { padding-left: 1.5rem; }

.id-badge {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.25);
  background: rgba(255, 255, 255, 0.03);
  padding: 0.2rem 0.55rem;
  border-radius: 4px;
}

.sender-name {
  color: rgba(255, 255, 255, 0.6);
}

.td-email {
  color: var(--color-accent);
  font-weight: 500;
}

.td-date {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.3);
}

/* 状态徽章 */
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.25rem 0.7rem;
  border-radius: 100px;
  font-size: 0.72rem;
  font-weight: 500;
}

.status-pending {
  background: rgba(241, 196, 15, 0.08);
  color: #f1c40f;
  border: 1px solid rgba(241, 196, 15, 0.15);
}

.status-pending .status-dot {
  background: #f1c40f;
  animation: badge-pulse 2s ease-in-out infinite;
}

.status-sent {
  background: rgba(39, 174, 96, 0.08);
  color: #27ae60;
  border: 1px solid rgba(39, 174, 96, 0.15);
}

.status-sent .status-dot {
  background: #27ae60;
  animation: badge-pulse-green 2s ease-in-out infinite;
}

.status-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  flex-shrink: 0;
}

/* 操作按钮 */
.td-actions {
  display: flex;
  gap: 0.35rem;
}

.action-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-xs);
  font-size: 0.75rem;
  cursor: pointer;
  transition: all var(--transition);
  border: none;
}

.action-view {
  background: rgba(200, 147, 95, 0.1);
}

.action-view:hover {
  background: var(--color-accent);
  transform: scale(1.1);
}

.action-delete {
  background: rgba(192, 57, 43, 0.08);
}

.action-delete:hover {
  background: var(--color-danger);
  transform: scale(1.1);
}

.action-icon {
  font-size: 0.8rem;
}

/* 空状态 */
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 5rem 2rem;
}

.empty-visual {
  position: relative;
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.5rem;
}

.empty-constellation {
  font-size: 2rem;
  color: rgba(200, 147, 95, 0.15);
  filter: drop-shadow(0 0 12px rgba(200, 147, 95, 0.1));
}

.empty-star {
  position: absolute;
  width: 3px;
  height: 3px;
  background: rgba(200, 147, 95, 0.2);
  border-radius: 50%;
  animation: star-twinkle 3s ease-in-out infinite;
}

.empty-star:nth-child(2) { top: 12px; left: 16px; }
.empty-star:nth-child(3) { top: 8px;  right: 18px; }
.empty-star:nth-child(4) { bottom: 14px; left: 12px; }
.empty-star:nth-child(5) { bottom: 10px; right: 14px; }
.empty-star:nth-child(6) { top: 30px; left: 50%; }

.empty-text {
  font-family: var(--font-ui);
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.25);
  margin-bottom: 0.3rem;
}

.empty-hint {
  font-family: var(--font-ui);
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.1);
}

@media (max-width: 768px) {
  .th-date, .td-date { display: none; }
  .th-sender, .td-sender { display: none; }
}

@media (max-width: 480px) {
  .th-email, .td-email { display: none; }
}
</style>
