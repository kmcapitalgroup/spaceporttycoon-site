<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from '../i18n/index.js'

/**
 * The campaign "Feuille de route": ten chapters from Earth orbit to the Large Magellanic Cloud.
 * Desktop: the section is pinned and vertical scrolling flies along a horizontal route.
 * Phones and reduced motion: a swipeable row with scroll snapping.
 */
const { t } = useI18n()
const chapters = computed(() => t('home.road.chapters'))
const sec = ref(null)
const track = ref(null)
const p = ref(0)
const pinned = ref(false)
let onScroll = null
let onResize = null

const measure = () => {
  pinned.value = window.innerWidth >= 900 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
onMounted(() => {
  measure()
  onScroll = () => {
    if (!pinned.value || !sec.value) return
    const r = sec.value.getBoundingClientRect()
    const total = r.height - window.innerHeight
    p.value = Math.min(1, Math.max(0, -r.top / Math.max(1, total)))
  }
  onResize = () => {
    measure()
    onScroll()
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)
  onScroll()
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
})
const active = computed(() => Math.min(chapters.value.length - 1, Math.round(p.value * (chapters.value.length - 1))))
const shift = computed(() => {
  if (!pinned.value || !track.value) return 0
  const max = track.value.scrollWidth - window.innerWidth + 80
  return -p.value * Math.max(0, max)
})
</script>

<template>
  <section id="missions" ref="sec" class="road on-dark" :class="{ 'is-pinned': pinned }" :style="pinned ? { height: chapters.length * 55 + 'vh' } : {}" aria-labelledby="road-title">
    <div class="road__sticky">
      <div class="road__stars" aria-hidden="true" :style="{ transform: `translateX(${shift * 0.08}px)` }"></div>
      <header class="wrap road__head">
        <p class="eyebrow">{{ t('home.ch') }} 04</p>
        <h2 id="road-title">{{ t('home.road.title') }}</h2>
        <p class="road__lead">{{ t('home.road.text') }}</p>
      </header>

      <div class="road__meter" aria-hidden="true">
        <div class="road__line"><i :style="{ transform: `scaleX(${pinned ? p : 1})` }"></i></div>
        <span class="road__dist">{{ chapters[active].dist }}</span>
      </div>

      <ol ref="track" class="road__track" :style="{ transform: `translate3d(${shift}px,0,0)` }">
        <li v-for="(c, i) in chapters" :key="c.title" class="stop" :class="{ 'is-on': !pinned || i <= active + 0, 'is-grail': i === chapters.length - 1 }">
          <div class="body" :class="'body--' + c.body" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
          <p class="stop__n">{{ t('home.ch') }} {{ String(i + 1).padStart(2, '0') }}<template v-if="i === chapters.length - 1"> · {{ t('home.road.grail') }}</template></p>
          <h3>{{ c.title }}</h3>
          <p class="stop__place">{{ c.place }}</p>
          <p class="stop__dist">{{ c.dist }}</p>
        </li>
      </ol>
      <p v-if="pinned" class="road__hint" :style="{ opacity: p > 0.04 ? 0 : 1 }" aria-hidden="true">{{ t('home.road.hint') }} ↓</p>
    </div>
  </section>
</template>

<style scoped>
.road {
  position: relative;
  background: radial-gradient(120% 80% at 50% 0%, #0b1a3d 0%, #050b1d 60%);
  color: #dcecfb;
}
.road__sticky {
  position: relative;
  overflow: hidden;
  padding: clamp(72px, 10vw, 120px) 0 60px;
}
.is-pinned .road__sticky {
  position: sticky;
  top: 0;
  height: 100vh;
  padding: calc(var(--header-h) + 28px) 0 0;
  display: flex;
  flex-direction: column;
}
.road__stars {
  position: absolute;
  inset: 0 -20%;
  pointer-events: none;
  background-image:
    radial-gradient(1px 1px at 20% 30%, #fff, transparent),
    radial-gradient(1px 1px at 70% 60%, #cfe6ff, transparent),
    radial-gradient(1.5px 1.5px at 40% 80%, #fff, transparent),
    radial-gradient(1px 1px at 85% 20%, #fff, transparent),
    radial-gradient(1px 1px at 10% 70%, #ffe8c4, transparent);
  background-size: 260px 260px;
  opacity: 0.7;
}
.road__head {
  position: relative;
}
.road__head h2 {
  color: #fff;
  max-width: 18ch;
}
.road__lead {
  margin-top: 12px;
  max-width: 40rem;
  font-size: var(--fs-md);
}
.road__meter {
  position: relative;
  width: min(100% - 2 * max(20px, 4vw), var(--wrap));
  margin: 26px auto 0;
  display: flex;
  align-items: center;
  gap: 16px;
}
.road__line {
  flex: 1;
  height: 2px;
  background: rgba(86, 214, 255, 0.2);
}
.road__line i {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, var(--cyan), var(--amber));
  transform-origin: 0 50%;
  box-shadow: 0 0 12px rgba(255, 194, 58, 0.7);
}
.road__dist {
  min-width: 12ch;
  text-align: right;
  font: 900 clamp(1rem, 0.8rem + 0.8vw, 1.5rem) var(--font-display);
  color: var(--amber);
  font-variant-numeric: tabular-nums;
}
.road__track {
  list-style: none;
  margin: 0;
  padding: 30px max(20px, 4vw) 40px;
  display: flex;
  gap: clamp(20px, 3vw, 48px);
  will-change: transform;
}
.is-pinned .road__track {
  flex: 1;
  align-items: center;
  padding-left: max(max(20px, 4vw), (100vw - var(--wrap)) / 2);
}
.road:not(.is-pinned) .road__track {
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
}
.stop {
  flex: none;
  width: clamp(230px, 24vw, 300px);
  scroll-snap-align: start;
  opacity: 0.35;
  transform: translateY(16px);
  transition: opacity 0.5s ease, transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.stop.is-on {
  opacity: 1;
  transform: none;
}
.stop__n {
  margin-top: 18px;
  font: 700 0.72rem var(--font-display);
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--cyan);
}
.stop h3 {
  margin-top: 6px;
  font-size: 1.35rem;
  color: #fff;
}
.stop__place {
  margin-top: 4px;
  color: #a9bfd6;
}
.stop__dist {
  margin-top: 6px;
  font: 700 0.95rem var(--font-display);
  color: var(--amber);
}
.is-grail h3 {
  background: linear-gradient(90deg, #ffe08a, var(--orange));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.is-grail .stop__n {
  color: var(--amber);
}
.road__hint {
  position: absolute;
  left: 50%;
  bottom: 22px;
  transform: translateX(-50%);
  font-size: 0.78rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #9fb7d0;
  transition: opacity 0.4s ease;
}

/* ── Celestial bodies (pure CSS) ── */
.body {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
}
.body > span {
  display: none;
}
.body::before {
  content: '';
  width: 64%;
  aspect-ratio: 1;
  border-radius: 50%;
}
.body--earth::before {
  background:
    radial-gradient(circle at 32% 30%, rgba(255, 255, 255, 0.35), transparent 30%),
    radial-gradient(ellipse 30% 18% at 35% 45%, #3fae5a 60%, transparent 62%),
    radial-gradient(ellipse 22% 30% at 66% 58%, #4fbf65 60%, transparent 62%),
    radial-gradient(ellipse 40% 10% at 50% 22%, rgba(255, 255, 255, 0.8) 50%, transparent 60%),
    radial-gradient(circle at 70% 70%, #0b3e8a, #1d6fd1 60%, #49a6ff);
  box-shadow: inset -26px -20px 40px rgba(0, 0, 20, 0.75), 0 0 40px rgba(73, 166, 255, 0.55), 0 0 0 6px rgba(120, 190, 255, 0.12);
}
.body--moon::before,
.body--moonbase::before {
  background:
    radial-gradient(circle at 30% 35%, #8e939b 8%, transparent 9%),
    radial-gradient(circle at 62% 30%, #8e939b 5%, transparent 6%),
    radial-gradient(circle at 55% 65%, #7f848c 11%, transparent 12%),
    radial-gradient(circle at 25% 68%, #8e939b 6%, transparent 7%),
    radial-gradient(circle at 40% 35%, #eceff2, #b9bec6 60%, #8e939b);
  box-shadow: inset -26px -20px 40px rgba(0, 0, 0, 0.7), 0 0 30px rgba(220, 230, 255, 0.25);
}
.body--mars::before,
.body--colony::before {
  background:
    radial-gradient(ellipse 40% 8% at 50% 12%, rgba(255, 255, 255, 0.85) 50%, transparent 60%),
    radial-gradient(ellipse 30% 14% at 40% 55%, #8c2f15 50%, transparent 60%),
    radial-gradient(circle at 38% 35%, #ffa070, #d9542a 55%, #8c2f15);
  box-shadow: inset -26px -20px 40px rgba(20, 0, 0, 0.75), 0 0 40px rgba(255, 110, 60, 0.45);
}
.body--moonbase::after,
.body--colony::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 22%;
  width: 22%;
  aspect-ratio: 2 / 1;
  transform: translateX(-50%);
  border-radius: 999px 999px 0 0;
  background: linear-gradient(90deg, #e8edf2, #fff 40%, #b9c4cf);
  box-shadow: 18px 4px 0 -6px #dfe6ee, -18px 4px 0 -6px #dfe6ee, 0 0 18px rgba(86, 214, 255, 0.8);
  border-bottom: 3px solid var(--orange);
}
.body--jupiter::before {
  background:
    radial-gradient(ellipse 12% 7% at 62% 62%, #b5502e 60%, transparent 70%),
    repeating-linear-gradient(180deg, #e9c9a0 0 7%, #c98d5c 7% 12%, #f1dcc0 12% 18%, #b9764a 18% 22%);
  box-shadow: inset -30px -22px 44px rgba(20, 8, 0, 0.75), 0 0 40px rgba(240, 190, 140, 0.35);
}
.body--jupiter::after {
  content: '';
  position: absolute;
  right: 6%;
  top: 14%;
  width: 11%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #fffaf0, #d9c9a8);
  box-shadow: inset -4px -3px 6px rgba(0, 0, 0, 0.6);
}
.body--saturn::before {
  width: 50%;
  background: repeating-linear-gradient(180deg, #f3dfb4 0 9%, #d9b97f 9% 15%, #efd6a4 15% 24%);
  box-shadow: inset -24px -18px 36px rgba(20, 10, 0, 0.7), 0 0 30px rgba(240, 210, 150, 0.35);
}
.body--saturn::after {
  content: '';
  position: absolute;
  width: 96%;
  height: 22%;
  border-radius: 50%;
  border: 10px solid rgba(232, 210, 160, 0.75);
  border-top-color: rgba(232, 210, 160, 0.25);
  transform: rotate(-16deg);
  box-shadow: 0 0 16px rgba(240, 210, 150, 0.3);
}
.body--centauri::before {
  width: 40%;
  background: radial-gradient(circle, #fffbe6, #ffd86b 45%, rgba(255, 170, 40, 0) 70%);
  box-shadow: 0 0 60px 20px rgba(255, 210, 100, 0.45);
  transform: translate(-22%, -8%);
  animation: pulse 4s ease-in-out infinite;
}
.body--centauri::after {
  content: '';
  position: absolute;
  width: 26%;
  aspect-ratio: 1;
  border-radius: 50%;
  transform: translate(48%, 28%);
  background: radial-gradient(circle, #fff3dc, #ffa94a 45%, rgba(255, 120, 30, 0) 70%);
  box-shadow: 0 0 40px 14px rgba(255, 150, 60, 0.45);
}
.body--trappist::before {
  width: 34%;
  background: radial-gradient(circle, #ffd2c0, #ff5a3a 45%, rgba(200, 30, 20, 0) 72%);
  box-shadow: 0 0 60px 18px rgba(255, 80, 50, 0.45);
  animation: pulse 3s ease-in-out infinite;
}
.body--trappist > span {
  display: block;
  position: absolute;
  left: 50%;
  top: 50%;
  width: 7%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #d9e6ff, #5f7fae);
  box-shadow: inset -3px -2px 4px rgba(0, 0, 0, 0.7);
  animation: orbit calc(6s + var(--i) * 2.2s) linear infinite;
  --r: calc(52px + var(--i) * 11px);
}
.body--trappist > span:nth-child(1) { --i: 0; }
.body--trappist > span:nth-child(2) { --i: 1; }
.body--trappist > span:nth-child(3) { --i: 2; }
.body--trappist > span:nth-child(4) { --i: 3; }
.body--trappist > span:nth-child(5) { --i: 4; }
.body--trappist > span:nth-child(6) { --i: 5; }
.body--trappist > span:nth-child(7) { --i: 6; }
.body--lmc::before {
  width: 88%;
  aspect-ratio: 2 / 1;
  background:
    radial-gradient(ellipse 18% 30% at 46% 50%, rgba(255, 250, 230, 0.95), transparent 70%),
    radial-gradient(ellipse 50% 40% at 50% 50%, rgba(170, 140, 255, 0.55), transparent 70%),
    conic-gradient(from 40deg, rgba(120, 180, 255, 0.0), rgba(120, 180, 255, 0.45), rgba(255, 170, 220, 0.0), rgba(255, 210, 140, 0.4), rgba(120, 180, 255, 0));
  filter: blur(4px);
  border-radius: 50%;
  transform: rotate(-18deg);
  animation: glowy 6s ease-in-out infinite;
  box-shadow: 0 0 80px 10px rgba(160, 130, 255, 0.35);
}
.is-grail .body::after {
  content: '';
  position: absolute;
  inset: 8%;
  border-radius: 50%;
  border: 1px dashed rgba(255, 194, 58, 0.55);
  animation: spin 30s linear infinite reverse;
}
@keyframes spin {
  to {
    rotate: 360deg;
  }
}
@keyframes pulse {
  50% {
    filter: brightness(1.2);
    scale: 1.05;
  }
}
@keyframes glowy {
  50% {
    filter: blur(4px) brightness(1.3);
  }
}
@keyframes orbit {
  from {
    transform: translate(-50%, -50%) rotate(0turn) translateX(var(--r)) rotate(0turn);
  }
  to {
    transform: translate(-50%, -50%) rotate(1turn) translateX(var(--r)) rotate(-1turn);
  }
}
@media (prefers-reduced-motion: reduce) {
  .body::before,
  .body > span {
    animation: none !important;
  }
}
</style>
