<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { getLetters } from '@/api'
import LetterTable from '@/components/LetterTable.vue'
import type { LetterItem } from '@/components/LetterTable.vue'

const router = useRouter()

const letters = ref<LetterItem[]>([])
const loading = ref(true)
const currentPage = ref(1)
const totalPages = ref(1)
const total = ref(0)
const pageSize = 20
const searchQuery = ref('')
const scrolled = ref(false)
const showScrollTop = ref(false)

/* ── 天文仪表动画数值 ── */
const displayTotal = ref(0)
const displayPending = ref(0)
const displaySent = ref(0)

const sentCount = computed(() => letters.value.filter(l => l.is_sent).length)
const pendingCount = computed(() => letters.value.filter(l => !l.is_sent).length)

// 数字滚动动画
function animateValue(refObj: ReturnType<typeof ref<number>>, target: number, duration = 800) {
  const start = refObj.value
  const startTime = performance.now()

  function step(now: number) {
    const elapsed = now - startTime
    const progress = Math.min(elapsed / duration, 1)
    // ease-out
    const eased = 1 - Math.pow(1 - progress, 3)
    refObj.value = Math.round(start + (target - start) * eased)
    if (progress < 1) {
      requestAnimationFrame(step)
    }
  }
  requestAnimationFrame(step)
}

/* ── 星座点阵数据 ── */
const constellationStars = computed(() =>
  letters.value.map((l, i) => ({
    id: l.id,
    x: 15 + (i % 10) * 8 + Math.sin(i * 0.7) * 5,
    y: 10 + Math.floor(i / 10) * 12 + Math.cos(i * 1.3) * 5,
    size: l.content.length > 200 ? 3 : l.content.length > 100 ? 2.5 : 2,
    brightness: l.is_sent ? 0.5 : 0.9,
    isSent: !!l.is_sent,
  }))
)

onMounted(() => {
  const token = localStorage.getItem('admin_token')
  if (!token) {
    router.push('/admin/login')
    return
  }
  fetchLetters()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

function handleScroll() {
  scrolled.value = window.scrollY > 10
  showScrollTop.value = window.scrollY > 400
}

async function fetchLetters() {
  loading.value = true
  try {
    const res = await getLetters(currentPage.value, pageSize)
    letters.value = res.data.data.list
    const pagination = res.data.data.pagination
    totalPages.value = pagination.totalPages
    total.value = pagination.total

    // 触发数字动画
    animateValue(displayTotal, pagination.total)
    setTimeout(() => {
      animateValue(displayPending, letters.value.filter(l => !l.is_sent).length)
      animateValue(displaySent, letters.value.filter(l => l.is_sent).length)
    }, 300)
  } catch {
    letters.value = []
  } finally {
    loading.value = false
  }
}

function onDeleted() {
  fetchLetters()
}

function goToPage(page: number) {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  fetchLetters()
}

function handleLogout() {
  localStorage.removeItem('admin_token')
  router.push('/admin/login')
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <div class="dashboard">
    <!-- ═══════ 宇宙背景 ═══════ -->
    <div class="cosmic-bg">
      <div class="cosmic-nebula"></div>
      <div
        v-for="star in 60"
        :key="'bg-star-' + star"
        class="cosmic-star"
        :style="{
          left: (star * 17 + 3) % 100 + '%',
          top: (star * 23 + 7) % 100 + '%',
          animationDelay: (star * 0.3) + 's',
          opacity: 0.15 + (star % 5) * 0.08,
        }"
      ></div>
    </div>

    <!-- ═══════ 导航 ═══════ -->
    <header class="header" :class="{ 'header-scrolled': scrolled }">
      <div class="header-inner">
        <div class="header-left">
          <router-link to="/" class="header-brand">
            <span class="header-logo">
              <span class="logo-ring"></span>
              ✦
            </span>
            <div>
              <h1 class="header-title">宇宙档案馆</h1>
              <p class="header-total" v-if="!loading">{{ total }} 封信件 · {{ sentCount }} 封已抵达</p>
            </div>
          </router-link>
        </div>
        <div class="header-right">
          <span class="header-badge">
            <span class="badge-dot"></span>
            管理员
          </span>
          <button class="header-logout" @click="handleLogout">
            <span class="logout-icon">←</span>
            退出
          </button>
        </div>
      </div>
    </header>

    <!-- ═══════ 主内容 ═══════ -->
    <main class="main">
      <!-- 天文仪表统计 -->
      <div class="stats">
        <!-- 全部信件 -->
        <div class="stat-card" :class="{ 'stat-loading': loading }">
          <div class="stat-visual">
            <div class="stat-compass">
              <div class="compass-ring"></div>
              <div class="compass-needle"></div>
            </div>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ loading ? '—' : displayTotal }}</span>
            <span class="stat-label">全部信件</span>
          </div>
        </div>

        <!-- 待发送 -->
        <div class="stat-card stat-card-pending" :class="{ 'stat-loading': loading }">
          <div class="stat-visual">
            <div class="stat-orbit">
              <div class="orbit-ring"></div>
              <div class="orbit-body"></div>
            </div>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ loading ? '—' : displayPending }}</span>
            <span class="stat-label">待启程</span>
          </div>
        </div>

        <!-- 已发送 -->
        <div class="stat-card stat-card-sent" :class="{ 'stat-loading': loading }">
          <div class="stat-visual">
            <div class="stat-constellation">
              <span v-for="i in 4" :key="i" class="constellation-dot" :style="{ animationDelay: (i * 0.3) + 's' }"></span>
              <svg class="constellation-lines" viewBox="0 0 48 48">
                <line x1="8" y1="40" x2="24" y2="12" stroke="currentColor" stroke-width="0.5" opacity="0.3"/>
                <line x1="24" y1="12" x2="40" y2="32" stroke="currentColor" stroke-width="0.5" opacity="0.3"/>
                <line x1="40" y1="32" x2="16" y2="24" stroke="currentColor" stroke-width="0.5" opacity="0.3"/>
              </svg>
            </div>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ loading ? '—' : displaySent }}</span>
            <span class="stat-label">已抵达</span>
          </div>
        </div>
      </div>

      <!-- 信件列表区域 -->
      <div class="table-section">
        <div class="table-header">
          <h2 class="table-title">
            <span class="table-title-icon">📜</span>
            信件星图
          </h2>
          <div class="table-search">
            <span class="search-icon">🔍</span>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索邮箱或姓名..."
              class="search-input"
            />
          </div>
        </div>

        <div class="table-card">
          <LetterTable
            :letters="letters"
            :loading="loading"
            :search-query="searchQuery"
            @deleted="onDeleted"
          />
        </div>

        <!-- 分页 -->
        <div v-if="totalPages > 1 && !loading" class="pagination">
          <button
            class="page-btn"
            :disabled="currentPage <= 1"
            @click="goToPage(currentPage - 1)"
          >
            ← 上一页
          </button>

          <div class="page-numbers">
            <button
              v-for="p in totalPages"
              :key="p"
              class="page-num"
              :class="{ 'page-num-active': p === currentPage }"
              @click="goToPage(p)"
            >
              {{ p }}
            </button>
          </div>

          <button
            class="page-btn"
            :disabled="currentPage >= totalPages"
            @click="goToPage(currentPage + 1)"
          >
            下一页 →
          </button>
        </div>
      </div>
    </main>

    <!-- Back to top -->
    <button
      class="back-to-top"
      :class="{ show: showScrollTop }"
      @click="scrollToTop"
      title="回到顶部"
    >
      ↑
    </button>
  </div>
</template>

<style scoped>
/* ═══════════ 容器 ═══════════ */
.dashboard {
  min-height: 100vh;
  background: var(--color-cosmic-bg);
  position: relative;
  color: var(--color-text);
}

/* ═══════════ 宇宙背景 ═══════════ */
.cosmic-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  background: radial-gradient(ellipse 80% 50% at 50% 0%, #12122e 0%, #0a0a1a 60%, #060610 100%);
}

.cosmic-nebula {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 30% 20% at 20% 30%, rgba(200, 147, 95, 0.04) 0%, transparent 60%),
    radial-gradient(ellipse 25% 15% at 70% 60%, rgba(180, 130, 80, 0.03) 0%, transparent 60%),
    radial-gradient(ellipse 35% 25% at 50% 10%, rgba(160, 120, 200, 0.03) 0%, transparent 60%);
  animation: nebula-drift 30s ease-in-out infinite;
  background-size: 200% 200%;
}

.cosmic-star {
  position: absolute;
  width: 2px;
  height: 2px;
  background: #fff;
  border-radius: 50%;
  animation: star-twinkle 4s ease-in-out infinite;
  pointer-events: none;
}

/* ═══════════ 导航 ═══════════ */
.header {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(10, 10, 26, 0.8);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(200, 147, 95, 0.08);
  transition: all var(--transition);
}

.header-scrolled {
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.3);
  border-bottom-color: rgba(200, 147, 95, 0.15);
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 2rem;
}

.header-left {
  display: flex;
  align-items: center;
}

.header-brand {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  text-decoration: none;
}

.header-logo {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  font-size: 1.1rem;
  color: var(--color-gold);
}

.logo-ring {
  position: absolute;
  inset: 2px;
  border-radius: 50%;
  border: 1.5px solid rgba(200, 147, 95, 0.3);
  animation: pulse-glow 3s ease-in-out infinite;
}

.header-title {
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 600;
  color: #e8d5c4;
  line-height: 1.3;
  letter-spacing: 0.04em;
}

.header-total {
  font-family: var(--font-ui);
  font-size: 0.72rem;
  color: rgba(200, 147, 95, 0.5);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.header-badge {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-ui);
  font-size: 0.72rem;
  padding: 0.3rem 0.8rem;
  background: rgba(200, 147, 95, 0.1);
  border: 1px solid rgba(200, 147, 95, 0.15);
  color: var(--color-accent);
  border-radius: 100px;
  font-weight: 500;
}

.badge-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--color-accent);
  animation: badge-pulse 2.5s ease-in-out infinite;
}

.header-logout {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.4rem 1rem;
  background: none;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-xs);
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.35);
  cursor: pointer;
  font-family: var(--font-ui);
  transition: all var(--transition);
}

.header-logout:hover {
  border-color: var(--color-danger);
  color: var(--color-danger);
  background: rgba(192, 57, 43, 0.08);
}

.logout-icon {
  font-size: 0.7rem;
}

/* ═══════════ 主内容 ═══════════ */
.main {
  position: relative;
  z-index: 1;
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  animation: content-fade-in 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
}

/* ═══════════ 统计卡片（天文仪表） ═══════════ */
.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.25rem;
  margin-bottom: 2rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.35rem 1.25rem;
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: var(--radius);
  transition: all var(--transition-spring);
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at var(--mx, 50%) var(--my, 50%), rgba(200, 147, 95, 0.06), transparent 80%);
  opacity: 0;
  transition: opacity 0.4s ease;
  pointer-events: none;
}

.stat-card:hover::before {
  opacity: 1;
}

.stat-card:hover {
  transform: translateY(-3px);
  border-color: rgba(200, 147, 95, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}

/* 仪表视觉 */
.stat-visual {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* 罗盘 */
.stat-compass {
  position: relative;
  width: 40px;
  height: 40px;
}

.compass-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1.5px solid rgba(200, 147, 95, 0.2);
}

.compass-needle {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 2px;
  height: 16px;
  background: var(--color-accent);
  transform: translate(-50%, -100%) rotate(45deg);
  transform-origin: bottom center;
  border-radius: 1px;
  animation: float 4s ease-in-out infinite;
}

.compass-needle::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 6px;
  height: 6px;
  background: var(--color-accent);
  border-radius: 50%;
}

/* 轨道 */
.stat-orbit {
  position: relative;
  width: 40px;
  height: 40px;
}

.orbit-ring {
  position: absolute;
  inset: 2px;
  border-radius: 50%;
  border: 1.5px dashed rgba(241, 196, 15, 0.2);
  animation: spin 20s linear infinite;
}

.orbit-body {
  position: absolute;
  top: 6px;
  left: 50%;
  width: 6px;
  height: 6px;
  background: #f1c40f;
  border-radius: 50%;
  transform: translateX(-50%);
  box-shadow: 0 0 8px rgba(241, 196, 15, 0.3);
  animation: orbit 6s linear infinite;
  --orbit-r: 16px;
}

/* 星座 */
.stat-constellation {
  position: relative;
  width: 48px;
  height: 48px;
}

.constellation-dot {
  position: absolute;
  width: 3px;
  height: 3px;
  background: #27ae60;
  border-radius: 50%;
  animation: star-twinkle 3s ease-in-out infinite;
  box-shadow: 0 0 4px rgba(39, 174, 96, 0.3);
}

.constellation-dot:nth-child(1) { top: 10px; left: 8px; }
.constellation-dot:nth-child(2) { top: 4px;  left: 24px; }
.constellation-dot:nth-child(3) { top: 18px; left: 40px; }
.constellation-dot:nth-child(4) { top: 18px; left: 16px; }

.constellation-lines {
  position: absolute;
  inset: 0;
  color: #27ae60;
}

/* 统计信息 */
.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-family: var(--font-mono);
  font-size: 1.6rem;
  font-weight: 700;
  color: #e8d5c4;
  line-height: 1.2;
  letter-spacing: -0.02em;
  transition: all 0.3s ease;
}

.stat-label {
  font-family: var(--font-ui);
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.3);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

/* ═══════════ 信件表格区域 ═══════════ */
.table-section {
  background: rgba(255, 255, 255, 0.02);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: var(--radius);
  overflow: hidden;
}

.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.table-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-display);
  font-size: 0.95rem;
  font-weight: 600;
  color: #e8d5c4;
  letter-spacing: 0.04em;
}

.table-title-icon {
  font-size: 1rem;
}

.table-search {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.75rem;
  pointer-events: none;
}

.search-input {
  width: 240px;
  padding: 0.55rem 1rem 0.55rem 2.2rem;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-xs);
  font-size: 0.8125rem;
  color: rgba(255, 255, 255, 0.7);
  outline: none;
  transition: all var(--transition);
  font-family: var(--font-ui);
}

.search-input:focus {
  border-color: rgba(200, 147, 95, 0.4);
  box-shadow: 0 0 0 3px rgba(200, 147, 95, 0.08);
  background: rgba(255, 255, 255, 0.06);
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.15);
}

.table-card {
  overflow-x: auto;
}

/* ═══════════ 分页 ═══════════ */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 1.25rem 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  font-family: var(--font-ui);
}

.page-btn {
  padding: 0.5rem 1rem;
  background: none;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-xs);
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.35);
  cursor: pointer;
  font-family: var(--font-ui);
  transition: all var(--transition);
}

.page-btn:hover:not(:disabled) {
  border-color: var(--color-accent);
  color: var(--color-accent);
  background: rgba(200, 147, 95, 0.06);
}

.page-btn:disabled {
  opacity: 0.2;
  cursor: not-allowed;
}

.page-numbers {
  display: flex;
  gap: 0.3rem;
}

.page-num {
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: 1px solid transparent;
  border-radius: var(--radius-xs);
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.35);
  cursor: pointer;
  font-family: var(--font-ui);
  transition: all var(--transition);
}

.page-num:hover {
  border-color: rgba(200, 147, 95, 0.2);
  color: rgba(255, 255, 255, 0.7);
}

.page-num-active {
  background: var(--color-accent);
  color: #fff;
  border-color: var(--color-accent);
  box-shadow: 0 0 12px rgba(200, 147, 95, 0.3);
}

.page-num-active:hover {
  background: var(--color-accent-hover);
  color: #fff;
}

/* ═══════════ 响应式 ═══════════ */
@media (max-width: 640px) {
  .stats {
    grid-template-columns: 1fr;
  }

  .table-header {
    flex-direction: column;
    gap: 0.75rem;
    align-items: stretch;
  }

  .search-input {
    width: 100%;
  }

  .header-inner {
    padding: 0.75rem 1rem;
  }

  .main {
    padding: 1rem;
  }
}
</style>
