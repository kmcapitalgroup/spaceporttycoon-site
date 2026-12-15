<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from '../i18n/index.js'

/** Hangar: the game's rockets on a 3D turntable (Three.js, loaded when the section approaches). */
const { t } = useI18n()
const list = computed(() => t('home.hangar.list'))
const sel = ref(2) // Condor Cargo, the trailer's rocket
const canvas = ref(null)
const box = ref(null)
const ready = ref(false)
let hangar = null
let io = null

const start = async () => {
  if (hangar || !canvas.value) return
  const gl = document.createElement('canvas').getContext('webgl2')
  if (!gl) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  try {
    const { createHangar } = await import('../three/hangarScene.js')
    hangar = await createHangar(canvas.value, { reduced })
    await hangar.show(list.value[sel.value].id)
    ready.value = true
    hangar.preload(list.value.map((r) => r.id))
  } catch (e) {
    console.warn('3D hangar unavailable', e)
  }
}
onMounted(() => {
  io = new IntersectionObserver((es) => {
    if (es[0].isIntersecting) {
      io.disconnect()
      start()
    }
  }, { rootMargin: '400px 0px' })
  if (box.value) io.observe(box.value)
  if (import.meta.env.DEV) window.__hangarSel = (i) => pick(i)
})
onBeforeUnmount(() => {
  if (io) io.disconnect()
  if (hangar) hangar.dispose()
})
const pick = (i) => {
  sel.value = i
  if (hangar) hangar.show(list.value[i].id)
}
const cur = computed(() => list.value[sel.value])
</script>

<template>
  <div ref="box" class="hangar" :class="{ 'is-ready': ready }">
    <div class="hangar__stage">
      <canvas ref="canvas" class="hangar__gl" role="img" :aria-label="t('home.rockets.' + cur.key)"></canvas>
      <p class="hangar__hint" aria-hidden="true">⟲ {{ t('home.hangar.hint') }}</p>
      <div class="hangar__grid" aria-hidden="true"></div>
    </div>
    <div class="hangar__side">
      <ul class="hangar__tabs" role="tablist" :aria-label="t('home.hangar.title')">
        <li v-for="(r, i) in list" :key="r.id" role="presentation">
          <button
            type="button"
            role="tab"
            :aria-selected="i === sel"
            :class="{ 'is-on': i === sel }"
            @click="pick(i)"
          >
            <span class="hangar__n">{{ String(i + 1).padStart(2, '0') }}</span>{{ t('home.rockets.' + r.key) }}
          </button>
        </li>
      </ul>
      <article class="spec" aria-live="polite">
        <h3>{{ t('home.rockets.' + cur.key) }}</h3>
        <p>{{ cur.desc }}</p>
        <dl>
          <div><dt>{{ t('home.hangar.tier') }}</dt><dd><i v-for="n in 4" :key="n" :class="{ on: n <= cur.tier }"></i></dd></div>
          <div><dt>{{ t('home.hangar.reliability') }}</dt><dd class="spec__bar"><b :style="{ width: cur.rel + '%' }"></b><span>{{ cur.rel }} %</span></dd></div>
          <div><dt>&nbsp;</dt><dd class="spec__tag" :class="{ 'is-re': cur.reusable }">{{ cur.reusable ? t('home.hangar.reusable') : t('home.hangar.expendable') }}</dd></div>
        </dl>
      </article>
    </div>
  </div>
</template>

<style scoped>
.hangar {
  display: grid;
  gap: 28px;
  align-items: center;
}
@media (min-width: 900px) {
  .hangar {
    grid-template-columns: 1.25fr 1fr;
  }
}
.hangar__stage {
  position: relative;
  aspect-ratio: 4 / 5;
  max-height: 78vh;
  width: 100%;
  background: radial-gradient(60% 55% at 50% 55%, rgba(42, 123, 255, 0.18), rgba(5, 11, 29, 0) 70%);
}
.hangar__gl {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: grab;
  touch-action: pan-y;
  opacity: 0;
  transition: opacity 1s ease;
}
.is-ready .hangar__gl {
  opacity: 1;
}
.hangar__gl:active {
  cursor: grabbing;
}
.hangar__grid {
  position: absolute;
  inset: auto 0 0;
  height: 40%;
  pointer-events: none;
  background:
    linear-gradient(rgba(86, 214, 255, 0.12) 1px, transparent 1px) 0 0 / 100% 28px,
    linear-gradient(90deg, rgba(86, 214, 255, 0.12) 1px, transparent 1px) 0 0 / 28px 100%;
  mask-image: linear-gradient(180deg, transparent, #000 40%, transparent);
  transform: perspective(500px) rotateX(58deg);
  transform-origin: 50% 100%;
  z-index: -1;
}
.hangar__hint {
  position: absolute;
  left: 50%;
  bottom: 10px;
  transform: translateX(-50%);
  font-size: 0.78rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #9fb7d0;
}
.hangar__tabs {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.hangar__tabs button {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 8px 14px;
  border: 1px solid rgba(86, 214, 255, 0.25);
  background: rgba(10, 22, 44, 0.6);
  color: #cfe0f0;
  font: 700 0.92rem var(--font-body);
  text-align: left;
  cursor: pointer;
  clip-path: polygon(10px 0, 100% 0, 100% 100%, 0 100%, 0 10px);
  transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}
.hangar__tabs button:hover {
  border-color: var(--cyan);
  color: #fff;
}
.hangar__tabs button.is-on {
  background: linear-gradient(90deg, rgba(255, 122, 26, 0.95), rgba(255, 160, 60, 0.95));
  border-color: transparent;
  color: #1d0d00;
}
.hangar__n {
  font: 900 0.72rem var(--font-display);
  opacity: 0.7;
}
.spec {
  margin-top: 22px;
  padding: 22px 24px;
  background: rgba(10, 22, 44, 0.72);
  border: 1px solid var(--line);
  clip-path: polygon(18px 0, 100% 0, 100% 100%, 0 100%, 0 18px);
}
.spec h3 {
  font-size: clamp(1.6rem, 1.2rem + 1.2vw, 2.3rem);
  color: #fff;
}
.spec p {
  margin-top: 8px;
  color: #c4d6ea;
  min-height: 3.2em;
}
.spec dl {
  margin: 18px 0 0;
  display: grid;
  gap: 12px;
}
.spec dl div {
  display: grid;
  grid-template-columns: 9.5rem 1fr;
  align-items: center;
  gap: 12px;
  font-size: 0.9rem;
}
.spec dt {
  color: #9fb7d0;
}
.spec dd {
  margin: 0;
  display: flex;
  gap: 6px;
}
.spec dd i {
  width: 26px;
  height: 8px;
  background: rgba(255, 255, 255, 0.12);
  transform: skewX(-20deg);
}
.spec dd i.on {
  background: var(--cyan);
  box-shadow: 0 0 10px rgba(86, 214, 255, 0.7);
}
.spec__bar {
  position: relative;
  height: 10px;
  background: rgba(255, 255, 255, 0.1);
  align-items: center;
}
.spec__bar b {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #4be36a, #9bffb0);
  transition: width 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.spec__bar span {
  position: absolute;
  right: 0;
  top: -20px;
  font: 700 0.8rem var(--font-display);
  color: #9bffb0;
}
.spec__tag {
  display: inline-block !important;
  justify-self: start;
  padding: 4px 10px;
  font: 700 0.72rem var(--font-display);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: #cfe0f0;
}
.spec__tag.is-re {
  border-color: #4be36a;
  color: #9bffb0;
}
</style>
