<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import LetterForm from '@/components/LetterForm.vue'
import { playWaxDrip, playChime, playWhoosh, playStarSparkle, resumeAudio } from '@/composables/useSound'
import { useTheme } from '@/composables/useTheme'

const { toggleTheme } = useTheme()

/* ── 状态 ── */
const scrolled = ref(false)
const showScrollTop = ref(false)
const parallaxY = ref(0)
const mouseX = ref(0.5)
const mouseY = ref(0.5)

/* ── 信封封蜡动画状态机 ── */
type SealStage = 'idle' | 'folding' | 'waxing' | 'stamping' | 'launching' | 'star'
const sealStage = ref<SealStage>('idle')
const successData = ref<{ id: number; token: string; letter_url: string } | null>(null)

/* ── 背景星星 ── */
const stars = computed(() =>
  Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    delay: `${Math.random() * 6}s`,
    size: Math.random() > 0.6 ? 3 : Math.random() > 0.3 ? 2 : 1.5,
    duration: `${2 + Math.random() * 5}s`,
    driftX: `${(Math.random() - 0.5) * 40}px`,
    driftY: `${-(30 + Math.random() * 80)}px`,
    hue: Math.random() > 0.7 ? 'gold' : 'white',
  }))
)

/* ── 漂浮信封 ── */
const envelopes = computed(() =>
  Array.from({ length: 6 }, (_, i) => ({
    id: i,
    left: `${8 + Math.random() * 84}%`,
    delay: `${Math.random() * 10}s`,
    duration: `${8 + Math.random() * 8}s`,
    size: 16 + Math.floor(Math.random() * 12),
    twist: `${(Math.random() - 0.5) * 30}deg`,
    opacity: 0.04 + Math.random() * 0.06,
  }))
)

/* ── 时间流粒子（装饰环） ── */
const timeRings = computed(() =>
  Array.from({ length: 5 }, (_, i) => ({
    id: i,
    size: 80 + i * 80,
    delay: `${i * 0.8}s`,
    duration: `${12 + i * 3}s`,
    opacity: 0.03 + i * 0.01,
  }))
)

/* ── 方法 ── */
function onSuccess(data: { id: number; token: string; letter_url: string }) {
  successData.value = data
  runSealAnimation()
}

async function runSealAnimation() {
  resumeAudio()
  sealStage.value = 'folding'
  await sleep(700)
  sealStage.value = 'waxing'
  playWaxDrip()
  await sleep(500)
  sealStage.value = 'stamping'
  playChime()
  await sleep(600)
  sealStage.value = 'launching'
  playWhoosh()
  await sleep(1200)
  sealStage.value = 'star'
  playStarSparkle()
  await sleep(2000)
  sealStage.value = 'idle'
  successData.value = null
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function scrollToForm() {
  document.getElementById('letter-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function handleScroll() {
  const sy = window.scrollY
  scrolled.value = sy > 60
  showScrollTop.value = sy > 500
  parallaxY.value = sy
}

function handleMouseMove(e: MouseEvent) {
  mouseX.value = e.clientX / window.innerWidth
  mouseY.value = e.clientY / window.innerHeight
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('mousemove', handleMouseMove, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('mousemove', handleMouseMove)
})
</script>

<template>
  <div class="home" :class="{ 'is-scrolled': scrolled }">
    <!-- ═══════════════ 背景层 ═══════════════ -->
    <div class="bg-layer">
      <!-- 深空底色 -->
      <div class="bg-cosmos"></div>

      <!-- 星云渐变（随鼠标微动） -->
      <div
        class="bg-nebula"
        :style="{
          transform: `translate(${(mouseX - 0.5) * -20}px, ${(mouseY - 0.5) * -20}px)`,
        }"
      ></div>

      <!-- 时间流圆环 -->
      <div
        v-for="ring in timeRings"
        :key="'ring-' + ring.id"
        class="time-ring"
        :style="{
          width: ring.size + 'px',
          height: ring.size + 'px',
          opacity: ring.opacity,
          animationDelay: ring.delay,
          animationDuration: ring.duration,
        }"
      ></div>

      <!-- 星星 -->
      <div
        v-for="star in stars"
        :key="star.id"
        class="star"
        :class="{ 'star-gold': star.hue === 'gold' }"
        :style="{
          left: star.left,
          top: star.top,
          width: star.size + 'px',
          height: star.size + 'px',
          animationDelay: star.delay,
          animationDuration: star.duration,
          '--drift-x': star.driftX,
          '--drift-y': star.driftY,
        }"
      ></div>

      <!-- 漂浮信封剪影 -->
      <div
        v-for="env in envelopes"
        :key="'env-' + env.id"
        class="floating-envelope"
        :style="{
          left: env.left,
          fontSize: env.size + 'px',
          opacity: env.opacity,
          animationDelay: env.delay,
          animationDuration: env.duration,
          '--twist': env.twist,
        }"
      >
        ✉
      </div>

      <!-- 滚动驱动的渐变遮罩 -->
      <div class="bg-scroll-gradient" :style="{ opacity: Math.min(scrolled ? 0.6 : 0, 0.6) }"></div>
    </div>

    <!-- ═══════════════ 导航栏 ═══════════════ -->
    <nav class="navbar" :class="{ 'navbar-scrolled': scrolled }">
      <div class="navbar-inner">
        <router-link to="/" class="navbar-brand">
          <span class="navbar-icon">✉</span>
          <span class="navbar-title">给未来的一封信</span>
        </router-link>
        <div class="navbar-links">
          <button class="theme-toggle" title="切换主题" @click="toggleTheme">
            <span class="theme-icon">◐</span>
          </button>
          <router-link to="/admin/login" class="navbar-link">
            <span>管理</span>
          </router-link>
        </div>
      </div>
      <!-- 滚动进度线 -->
      <div class="scroll-progress" :style="{ width: scrolled ? '100%' : '0%' }"></div>
    </nav>

    <!-- ═══════════════ Hero 区域 ═══════════════ -->
    <section class="hero">
      <!-- 视差层 -->
      <div
        class="hero-parallax"
        :style="{ transform: `translateY(${parallaxY * 0.15}px)` }"
      >
        <div class="hero-constellation"></div>
      </div>

      <div class="hero-content">
        <!-- 时间标签 -->
        <div class="hero-badge">
          <span class="badge-pulse"></span>
          ✦ 时光胶囊
        </div>

        <h1 class="hero-title">
          <span class="title-line">给未来的</span>
          <span class="title-line title-line-accent">一封信</span>
        </h1>

        <p class="hero-desc">
          把此刻的温度封存在时间里<br />
          让未来的某一天，收到来自过去的温柔
        </p>

        <button class="hero-cta btn-shine" @click="scrollToForm">
          <span class="cta-icon">✎</span>
          开始写信
          <span class="cta-arrow">⌄</span>
        </button>

        <!-- 时间戳 -->
        <div class="hero-timestamp">
          <span class="timestamp-line"></span>
          <span class="timestamp-date">{{ new Date().toLocaleDateString('zh-CN', { year:'numeric', month:'long', day:'numeric' }) }}</span>
          <span class="timestamp-line"></span>
        </div>
      </div>

      <!-- 滚动提示 -->
      <div class="scroll-hint">
        <div class="scroll-mouse">
          <span class="scroll-dot"></span>
        </div>
        <span class="scroll-text">向下探索</span>
      </div>
    </section>

    <!-- ═══════════════ 写信区域 ═══════════════ -->
    <section id="letter-form" class="form-section">
      <div class="form-container">
        <!-- 装饰：时间线连接 -->
        <div class="form-timeline">
          <div class="timeline-dot timeline-dot-top"></div>
          <div class="timeline-line"></div>
          <div class="timeline-dot timeline-dot-bottom"></div>
        </div>

        <!-- 主卡片 -->
        <div class="form-card">
          <div class="form-card-accent"></div>
          <div class="form-card-corner form-card-corner-tl"></div>
          <div class="form-card-corner form-card-corner-br"></div>

          <div class="form-card-header">
            <div class="form-card-icon-wrap">
              <span class="form-card-envelope">✉</span>
            </div>
            <h2 class="form-card-title">写一封信</h2>
            <p class="form-card-subtitle">寄往未来的某个日子</p>
          </div>

          <div class="form-card-body">
            <LetterForm @success="onSuccess" />
          </div>
        </div>

        <!-- 装饰卡片 -->
        <div class="form-decoration">
          <div class="decoration-card decoration-card-1">
            <div class="deco-icon-ring">
              <span class="deco-icon">🌅</span>
            </div>
            <span class="deco-text">时间会证明一切</span>
          </div>
          <div class="decoration-card decoration-card-2">
            <div class="deco-icon-ring">
              <span class="deco-icon">🌟</span>
            </div>
            <span class="deco-text">每一个此刻<br/>都值得被记住</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════ 页脚 ═══════════════ -->
    <footer class="footer">
      <div class="footer-divider"></div>
      <p class="footer-text">写下此刻，寄往未来</p>
    </footer>

    <!-- ═══════════════ 回到顶部 ═══════════════ -->
    <button
      class="back-to-top"
      :class="{ show: showScrollTop }"
      @click="scrollToTop"
      title="回到顶部"
    >
      ↑
    </button>

    <!-- ═══════════════ 信封封蜡动画层 ═══════════════ -->
    <Transition name="fade">
      <div v-if="sealStage !== 'idle'" class="seal-overlay">
        <!-- 信件折叠阶段 -->
        <div v-if="sealStage === 'folding'" class="seal-stage">
          <div class="seal-letter folding">
            <div class="letter-paper-icon">
              <span class="letter-emoji">📝</span>
            </div>
          </div>
          <p class="seal-label">正在折叠信件...</p>
        </div>

        <!-- 蜡滴阶段 -->
        <div v-if="sealStage === 'waxing'" class="seal-stage">
          <div class="seal-letter folded">
            <div class="wax-drip"></div>
          </div>
          <p class="seal-label">封蜡滴落...</p>
        </div>

        <!-- 火漆印章阶段 -->
        <div v-if="sealStage === 'stamping'" class="seal-stage">
          <div class="seal-letter folded">
            <div class="wax-seal">
              <span class="seal-mark">✦</span>
            </div>
          </div>
          <p class="seal-label">封印盖下...</p>
        </div>

        <!-- 升空阶段 -->
        <div v-if="sealStage === 'launching'" class="seal-stage">
          <div class="seal-letter launching">
            <span class="launch-envelope">✉</span>
            <div class="launch-trail">
              <span v-for="i in 8" :key="i" class="trail-particle" :style="{ animationDelay: (i * 0.08) + 's' }"></span>
            </div>
          </div>
          <p class="seal-label">信件正在飞向未来...</p>
        </div>

        <!-- 化作星辰阶段 -->
        <div v-if="sealStage === 'star'" class="seal-stage">
          <div class="star-burst">
            <span class="star-core">✦</span>
            <span v-for="i in 8" :key="i" class="star-ray" :style="{ '--ray-angle': (i * 45) + 'deg' }"></span>
          </div>
          <p class="seal-label seal-label-success">投递成功</p>
          <p class="seal-sublabel">你的信已化作一颗星<br />在时光中等待抵达</p>
          <div class="success-tip-inline">
            <span>你可以关闭此页面，信会如期而至</span>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* ═══════════════ 容器 ═══════════════ */
.home {
  position: relative;
  width: 100%;
  min-height: 100vh;
  overflow-x: hidden;
  background: var(--color-cosmic-bg);
}

/* ═══════════════ 背景层 ═══════════════ */
.bg-layer {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
}

.bg-cosmos {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse 100% 60% at 50% 0%, #1a1a3e 0%, #0a0a1a 60%, #0d0d1a 100%);
}

.bg-nebula {
  position: absolute;
  inset: -10%;
  background:
    radial-gradient(ellipse 40% 30% at 25% 20%, rgba(200, 147, 95, 0.06) 0%, transparent 60%),
    radial-gradient(ellipse 35% 25% at 75% 50%, rgba(180, 130, 80, 0.04) 0%, transparent 60%),
    radial-gradient(ellipse 50% 40% at 50% 70%, rgba(200, 160, 110, 0.05) 0%, transparent 60%);
  transition: transform 0.1s ease-out;
}

/* 时间流圆环 */
.time-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  border: 1px solid rgba(200, 147, 95, 0.15);
  animation: time-ring-pulse 15s ease-in-out infinite;
  pointer-events: none;
}

@keyframes time-ring-pulse {
  0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.02; }
  50% { transform: translate(-50%, -50%) scale(1.15); opacity: 0.06; }
}

/* 星星 */
.star {
  position: absolute;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  animation: star-twinkle var(--duration, 3s) ease-in-out infinite;
  will-change: opacity, transform;
  pointer-events: none;
  filter: blur(0.5px);
}

.star-gold {
  background: var(--color-gold);
  box-shadow: 0 0 4px rgba(200, 147, 95, 0.5);
}

.floating-envelope {
  position: absolute;
  color: var(--color-gold);
  animation: float 8s ease-in-out infinite;
  pointer-events: none;
  filter: blur(1px);
}

.bg-scroll-gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 0%, rgba(10, 10, 26, 0.9) 100%);
  pointer-events: none;
  transition: opacity 0.5s ease;
}

/* ═══════════════ 导航栏 ═══════════════ */
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 50;
  padding: 0.75rem 0;
  transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
  animation: header-slide-down 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.navbar-scrolled {
  background: rgba(10, 10, 26, 0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(200, 147, 95, 0.1);
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.2);
  padding: 0.5rem 0;
}

.navbar-inner {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2rem;
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  text-decoration: none;
}

.navbar-icon {
  font-size: 1.3rem;
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  filter: drop-shadow(0 0 4px rgba(200, 147, 95, 0.3));
}

.navbar-brand:hover .navbar-icon {
  transform: rotate(-15deg) scale(1.1);
}

.navbar-title {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  letter-spacing: 0.04em;
}

.navbar-links {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.theme-toggle {
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 50%;
  cursor: pointer;
  transition: all var(--transition);
  color: rgba(255, 255, 255, 0.5);
}

.theme-toggle:hover {
  background: rgba(255, 255, 255, 0.12);
  color: var(--color-gold);
  transform: rotate(30deg);
}

.theme-icon {
  font-size: 0.9rem;
}

.navbar-link {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-family: var(--font-ui);
  font-size: 0.78rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.5);
  padding: 0.4rem 1rem;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 100px;
  transition: all var(--transition);
  text-decoration: none;
  letter-spacing: 0.02em;
}

.navbar-link:hover {
  color: var(--color-gold);
  background: rgba(200, 147, 95, 0.1);
  border-color: rgba(200, 147, 95, 0.2);
  transform: translateY(-1px);
}

/* 滚动进度线 */
.scroll-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--color-gold), transparent);
  transition: width 0.3s ease;
}

/* ═══════════════ Hero ═══════════════ */
.hero {
  position: relative;
  z-index: 1;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 7rem 2rem 5rem;
  text-align: center;
}

.hero-parallax {
  position: absolute;
  inset: 0;
  pointer-events: none;
  will-change: transform;
}

.hero-constellation {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(1px 1px at 20% 30%, rgba(200, 147, 95, 0.3) 0%, transparent 100%),
    radial-gradient(1px 1px at 70% 25%, rgba(200, 147, 95, 0.3) 0%, transparent 100%),
    radial-gradient(1px 1px at 50% 60%, rgba(255, 255, 255, 0.2) 0%, transparent 100%),
    radial-gradient(1px 1px at 30% 70%, rgba(200, 147, 95, 0.25) 0%, transparent 100%),
    radial-gradient(1px 1px at 80% 65%, rgba(255, 255, 255, 0.2) 0%, transparent 100%);
}

.hero-content {
  position: relative;
  animation: content-fade-in 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

/* Badge */
.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 1.2rem;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(200, 147, 95, 0.2);
  border-radius: 100px;
  font-family: var(--font-ui);
  font-size: 0.75rem;
  color: rgba(200, 147, 95, 0.8);
  letter-spacing: 0.2em;
  margin-bottom: 2rem;
  text-transform: uppercase;
}

.badge-pulse {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-gold);
  animation: pulse-glow 2s ease-in-out infinite;
}

/* 标题 */
.hero-title {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 1.25rem;
}

.title-line {
  font-family: var(--font-display);
  font-size: clamp(2.2rem, 5.5vw, 3.6rem);
  font-weight: 600;
  color: #fff;
  letter-spacing: 0.08em;
  line-height: 1.15;
  text-shadow: 0 0 60px rgba(200, 147, 95, 0.3);
}

.title-line-accent {
  background: linear-gradient(135deg, #fff 20%, var(--color-gold) 60%, #e8c89e 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* 描述 */
.hero-desc {
  font-family: var(--font-body);
  font-size: clamp(0.95rem, 2vw, 1.15rem);
  color: rgba(255, 255, 255, 0.45);
  line-height: 2;
  margin-bottom: 2.5rem;
}

/* CTA 按钮 */
.hero-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.95rem 2.4rem;
  background: linear-gradient(135deg, var(--color-accent) 0%, #d4a574 100%);
  color: #fff;
  border: none;
  border-radius: 100px;
  font-family: var(--font-ui);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-spring);
  box-shadow: 0 4px 30px rgba(200, 147, 95, 0.3);
  letter-spacing: 0.04em;
}

.hero-cta:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 40px rgba(200, 147, 95, 0.45);
}

.hero-cta:active {
  transform: translateY(-1px) scale(0.98);
}

.cta-icon {
  font-size: 1.1rem;
}

.cta-arrow {
  display: inline-block;
  animation: scroll-indicator 2.5s ease-in-out infinite;
  font-size: 0.9rem;
}

/* 时间戳 */
.hero-timestamp {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-top: 2rem;
  opacity: 0.3;
}

.timestamp-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(200, 147, 95, 0.3), transparent);
  max-width: 60px;
}

.timestamp-date {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.5);
  letter-spacing: 0.1em;
  white-space: nowrap;
}

/* 滚动提示 */
.scroll-hint {
  position: absolute;
  bottom: 2.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  animation: content-fade-in 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.8s both;
}

.scroll-mouse {
  width: 24px;
  height: 38px;
  border-radius: 12px;
  border: 2px solid rgba(255, 255, 255, 0.15);
  display: flex;
  justify-content: center;
  padding-top: 6px;
}

.scroll-dot {
  width: 4px;
  height: 4px;
  background: var(--color-gold);
  border-radius: 50%;
  animation: scroll-indicator 2s ease-in-out infinite;
}

.scroll-text {
  font-family: var(--font-ui);
  font-size: 0.65rem;
  color: rgba(255, 255, 255, 0.15);
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

/* ═══════════════ 写信区域 ═══════════════ */
.form-section {
  position: relative;
  z-index: 1;
  padding: 0 2rem 5rem;
  display: flex;
  justify-content: center;
}

.form-container {
  width: 100%;
  max-width: 960px;
  display: grid;
  grid-template-columns: 1fr 200px;
  gap: 2.5rem;
  align-items: start;
}

/* 时间线装饰 */
.form-timeline {
  display: none;
}

/* 主卡片 */
.form-card {
  position: relative;
  background: var(--color-card-bg);
  backdrop-filter: blur(30px);
  -webkit-backdrop-filter: blur(30px);
  border: 1px solid var(--color-card-border);
  border-radius: 24px;
  padding: 2.5rem 2.2rem;
  box-shadow: var(--shadow-card);
  overflow: hidden;
  transition: box-shadow 0.4s ease, transform 0.4s ease;
  animation: content-fade-in 0.9s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.form-card:hover {
  box-shadow: var(--shadow-card-hover);
}

.form-card-accent {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, transparent, var(--color-gold), transparent);
}

.form-card-corner {
  position: absolute;
  width: 24px;
  height: 24px;
  border-color: rgba(200, 147, 95, 0.3);
  border-style: solid;
  pointer-events: none;
  transition: all 0.4s ease;
}

.form-card-corner-tl {
  top: 10px;
  left: 10px;
  border-width: 1.5px 0 0 1.5px;
  border-radius: 6px 0 0 0;
}

.form-card-corner-br {
  bottom: 10px;
  right: 10px;
  border-width: 0 1.5px 1.5px 0;
  border-radius: 0 0 6px 0;
}

.form-card:hover .form-card-corner {
  border-color: rgba(200, 147, 95, 0.6);
}

.form-card-header {
  text-align: center;
  margin-bottom: 2rem;
}

.form-card-icon-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(200, 147, 95, 0.08);
  margin-bottom: 0.75rem;
}

.form-card-envelope {
  display: inline-block;
  font-size: 1.5rem;
  animation: float 3.5s ease-in-out 1s infinite;
  filter: drop-shadow(0 0 6px rgba(200, 147, 95, 0.3));
}

.form-card-title {
  font-family: var(--font-display);
  font-size: 1.4rem;
  font-weight: 600;
  color: var(--color-primary);
  margin-bottom: 0.3rem;
  letter-spacing: 0.04em;
}

.form-card-subtitle {
  font-family: var(--font-ui);
  font-size: 0.85rem;
  color: var(--color-text-secondary);
}

.form-card-body {
  animation: content-fade-in 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.3s both;
}

/* 装饰卡片 */
.form-decoration {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-top: 3rem;
}

.decoration-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  padding: 1.25rem 1rem;
  background: var(--color-card-bg);
  backdrop-filter: blur(20px);
  border: 1px solid var(--color-card-border);
  border-radius: var(--radius);
  text-align: center;
  transition: all var(--transition-spring);
  animation: content-fade-in 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.decoration-card-1 { animation-delay: 0.4s; }
.decoration-card-2 { animation-delay: 0.6s; }

.decoration-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-card-hover);
  border-color: rgba(200, 147, 95, 0.3);
}

.deco-icon-ring {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(200, 147, 95, 0.06);
  border: 1px solid rgba(200, 147, 95, 0.12);
}

.deco-icon {
  font-size: 1.3rem;
}

.deco-text {
  font-family: var(--font-body);
  font-size: 0.78rem;
  color: var(--color-text-secondary);
  line-height: 1.6;
}

/* ═══════════════ 页脚 ═══════════════ */
.footer {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 3rem 2rem;
  animation: content-fade-in 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.footer-divider {
  width: 40px;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--color-gold), transparent);
  margin: 0 auto 1rem;
  opacity: 0.3;
}

.footer-text {
  font-family: var(--font-display);
  font-size: 0.8rem;
  color: var(--color-text-light);
  letter-spacing: 0.1em;
}

/* ═══════════════ 信封封蜡动画 ═══════════════ */
.seal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(5, 5, 15, 0.85);
  backdrop-filter: blur(16px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.seal-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
}

/* 信件纸 */
.seal-letter {
  position: relative;
  width: 80px;
  height: 100px;
  background: linear-gradient(180deg, #fdfaf7 0%, #f0ebe0 100%);
  border-radius: 4px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.letter-paper-icon {
  font-size: 2rem;
}

/* 折叠动画 */
.seal-letter.folding {
  animation: letter-fold 0.7s cubic-bezier(0.4, 0, 0.6, 1) forwards;
}

/* 折叠后 */
.seal-letter.folded {
  transform: scaleY(0.08);
  height: 100px;
}

/* 蜡滴 */
.wax-drip {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 50px;
  height: 50px;
  background: radial-gradient(circle at 40% 35%, #e8c89e, #c8935f 40%, #8b5a2b 100%);
  border-radius: 50%;
  clip-path: circle(0% at 50% 0%);
  animation: wax-drip 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  box-shadow:
    0 2px 8px rgba(139, 90, 43, 0.4),
    inset 0 1px 2px rgba(255, 255, 255, 0.3);
}

.wax-drip::after {
  content: '';
  position: absolute;
  top: 10%;
  left: 10%;
  width: 30%;
  height: 60%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.15), transparent);
  transform: skewX(-10deg);
  animation: wax-shine 1.5s ease-in-out infinite;
}

/* 火漆印章 */
.wax-seal {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 44px;
  height: 44px;
  background: radial-gradient(circle at 40% 35%, #e8c89e, #c8935f 40%, #8b5a2b 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: seal-stamp 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  box-shadow:
    0 2px 8px rgba(139, 90, 43, 0.4),
    inset 0 1px 2px rgba(255, 255, 255, 0.3);
}

.seal-mark {
  font-size: 1.2rem;
  color: rgba(0, 0, 0, 0.4);
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.2);
}

/* 升空 */
.seal-letter.launching {
  background: transparent;
  box-shadow: none;
  animation: letter-launch 1.2s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

.launch-envelope {
  font-size: 3rem;
  color: var(--color-gold);
  filter: drop-shadow(0 0 12px rgba(200, 147, 95, 0.5));
  animation: letter-launch 1.2s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

.launch-trail {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.trail-particle {
  position: absolute;
  width: 4px;
  height: 4px;
  background: var(--color-gold);
  border-radius: 50%;
  animation: trail-fade 0.8s ease-out forwards;
  opacity: 0;
}

@keyframes trail-fade {
  0%   { opacity: 0.8; transform: translate(0, 0) scale(1); }
  100% { opacity: 0; transform: translate(var(--tx, 20px), var(--ty, -40px)) scale(0); }
}

.trail-particle:nth-child(1)  { --tx: 10px;  --ty: -30px; animation-delay: 0.05s; }
.trail-particle:nth-child(2)  { --tx: -8px;  --ty: -45px; animation-delay: 0.1s; }
.trail-particle:nth-child(3)  { --tx: 15px;  --ty: -55px; animation-delay: 0.15s; }
.trail-particle:nth-child(4)  { --tx: -12px; --ty: -60px; animation-delay: 0.2s; }
.trail-particle:nth-child(5)  { --tx: 6px;   --ty: -70px; animation-delay: 0.25s; }
.trail-particle:nth-child(6)  { --tx: -10px; --ty: -80px; animation-delay: 0.3s; }
.trail-particle:nth-child(7)  { --tx: 8px;   --ty: -90px; animation-delay: 0.35s; }
.trail-particle:nth-child(8)  { --tx: -5px;  --ty: -100px; animation-delay: 0.4s; }

/* 化作星辰 */
.star-burst {
  position: relative;
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.star-core {
  font-size: 2rem;
  color: var(--color-gold);
  animation: envelope-open 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  filter: drop-shadow(0 0 20px rgba(200, 147, 95, 0.8));
}

.star-ray {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 3px;
  height: 30px;
  background: linear-gradient(180deg, var(--color-gold), transparent);
  border-radius: 2px;
  transform-origin: bottom center;
  transform: translate(-50%, -100%) rotate(var(--ray-angle));
  animation: ray-expand 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  opacity: 0;
}

@keyframes ray-expand {
  0%   { opacity: 0; transform: translate(-50%, -100%) rotate(var(--ray-angle)) scaleY(0); }
  100% { opacity: 0.6; transform: translate(-50%, -100%) rotate(var(--ray-angle)) scaleY(1); }
}

/* 标签文字 */
.seal-label {
  font-family: var(--font-display);
  font-size: 1.1rem;
  color: rgba(255, 255, 255, 0.7);
  letter-spacing: 0.08em;
}

.seal-label-success {
  font-size: 1.5rem;
  color: var(--color-gold);
  font-weight: 600;
}

.seal-sublabel {
  font-family: var(--font-body);
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.35);
  text-align: center;
  line-height: 1.7;
}

.success-tip-inline {
  padding: 0.6rem 1.2rem;
  background: rgba(200, 147, 95, 0.08);
  border: 1px solid rgba(200, 147, 95, 0.15);
  border-radius: 100px;
  font-family: var(--font-ui);
  font-size: 0.75rem;
  color: rgba(200, 147, 95, 0.6);
}

/* ═══════════════ 响应式 ═══════════════ */
@media (max-width: 768px) {
  .form-container {
    grid-template-columns: 1fr;
  }

  .form-decoration {
    flex-direction: row;
    order: -1;
  }

  .decoration-card {
    flex: 1;
  }

  .navbar-inner {
    padding: 0 1rem;
  }

  .hero {
    padding: 6rem 1.5rem 4rem;
  }

  .form-section {
    padding: 0 1rem 4rem;
  }

  .form-card {
    padding: 1.8rem 1.2rem;
  }
}

@media (max-width: 480px) {
  .form-decoration {
    flex-direction: column;
  }
}
</style>
