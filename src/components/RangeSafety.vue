<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from '../i18n/index.js'

/** The in-flight Range Safety decision of the game: 8 seconds to destroy the rocket or let it fly. */
const { t } = useI18n()
const SECONDS = 8
const root = ref(null)
const left = ref(SECONDS)
const result = ref('') // '' | destroy | fly | timeout
const running = ref(false)
let raf = 0
let t0 = 0
let io = null

const stopClock = () => {
  if (raf) cancelAnimationFrame(raf)
  raf = 0
  running.value = false
}
const loop = (now) => {
  const el = (now - t0) / 1000
  left.value = Math.max(0, SECONDS - el)
  if (left.value <= 0) {
    stopClock()
    result.value = 'timeout'
    return
  }
  raf = requestAnimationFrame(loop)
}
const arm = () => {
  stopClock()
  result.value = ''
  left.value = SECONDS
  running.value = true
  t0 = performance.now()
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return // no timer: decide at your pace
  raf = requestAnimationFrame(loop)
}
const decide = (r) => {
  stopClock()
  result.value = r
}
onMounted(() => {
  io = new IntersectionObserver((es) => {
    if (es[0].isIntersecting && !running.value && !result.value) arm()
  }, { threshold: 0.95 })
  if (root.value) io.observe(root.value)
})
onBeforeUnmount(() => {
  stopClock()
  if (io) io.disconnect()
})
const C = 2 * Math.PI * 34
</script>

<template>
  <div ref="root" class="rso" :class="{ 'rso--done': result, ['rso--' + result]: result }">
    <div class="rso__top">
      <svg class="rso__ring" viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="34" class="bg" />
        <circle cx="40" cy="40" r="34" class="fg" :style="{ strokeDasharray: C, strokeDashoffset: C * (1 - left / SECONDS) }" />
        <text x="40" y="47" text-anchor="middle">{{ Math.ceil(left) }}</text>
      </svg>
      <div>
        <p class="rso__label">{{ t('home.rso.title') }}</p>
        <p class="rso__alert"><span class="rso__beacon" aria-hidden="true"></span>{{ t('home.rso.alert') }}</p>
      </div>
    </div>
    <div v-if="!result" class="rso__btns">
      <button type="button" class="btn rso__destroy" @click="decide('destroy')">💥 {{ t('home.rso.destroy') }}</button>
      <button type="button" class="btn btn--ghost" @click="decide('fly')">🚀 {{ t('home.rso.fly') }}</button>
    </div>
    <div v-else class="rso__out" aria-live="polite">
      <p>{{ result === 'destroy' ? t('home.rso.destroyed') : result === 'fly' ? t('home.rso.flew') : t('home.rso.timeout') }}</p>
      <button type="button" class="btn btn--ghost" @click="arm">↻ {{ t('home.rso.replay') }}</button>
    </div>
    <span v-if="result === 'destroy'" class="rso__boom" aria-hidden="true"></span>
  </div>
</template>

<style scoped>
.rso {
  position: relative;
  overflow: hidden;
  padding: 22px;
  background: linear-gradient(160deg, rgba(60, 10, 12, 0.92), rgba(20, 6, 10, 0.95));
  border: 1px solid rgba(255, 90, 74, 0.7);
  box-shadow: 0 0 0 4px rgba(255, 90, 74, 0.1), 0 30px 80px rgba(0, 0, 0, 0.5);
  clip-path: polygon(18px 0, 100% 0, 100% 100%, 0 100%, 0 18px);
  color: #ffe7e3;
}
.rso__top {
  display: flex;
  gap: 16px;
  align-items: center;
}
.rso__ring {
  width: 80px;
  height: 80px;
  flex: none;
  transform: rotate(-90deg);
}
.rso__ring text {
  transform: rotate(90deg);
  transform-origin: 40px 40px;
  fill: #fff;
  font: 900 22px var(--font-display);
}
.rso__ring circle {
  fill: none;
  stroke-width: 6;
}
.rso__ring .bg {
  stroke: rgba(255, 255, 255, 0.12);
}
.rso__ring .fg {
  stroke: #ff5a4a;
  stroke-linecap: round;
}
.rso__label {
  font: 900 1.25rem var(--font-display);
  text-transform: uppercase;
  color: #fff;
}
.rso__alert {
  margin-top: 4px;
  display: flex;
  gap: 8px;
  align-items: center;
  color: #ffb3a8;
  font-weight: 600;
}
.rso__beacon {
  width: 10px;
  height: 10px;
  flex: none;
  border-radius: 50%;
  background: #ff3b3b;
  box-shadow: 0 0 12px #ff3b3b;
  animation: blink 0.6s infinite;
}
.rso__btns {
  margin-top: 18px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.rso__btns .btn--ghost,
.rso__out .btn--ghost {
  color: #fff;
}
.rso__destroy {
  background: #ff5a4a;
}
.rso__out {
  margin-top: 16px;
  display: grid;
  gap: 12px;
  justify-items: start;
}
.rso__out p {
  color: #fff;
  font-size: 1rem;
}
.rso--destroy {
  border-color: #ffb347;
}
.rso--fly {
  border-color: var(--cyan);
}
.rso__boom {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(circle at 70% 30%, rgba(255, 240, 200, 0.95), rgba(255, 140, 40, 0.6) 20%, rgba(255, 60, 20, 0) 55%);
  animation: boom 0.9s ease-out forwards;
}
@keyframes boom {
  from {
    opacity: 1;
    transform: scale(0.4);
  }
  to {
    opacity: 0;
    transform: scale(1.6);
  }
}
@keyframes blink {
  50% {
    opacity: 0.3;
  }
}
</style>
