<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { adminLogin } from '@/api'

const router = useRouter()
const form = reactive({ username: '', password: '' })
const loading = ref(false)
const error = ref('')
const showPwd = ref(false)
const focusedField = ref('')

async function handleLogin() {
  error.value = ''

  if (!form.username || !form.password) {
    error.value = '请输入用户名和密码'
    return
  }

  loading.value = true
  try {
    const res = await adminLogin(form)
    localStorage.setItem('admin_token', res.data.data.token)
    router.push('/admin/dashboard')
  } catch (err: any) {
    error.value = err.response?.data?.message || '登录失败，请稍后重试'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login">
    <!-- 暗色背景 -->
    <div class="login-bg">
      <div class="login-cosmos"></div>
      <div class="login-nebula"></div>
      <div
        v-for="i in 40"
        :key="'ls-' + i"
        class="login-star"
        :style="{
          left: (i * 17 + 5) % 100 + '%',
          top: (i * 23 + 3) % 100 + '%',
          animationDelay: (i * 0.25) + 's',
          opacity: 0.1 + (i % 4) * 0.06,
        }"
      ></div>
    </div>

    <div class="login-container">
      <!-- 返回链接 -->
      <div class="login-header">
        <router-link to="/" class="login-back">
          <span class="login-back-arrow">←</span>
          返回首页
        </router-link>
      </div>

      <!-- 登录卡片 -->
      <div class="login-card">
        <div class="login-card-accent"></div>
        <div class="login-card-inner">
          <!-- 图标 -->
          <div class="login-icon-wrap">
            <div class="login-icon-orb">
              <span class="orb-core">✦</span>
              <span class="orb-ring"></span>
            </div>
          </div>

          <h1 class="login-title">档案馆入口</h1>
          <p class="login-desc">登录以查看时光信件</p>

          <form @submit.prevent="handleLogin" class="login-form">
            <!-- 用户名 -->
            <div class="field">
              <label class="field-label">用户名</label>
              <div class="field-input-wrap" :class="{ 'field-focused': focusedField === 'username' }">
                <span class="field-prefix">👤</span>
                <input
                  v-model="form.username"
                  type="text"
                  placeholder="admin"
                  class="field-input"
                  @focus="focusedField = 'username'"
                  @blur="focusedField = ''"
                />
              </div>
            </div>

            <!-- 密码 -->
            <div class="field">
              <label class="field-label">密码</label>
              <div class="field-input-wrap" :class="{ 'field-focused': focusedField === 'password' }">
                <span class="field-prefix">🔑</span>
                <input
                  v-model="form.password"
                  :type="showPwd ? 'text' : 'password'"
                  placeholder="••••••"
                  class="field-input"
                  @focus="focusedField = 'password'"
                  @blur="focusedField = ''"
                />
                <button type="button" class="field-toggle" @click="showPwd = !showPwd">
                  {{ showPwd ? '🙈' : '👁' }}
                </button>
              </div>
            </div>

            <!-- 错误提示 -->
            <Transition name="slide-up">
              <div v-if="error" class="login-error">
                <span class="login-error-icon">!</span>
                {{ error }}
              </div>
            </Transition>

            <!-- 登录按钮 -->
            <button
              type="submit"
              class="login-btn btn-shine"
              :class="{ 'login-btn-loading': loading }"
              :disabled="loading"
            >
              <span v-if="loading" class="btn-text">
                <span class="btn-spinner"></span>
                验证中...
              </span>
              <span v-else class="btn-text">进入档案馆</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login {
  position: relative;
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--color-cosmic-bg);
}

.login-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
}

.login-cosmos {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse 80% 50% at 50% 0%, #12122e 0%, #0a0a1a 60%, #060610 100%);
}

.login-nebula {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 35% 25% at 30% 40%, rgba(200, 147, 95, 0.04) 0%, transparent 60%),
    radial-gradient(ellipse 25% 20% at 70% 30%, rgba(180, 130, 80, 0.03) 0%, transparent 60%);
  animation: nebula-drift 25s ease-in-out infinite;
  background-size: 200% 200%;
}

.login-star {
  position: absolute;
  width: 2px;
  height: 2px;
  background: #fff;
  border-radius: 50%;
  animation: star-twinkle 4s ease-in-out infinite;
  pointer-events: none;
}

.login-container {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 1.5rem;
}

.login-header {
  position: fixed;
  top: 1.5rem;
  left: 1.5rem;
}

.login-back {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-ui);
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.3);
  transition: all var(--transition);
  padding: 0.4rem 1rem;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 100px;
  text-decoration: none;
}

.login-back:hover {
  color: rgba(255, 255, 255, 0.7);
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(200, 147, 95, 0.2);
  transform: translateX(-3px);
}

.login-back-arrow {
  transition: transform var(--transition);
}

.login-back:hover .login-back-arrow {
  transform: translateX(-3px);
}

.login-card {
  width: 100%;
  max-width: 400px;
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(32px);
  -webkit-backdrop-filter: blur(32px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: cardIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes cardIn {
  from { opacity: 0; transform: translateY(30px) scale(0.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.login-card-accent {
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--color-gold), transparent);
}

.login-card-inner {
  padding: 2.5rem 2rem;
}

.login-icon-wrap {
  display: flex;
  justify-content: center;
  margin-bottom: 1.25rem;
}

.login-icon-orb {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
}

.orb-core {
  font-size: 1.4rem;
  color: var(--color-gold);
  z-index: 1;
  filter: drop-shadow(0 0 12px rgba(200, 147, 95, 0.5));
  animation: pulse-soft 3s ease-in-out infinite;
}

.orb-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1.5px solid rgba(200, 147, 95, 0.2);
  animation: spin 15s linear infinite;
}

.login-title {
  text-align: center;
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 600;
  color: #e8d5c4;
  margin-bottom: 0.35rem;
  letter-spacing: 0.06em;
}

.login-desc {
  text-align: center;
  font-family: var(--font-ui);
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.25);
  margin-bottom: 2rem;
}

.login-form .field {
  margin-bottom: 1.25rem;
}

.field-label {
  display: block;
  font-family: var(--font-ui);
  font-size: 0.78rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.4);
  margin-bottom: 0.4rem;
}

.field-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
  transition: all var(--transition);
}

.field-focused .field-input {
  border-color: rgba(200, 147, 95, 0.4) !important;
  box-shadow: 0 0 0 4px rgba(200, 147, 95, 0.06);
}

.field-prefix {
  position: absolute;
  left: 0.85rem;
  font-size: 0.85rem;
  pointer-events: none;
  z-index: 1;
  opacity: 0.5;
}

.field-input {
  width: 100%;
  padding: 0.8rem 1rem 0.8rem 2.6rem;
  background: rgba(255, 255, 255, 0.04);
  border: 1.5px solid rgba(255, 255, 255, 0.06);
  border-radius: var(--radius-sm);
  font-size: 0.9375rem;
  color: #fff;
  transition: all var(--transition);
  outline: none;
}

.field-input::placeholder {
  color: rgba(255, 255, 255, 0.12);
}

.field-toggle {
  position: absolute;
  right: 0.75rem;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.2rem;
  font-size: 0.85rem;
  opacity: 0.4;
  transition: opacity var(--transition);
}

.field-toggle:hover {
  opacity: 0.7;
}

.login-error {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-ui);
  font-size: 0.78rem;
  color: #e74c3c;
  justify-content: center;
  margin-bottom: 1rem;
  padding: 0.6rem 1rem;
  background: rgba(231, 76, 60, 0.08);
  border: 1px solid rgba(231, 76, 60, 0.15);
  border-radius: var(--radius-xs);
}

.login-error-icon {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e74c3c;
  color: #fff;
  border-radius: 50%;
  font-size: 0.65rem;
  font-weight: 700;
  flex-shrink: 0;
}

.login-btn {
  width: 100%;
  padding: 0.9rem;
  background: linear-gradient(135deg, var(--color-accent) 0%, #d4a574 100%);
  color: #fff;
  border: none;
  border-radius: var(--radius-sm);
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-spring);
  font-family: var(--font-ui);
  letter-spacing: 0.04em;
}

.login-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(200, 147, 95, 0.35);
}

.login-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.btn-text {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.25);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
</style>
