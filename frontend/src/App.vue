<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useTheme } from '@/composables/useTheme'

const { theme, toggleTheme, isDark } = useTheme()

/* ═══════════════════════════════════════════
   光标粒子系统
   ═══════════════════════════════════════════ */
interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  hue: number
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
let particles: Particle[] = []
let animFrameId = 0
let mouseX = -100
let mouseY = -100
let prevMouseX = -100
let prevMouseY = -100
let isMoving = false
let moveTimeout: ReturnType<typeof setTimeout> | null = null

function createParticle(x: number, y: number, speed: number): Particle {
  const angle = Math.random() * Math.PI * 2
  const velocity = (0.5 + Math.random() * 1.5) * speed
  return {
    x,
    y,
    vx: Math.cos(angle) * velocity,
    vy: Math.sin(angle) * velocity - 1,
    life: 1,
    maxLife: 0.6 + Math.random() * 0.8,
    size: 1.5 + Math.random() * 3.5,
    hue: 30 + Math.random() * 15, // warm gold range 30-45
  }
}

function animate() {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // Resize handling
  const dpr = window.devicePixelRatio || 1
  if (canvas.width !== window.innerWidth * dpr) {
    canvas.width = window.innerWidth * dpr
    canvas.height = window.innerHeight * dpr
    canvas.style.width = window.innerWidth + 'px'
    canvas.style.height = window.innerHeight + 'px'
    ctx.scale(dpr, dpr)
  }

  const w = window.innerWidth
  const h = window.innerHeight

  ctx.clearRect(0, 0, w, h)

  // Spawn particles when mouse moves
  if (isMoving) {
    const dx = mouseX - prevMouseX
    const dy = mouseY - prevMouseY
    const dist = Math.sqrt(dx * dx + dy * dy)
    const count = Math.min(Math.floor(dist / 3), 4)

    for (let i = 0; i < count; i++) {
      particles.push(createParticle(
        mouseX + (Math.random() - 0.5) * 8,
        mouseY + (Math.random() - 0.5) * 8,
        Math.min(dist / 10, 3)
      ))
    }
    prevMouseX = mouseX
    prevMouseY = mouseY
  }

  // Update & draw particles
  particles = particles.filter(p => p.life > 0)

  for (const p of particles) {
    p.x += p.vx
    p.y += p.vy
    p.life -= 0.012 / p.maxLife
    p.vx *= 0.99
    p.vy *= 0.99

    const alpha = p.life * 0.6
    const size = p.size * p.life

    ctx.beginPath()
    ctx.arc(p.x, p.y, size, 0, Math.PI * 2)
    ctx.fillStyle = `hsla(${p.hue}, 70%, 65%, ${alpha})`
    ctx.shadowColor = `hsla(${p.hue}, 80%, 60%, ${alpha * 0.5})`
    ctx.shadowBlur = size * 3
    ctx.fill()
  }

  // Limit particles
  if (particles.length > 80) {
    particles = particles.slice(-80)
  }

  ctx.shadowBlur = 0
  animFrameId = requestAnimationFrame(animate)
}

function onMouseMove(e: MouseEvent) {
  prevMouseX = mouseX === -100 ? e.clientX : mouseX
  prevMouseY = mouseY === -100 ? e.clientY : mouseY
  mouseX = e.clientX
  mouseY = e.clientY
  isMoving = true

  if (moveTimeout) clearTimeout(moveTimeout)
  moveTimeout = setTimeout(() => {
    isMoving = false
  }, 100)
}

function onMouseLeave() {
  isMoving = false
}

onMounted(() => {
  animFrameId = requestAnimationFrame(animate)
  window.addEventListener('mousemove', onMouseMove, { passive: true })
  window.addEventListener('mouseleave', onMouseLeave)
})

onUnmounted(() => {
  cancelAnimationFrame(animFrameId)
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseleave', onMouseLeave)
  if (moveTimeout) clearTimeout(moveTimeout)
})
</script>

<template>
  <canvas ref="canvasRef" id="particle-canvas"></canvas>
  <router-view v-slot="{ Component }">
    <Transition name="page" mode="out-in">
      <component :is="Component" />
    </Transition>
  </router-view>
</template>
