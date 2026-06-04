<script setup lang="ts">
defineProps<{
  icon?: string
  title?: string
  description?: string
}>()
</script>

<template>
  <div class="empty">
    <div class="empty-visual">
      <span class="empty-icon-main">{{ icon || '📭' }}</span>
      <div class="empty-rings">
        <span v-for="i in 3" :key="i" class="empty-ring" :style="{ animationDelay: (i * 0.4) + 's' }"></span>
      </div>
    </div>
    <h3 class="empty-title">{{ title || '暂无内容' }}</h3>
    <p class="empty-desc">{{ description || '这里还是空的，等待被填满' }}</p>
  </div>
</template>

<style scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
}

.empty-visual {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  margin-bottom: 1.5rem;
}

.empty-icon-main {
  font-size: 2.5rem;
  opacity: 0.4;
  z-index: 1;
  animation: float 4s ease-in-out infinite;
}

.empty-rings {
  position: absolute;
  inset: 0;
}

.empty-ring {
  position: absolute;
  inset: 2px;
  border-radius: 50%;
  border: 1px solid rgba(200, 147, 95, 0.1);
  animation: cosmic-pulse 3s ease-in-out infinite;
  transform-origin: center;
}

.empty-ring:nth-child(2) {
  inset: 8px;
  animation-duration: 4s;
}

.empty-ring:nth-child(3) {
  inset: 14px;
  animation-duration: 5s;
}

.empty-title {
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  margin-bottom: 0.4rem;
}

.empty-desc {
  font-family: var(--font-ui);
  font-size: 0.85rem;
  color: var(--color-text-light);
  max-width: 240px;
  line-height: 1.6;
}
</style>
