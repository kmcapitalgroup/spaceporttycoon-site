<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from '../i18n/index.js'

/**
 * Playable mini control room: go/no-go checks, a countdown, a weather HOLD with the game's
 * three choices (wait for the window, take the risk, insure the rocket), then liftoff.
 */
const { t } = useI18n()
const checks = computed(() => t('home.control.checks'))
const step = ref('idle') // idle | checks | count | hold | done
const okCount = ref(0)
const tMinus = ref(10)
const risk = ref(3)
const choice = ref('')
let timer = 0

const clear = () => {
  if (timer) clearTimeout(timer)
  timer = 0
}
const after = (ms, fn) => {
  clear()
  timer = setTimeout(fn, ms)
}
const tick = () => {
  if (tMinus.value === 4 && !choice.value) {
    step.value = 'hold'
    return
  }
  if (tMinus.value <= 0) {
    step.value = 'done'
    return
  }
  tMinus.value -= 1
  after(tMinus.value <= 3 ? 700 : 520, tick)
}
const start = () => {
  clear()
  step.value = 'checks'
  okCount.value = 0
  tMinus.value = 10
  risk.value = 3
  choice.value = ''
  const next = () => {
    okCount.value += 1
    if (okCount.value < checks.value.length) after(420, next)
    else after(500, () => {
      step.value = 'count'
      tick()
    })
  }
  after(380, next)
}
const decide = (c) => {
  choice.value = c
  if (c === 'wait') risk.value = 2
  if (c === 'risk') risk.value = 9
  step.value = 'count'
  after(1600, tick)
}
onBeforeUnmount(clear)
const two = (n) => String(n).padStart(2, '0')
</script>

<template>
  <div class="cr" :class="'cr--' + step">
    <div class="cr__panel">
      <header class="cr__head">
        <span>1. {{ t('home.control.panel') }}</span>
      </header>
      <ul class="cr__checks">
        <li v-for="(c, i) in checks" :key="c" :class="{ ok: okCount > i || step === 'count' || step === 'hold' || step === 'done' }">
          <i aria-hidden="true"></i>{{ c }} <b>{{ t('home.control.ok') }}</b>
        </li>
        <li class="cr__risk" :class="{ up: risk > 3, down: risk < 3 }">
          <i aria-hidden="true">!</i>{{ t('home.control.risk') }} <b>{{ risk }} %</b>
          <span v-if="choice === 'insure'" class="cr__shield" :title="t('home.control.choices.insure')">🛡</span>
        </li>
      </ul>
      <div class="cr__clock" aria-live="off">
        <small>{{ t('home.control.countdown') }}</small>
        <strong :class="{ red: tMinus <= 3 && step !== 'idle' }">00:00:{{ two(tMinus) }}</strong>
      </div>
      <button v-if="step === 'idle'" type="button" class="btn cr__go" @click="start">{{ t('home.control.start') }}</button>
      <button v-else-if="step === 'done'" type="button" class="btn btn--ghost cr__go" @click="start">↻ {{ t('home.control.again') }}</button>
      <p v-else class="cr__status" aria-live="polite">
        <template v-if="choice">{{ t('home.control.outcomes.' + choice) }}</template>
        <template v-else>{{ step === 'checks' ? '…' : '' }}</template>
      </p>
    </div>

    <transition name="pop">
      <div v-if="step === 'hold'" class="cr__hold" role="alertdialog" aria-labelledby="hold-title">
        <p id="hold-title" class="cr__holdtitle"><span class="cr__beacon" aria-hidden="true"></span>{{ t('home.control.hold') }}</p>
        <div class="cr__choices">
          <button type="button" class="btn" @click="decide('wait')">{{ t('home.control.choices.wait') }}</button>
          <button type="button" class="btn cr__danger" @click="decide('risk')">{{ t('home.control.choices.risk') }}</button>
          <button type="button" class="btn btn--ghost" @click="decide('insure')">{{ t('home.control.choices.insure') }}</button>
        </div>
      </div>
    </transition>

    <div v-if="step === 'done'" class="cr__lift" aria-live="polite">
      <span class="cr__rocket" aria-hidden="true"><i></i></span>
      <strong>{{ t('home.control.liftoff') }}</strong>
    </div>
  </div>
</template>

<style scoped>
.cr {
  position: relative;
  min-height: 460px;
}
.cr__panel {
  position: relative;
  max-width: 420px;
  padding: 0 0 18px;
  background: rgba(9, 24, 50, 0.92);
  border: 1px solid var(--line);
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(86, 214, 255, 0.08) inset;
  backdrop-filter: blur(8px);
}
.cr__head {
  padding: 10px 18px;
  background: linear-gradient(90deg, #1667c9, rgba(22, 103, 201, 0));
  font: 900 1.1rem var(--font-display);
  text-transform: uppercase;
  color: #fff;
  clip-path: polygon(0 0, 92% 0, 100% 100%, 0 100%);
}
.cr__checks {
  list-style: none;
  margin: 14px 18px 0;
  padding: 0;
  display: grid;
  gap: 6px;
}
.cr__checks li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  background: rgba(255, 255, 255, 0.04);
  color: #8aa2bb;
  font-weight: 600;
  transition: color 0.25s ease, background-color 0.25s ease;
}
.cr__checks li i {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid currentColor;
  flex: none;
  display: grid;
  place-items: center;
  font-style: normal;
  font-size: 0.8rem;
}
.cr__checks li b {
  margin-left: auto;
  opacity: 0;
  transition: opacity 0.25s ease;
}
.cr__checks li.ok {
  color: #e8f4ff;
}
.cr__checks li.ok i {
  background: #22c55e;
  border-color: #22c55e;
}
.cr__checks li.ok i::after {
  content: '✓';
  color: #fff;
}
.cr__checks li.ok b {
  opacity: 1;
  color: #4be36a;
}
.cr__risk {
  color: var(--amber) !important;
}
.cr__risk i {
  border-color: var(--amber) !important;
  background: none !important;
}
.cr__risk b {
  opacity: 1 !important;
  color: var(--amber) !important;
  transition: transform 0.3s ease;
}
.cr__risk.up b {
  color: #ff5a4a !important;
  transform: scale(1.25);
}
.cr__risk.down b {
  color: #4be36a !important;
}
.cr__shield {
  margin-left: 6px;
}
.cr__clock {
  margin: 14px 18px 0;
  padding: 14px;
  text-align: center;
  border: 1px solid var(--line);
  background: rgba(4, 12, 28, 0.7);
}
.cr__clock small {
  display: block;
  font: 700 0.72rem var(--font-display);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #9fd0f7;
}
.cr__clock strong {
  display: block;
  font: 900 2.6rem/1.1 var(--font-display);
  font-variant-numeric: tabular-nums;
  color: var(--amber);
  transition: color 0.2s ease;
}
.cr__clock strong.red {
  color: #ff4a3a;
  text-shadow: 0 0 20px rgba(255, 74, 58, 0.6);
}
.cr__go {
  margin: 16px 18px 0;
  width: calc(100% - 36px);
}
.cr__status {
  margin: 14px 18px 0;
  min-height: 3em;
  color: #cfe0f0;
  font-size: 0.95rem;
}
.cr__hold {
  position: absolute;
  z-index: 3;
  left: clamp(0px, 22vw, 300px);
  top: 34%;
  width: min(480px, 92vw);
  padding: 18px;
  background: rgba(40, 8, 8, 0.94);
  border: 1px solid #ff5a4a;
  box-shadow: 0 0 0 4px rgba(255, 90, 74, 0.15), 0 30px 80px rgba(0, 0, 0, 0.6);
}
.cr__holdtitle {
  display: flex;
  align-items: center;
  gap: 10px;
  font: 700 1rem var(--font-display);
  color: #ffd7d2;
}
.cr__beacon {
  width: 12px;
  height: 12px;
  flex: none;
  border-radius: 50%;
  background: #ff3b3b;
  box-shadow: 0 0 14px #ff3b3b;
  animation: blink 0.7s infinite;
}
.cr__choices {
  margin-top: 14px;
  display: grid;
  gap: 8px;
}
.cr__choices .btn {
  width: 100%;
  font-size: 0.85rem;
}
.cr__choices .btn--ghost {
  color: #fff;
}
.cr__danger {
  background: #ff5a4a;
}
.cr__lift {
  position: absolute;
  left: 440px;
  right: 0;
  bottom: 0;
  top: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
}
.cr__lift strong {
  white-space: nowrap;
  font: 900 clamp(2rem, 1.4rem + 2vw, 3.4rem) var(--font-display);
  color: #fff;
  text-shadow: 0 0 30px rgba(255, 160, 60, 0.8);
  animation: pop 0.6s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}
.cr__rocket {
  position: absolute;
  bottom: 0;
  width: 18px;
  height: 70px;
  animation: launch 2.4s cubic-bezier(0.5, 0, 0.9, 0.6) forwards;
}
.cr__rocket::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50% 50% 4px 4px / 30% 30% 4px 4px;
  background: linear-gradient(90deg, #cfd8e3, #fff 40%, #9aa8b8);
}
.cr__rocket i {
  position: absolute;
  left: 50%;
  top: 100%;
  width: 14px;
  height: 120px;
  margin-left: -7px;
  background: linear-gradient(#fff6d8, #ffb347 20%, rgba(255, 90, 30, 0.6) 50%, rgba(255, 90, 30, 0));
  filter: blur(2px);
  border-radius: 50%;
  animation: flick 0.08s infinite alternate;
}
@media (max-width: 799px) {
  .cr__hold {
    left: 0;
    top: 30%;
  }
  .cr__lift {
    left: 0;
    right: 0;
  }
}
.pop-enter-active {
  animation: pop 0.45s cubic-bezier(0.2, 1.4, 0.4, 1);
}
.pop-leave-active {
  transition: opacity 0.25s ease;
}
.pop-leave-to {
  opacity: 0;
}
@keyframes pop {
  from {
    opacity: 0;
    transform: scale(0.85);
  }
}
@keyframes blink {
  50% {
    opacity: 0.3;
  }
}
@keyframes launch {
  0% {
    transform: translateY(0);
  }
  100% {
    transform: translateY(-140vh);
  }
}
@keyframes flick {
  to {
    transform: scaleY(1.15) scaleX(0.9);
  }
}
</style>
