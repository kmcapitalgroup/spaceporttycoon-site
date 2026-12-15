<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { asset } from '../config.js'
import { useI18n } from '../i18n/index.js'
import StoreBadges from './StoreBadges.vue'

/**
 * Hero: a real-time Three.js launch (the game's own pad and rockets) behind the title.
 * Server-rendered with the key art as poster; the 3D scene is imported only in the browser,
 * only when WebGL exists, and freezes on a single frame when the visitor asks for reduced motion.
 */
const { t, locale } = useI18n()
const canvas = ref(null)
const dialog = ref(null)
const ready = ref(false)
const state = ref({ phase: 'count', tMinus: 10, alt: 0, speed: 0, rocket: 'cargo' })
let hero = null
let onScroll = null

const two = (n) => String(n).padStart(2, '0')
const fmt = (n) => Math.round(n).toLocaleString(locale.value === 'fr' ? 'fr-FR' : 'en-US')

onMounted(async () => {
  const c = canvas.value
  if (!c) return
  const gl = document.createElement('canvas').getContext('webgl2')
  if (!gl) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  try {
    const { createHero } = await import('../three/heroScene.js')
    let last = ''
    hero = await createHero(c, {
      reduced,
      onState(s) {
        // Only push to Vue when the visible values change (the scene runs at 60 fps).
        const key = `${s.phase}|${s.tMinus}|${Math.round(s.alt / 10)}|${Math.round(s.speed / 10)}|${s.rocket}`
        if (key !== last) {
          last = key
          state.value = s
        }
      },
    })
    ready.value = true
    if (import.meta.env.DEV) window.__hero = hero
    onScroll = () => hero && hero.setScroll(window.scrollY / Math.max(1, window.innerHeight))
    window.addEventListener('scroll', onScroll, { passive: true })
  } catch (e) {
    console.warn('3D hero unavailable', e)
  }
})
onBeforeUnmount(() => {
  if (onScroll) window.removeEventListener('scroll', onScroll)
  if (hero) hero.dispose()
})

const openTrailer = () => {
  const d = dialog.value
  if (d && typeof d.showModal === 'function') {
    d.showModal()
    const v = d.querySelector('video')
    if (v) v.play().catch(() => {})
  } else {
    window.location.href = asset(`/media/video/trailer-${locale.value}.mp4`)
  }
}
const closeTrailer = () => {
  const d = dialog.value
  if (!d) return
  const v = d.querySelector('video')
  if (v) v.pause()
  d.close()
}
</script>

<template>
  <section class="hero on-dark" :class="{ 'is-ready': ready }" aria-labelledby="hero-title">
    <picture class="hero__poster" aria-hidden="true">
      <source type="image/avif" :srcset="`${asset('/media/hero/base-1600.avif')} 1600w, ${asset('/media/hero/base-2400.avif')} 2400w`" sizes="100vw" />
      <img :src="asset('/media/hero/base-1600.webp')" alt="" width="2400" height="1350" fetchpriority="high" decoding="async" />
    </picture>
    <canvas ref="canvas" class="hero__gl" role="img" :aria-label="t('home.canvasLabel')"></canvas>
    <div class="hero__shade" aria-hidden="true"></div>

    <!-- Mission HUD over the scene -->
    <div class="hud-live" aria-hidden="true">
      <span class="hud-live__dot"></span>{{ t('home.live') }}
    </div>
    <div class="count" aria-hidden="true">
      <p class="count__phase">{{ t('home.phases.' + state.phase) }}</p>
      <p class="count__clock">
        <span class="count__t">T{{ state.phase === 'count' || state.phase === 'ignition' ? '−' : '+' }}</span>00:00:{{ two(state.tMinus) }}
      </p>
      <div class="count__bar"><i :style="{ transform: `scaleX(${state.phase === 'count' || state.phase === 'ignition' ? 1 - state.tMinus / 10 : 1})` }"></i></div>
    </div>
    <dl class="tele" aria-hidden="true">
      <div><dt>{{ t('home.tel.rocket') }}</dt><dd>{{ t('home.rockets.' + state.rocket) }}</dd></div>
      <div><dt>{{ t('home.tel.alt') }}</dt><dd>{{ fmt(state.alt) }} <small>m</small></dd></div>
      <div><dt>{{ t('home.tel.speed') }}</dt><dd>{{ fmt(state.speed) }} <small>km/h</small></dd></div>
    </dl>

    <div class="wrap hero__copy">
      <p class="hero__kicker">{{ t('home.kicker') }}</p>
      <h1 id="hero-title" class="hero__title">
        <span>{{ t('home.title1') }}</span><span>{{ t('home.title2') }}</span>
      </h1>
      <p class="hero__lead">{{ t('home.lead') }}</p>
      <div class="hero__ctas">
        <StoreBadges />
        <button type="button" class="play" @click="openTrailer">
          <span class="play__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M8 5v14l11-7z" /></svg></span>
          {{ t('home.trailerBtn') }}
        </button>
      </div>
      <p class="hero__meta">{{ t('hero.platforms') }}</p>
    </div>
    <a class="hero__scroll" href="#base"><span>{{ t('home.scroll') }}</span><i aria-hidden="true"></i></a>

    <dialog ref="dialog" class="trailer" :aria-label="t('trailer.label')" @click.self="closeTrailer" @close="closeTrailer">
      <div class="trailer__box">
        <video :key="locale" controls playsinline preload="none" width="1280" height="960" :poster="asset(`/media/video/trailer-${locale}-poster.webp`)">
          <source :src="asset(`/media/video/trailer-${locale}.webm`)" type="video/webm" />
          <source :src="asset(`/media/video/trailer-${locale}.mp4`)" type="video/mp4" />
        </video>
        <button type="button" class="trailer__close" @click="closeTrailer">{{ t('home.close') }} ✕</button>
      </div>
    </dialog>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  min-height: 100svh;
  overflow: hidden;
  background: #050b1d;
  color: #fff;
  display: grid;
  align-items: end;
  isolation: isolate;
}
.hero__poster,
.hero__gl {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.hero__poster img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.9) brightness(0.55);
}
.hero__gl {
  opacity: 0;
  transition: opacity 1.4s ease;
}
.is-ready .hero__gl {
  opacity: 1;
}
.is-ready .hero__poster {
  opacity: 0;
  transition: opacity 1.4s ease;
}
.hero__shade {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(90deg, rgba(4, 8, 22, 0.88) 0%, rgba(4, 8, 22, 0.55) 34%, rgba(4, 8, 22, 0) 62%),
    linear-gradient(180deg, rgba(4, 8, 22, 0.55) 0%, rgba(4, 8, 22, 0) 18%, rgba(4, 8, 22, 0) 70%, #050b1d 100%);
}
.hero__copy {
  position: relative;
  z-index: 2;
  padding: calc(var(--header-h) + 40px) 0 clamp(96px, 14vh, 150px);
  max-width: var(--wrap);
}
.hero__kicker {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.8rem;
  letter-spacing: 0.32em;
  text-transform: uppercase;
  color: var(--cyan);
  animation: rise 1s 0.1s both cubic-bezier(0.2, 0.7, 0.2, 1);
}
.hero__kicker::before {
  content: '';
  width: 36px;
  height: 2px;
  background: var(--orange);
}
.hero__title {
  margin-top: 14px;
  font-size: clamp(3rem, 1.4rem + 6.4vw, 7rem);
  line-height: 0.9;
  letter-spacing: -0.01em;
  text-transform: uppercase;
}
.hero__title span {
  display: block;
  animation: rise 1.1s both cubic-bezier(0.2, 0.7, 0.2, 1);
}
.hero__title span:first-child {
  animation-delay: 0.2s;
}
.hero__title span:last-child {
  animation-delay: 0.35s;
  background: linear-gradient(92deg, #ffd27a 0%, var(--orange) 45%, #ff4d1a 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 28px rgba(255, 122, 26, 0.35));
}
.hero__lead {
  margin-top: 22px;
  max-width: 34rem;
  font-size: clamp(1.05rem, 0.95rem + 0.4vw, 1.3rem);
  color: #d5e6f7;
  animation: rise 1.1s 0.5s both cubic-bezier(0.2, 0.7, 0.2, 1);
}
.hero__ctas {
  margin-top: 30px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  animation: rise 1.1s 0.65s both cubic-bezier(0.2, 0.7, 0.2, 1);
}
.hero__meta {
  margin-top: 14px;
  font-size: 0.9rem;
  color: #9fb7d0;
  animation: rise 1.1s 0.75s both cubic-bezier(0.2, 0.7, 0.2, 1);
}
.play {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-height: 58px;
  padding: 0 22px 0 8px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(8px);
  color: #fff;
  font: 700 1rem var(--font-body);
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}
.play:hover {
  background: rgba(255, 255, 255, 0.14);
  border-color: var(--amber);
}
.play__icon {
  position: relative;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: var(--orange);
  color: #1d0d00;
}
.play__icon::after {
  content: '';
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  border: 2px solid var(--orange);
  animation: pulse 2s infinite;
}
.play__icon svg {
  width: 20px;
  height: 20px;
  margin-left: 2px;
}

/* HUD */
.hud-live {
  position: absolute;
  z-index: 2;
  top: calc(var(--header-h) + 18px);
  right: max(16px, 3vw);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  font: 700 0.72rem var(--font-display);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  background: rgba(4, 10, 26, 0.6);
  border: 1px solid var(--line);
  backdrop-filter: blur(6px);
}
.hud-live__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ff3b3b;
  box-shadow: 0 0 10px #ff3b3b;
  animation: blink 1.2s infinite;
}
.count {
  position: absolute;
  z-index: 2;
  top: calc(var(--header-h) + 70px);
  right: max(16px, 3vw);
  text-align: right;
}
.count__phase {
  font: 700 0.78rem var(--font-display);
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--amber);
}
.count__clock {
  font: 900 clamp(2rem, 1.2rem + 3vw, 3.6rem) / 1 var(--font-display);
  font-variant-numeric: tabular-nums;
  text-shadow: 0 0 24px rgba(255, 194, 58, 0.35);
}
.count__t {
  color: var(--orange);
}
.count__bar {
  margin: 10px 0 0 auto;
  width: 220px;
  height: 3px;
  background: rgba(255, 255, 255, 0.15);
}
.count__bar i {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, var(--amber), var(--orange));
  transform-origin: 0 50%;
  transition: transform 0.9s linear;
}
.tele {
  position: absolute;
  z-index: 2;
  right: max(16px, 3vw);
  bottom: clamp(96px, 14vh, 150px);
  margin: 0;
  display: grid;
  gap: 2px;
  min-width: 210px;
  padding: 12px 16px;
  background: rgba(4, 10, 26, 0.55);
  border: 1px solid var(--line);
  backdrop-filter: blur(6px);
  clip-path: polygon(14px 0, 100% 0, 100% 100%, 0 100%, 0 14px);
}
.tele div {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  font-size: 0.82rem;
}
.tele dt {
  color: #9fb7d0;
}
.tele dd {
  margin: 0;
  font: 700 0.9rem var(--font-display);
  font-variant-numeric: tabular-nums;
}
.tele small {
  font-size: 0.7em;
  color: #9fb7d0;
}
.hero__scroll {
  position: absolute;
  z-index: 2;
  left: 50%;
  bottom: 22px;
  transform: translateX(-50%);
  display: grid;
  justify-items: center;
  gap: 8px;
  color: #cfe0f0;
  font-size: 0.72rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  text-decoration: none;
}
.hero__scroll i {
  width: 22px;
  height: 36px;
  border: 2px solid currentColor;
  border-radius: 12px;
  position: relative;
}
.hero__scroll i::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 6px;
  width: 4px;
  height: 8px;
  margin-left: -2px;
  border-radius: 2px;
  background: var(--amber);
  animation: wheel 1.8s infinite;
}

/* Trailer dialog */
.trailer {
  padding: 0;
  border: 0;
  background: transparent;
  max-width: min(1100px, 94vw);
  width: 100%;
}
.trailer::backdrop {
  background: rgba(2, 5, 14, 0.88);
  backdrop-filter: blur(6px);
}
.trailer__box {
  position: relative;
  border: 1px solid var(--line);
  background: #000;
}
.trailer__box video {
  width: 100%;
}
.trailer__close {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 8px 14px;
  background: rgba(4, 10, 26, 0.8);
  border: 1px solid var(--line);
  color: #fff;
  font: 700 0.85rem var(--font-body);
  cursor: pointer;
}

@media (max-width: 799px) {
  .hero__shade {
    background: linear-gradient(180deg, rgba(4, 8, 22, 0.5) 0%, rgba(4, 8, 22, 0) 26%, rgba(4, 8, 22, 0.55) 52%, #050b1d 100%);
  }
  .count {
    top: calc(var(--header-h) + 56px);
  }
  .count__bar {
    width: 140px;
  }
  .tele {
    display: none;
  }
  .hero__copy {
    padding-top: 52svh;
  }
}
@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(28px);
  }
}
@keyframes pulse {
  0% {
    transform: scale(0.9);
    opacity: 0.9;
  }
  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}
@keyframes blink {
  50% {
    opacity: 0.25;
  }
}
@keyframes wheel {
  0% {
    transform: translateY(0);
    opacity: 1;
  }
  100% {
    transform: translateY(12px);
    opacity: 0;
  }
}
</style>
