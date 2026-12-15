<script setup>
import { ref, computed } from 'vue'
import { asset } from '../config.js'
import { useI18n } from '../i18n/index.js'
import { useReveal, useTilt, useCountUp } from '../composables/motion.js'
import StoreBadges from '../components/StoreBadges.vue'
import FaqSection from '../components/FaqSection.vue'
import Shot from '../components/Shot.vue'
import HeroLaunch from '../components/HeroLaunch.vue'
import ControlRoom from '../components/ControlRoom.vue'
import RangeSafety from '../components/RangeSafety.vue'
import Hangar3D from '../components/Hangar3D.vue'
import Propellants from '../components/Propellants.vue'
import Roadmap from '../components/Roadmap.vue'

const { t, pathFor } = useI18n()
const root = ref(null)
useReveal(root)
useTilt(root)
useCountUp(root)

/** "free-to-play" kept on one line in the heading. */
const fairTitle = computed(() => {
  const [a, b = ''] = String(t('fair.title')).split('free-to-play')
  return [a, b]
})
/** Headlines repeated so one list is always wider than the screen (seamless loop). */
const news = computed(() => [...t('rivals.ticker'), ...t('rivals.ticker')])
const gallery = [
  { id: 'frontier', alt: 'missions.frontierAlt', cap: 'missions.frontierCaption' },
  { id: 'colony', alt: 'missions.colonyAlt', cap: 'missions.colonyCaption' },
  { id: 'crossing', alt: 'crossing.alt', cap: 'crossing.title' },
  { id: 'fleet', alt: 'crossing.fleetAlt', cap: 'crossing.fleetText' },
  { id: 'research', alt: 'research.alt', cap: 'research.title' },
  { id: 'engines', alt: 'engines.alt', cap: 'engines.title' },
]
</script>

<template>
  <div ref="root" class="home">
    <HeroLaunch />

    <!-- Key numbers -->
    <section class="stats" :aria-label="t('home.kicker')">
      <ul class="wrap stats__list">
        <li v-for="s in t('home.stats')" :key="s.label" data-reveal>
          <strong><span :data-count="s.n">{{ s.n }}</span><template v-if="s.plus">+</template></strong>
          <span>{{ s.label }}</span>
        </li>
      </ul>
    </section>

    <!-- 01 · The base -->
    <section id="base" class="sec base on-dark" aria-labelledby="base-title">
      <div class="base__bg" aria-hidden="true">
        <picture>
          <source type="image/avif" :srcset="`${asset('/media/hero/base-1600.avif')} 1600w, ${asset('/media/hero/base-2400.avif')} 2400w`" sizes="100vw" />
          <img :src="asset('/media/hero/base-1600.webp')" alt="" width="2400" height="1350" loading="lazy" decoding="async" />
        </picture>
      </div>
      <div class="wrap base__grid">
        <div class="base__text" data-reveal>
          <p class="eyebrow">{{ t('home.ch') }} 01</p>
          <h2 id="base-title">{{ t('home.base.title') }}</h2>
          <p class="sec__lead">{{ t('home.base.text') }}</p>
          <ul class="chips">
            <li v-for="c in t('home.base.chips')" :key="c">{{ c }}</li>
          </ul>
        </div>
        <figure class="device" data-reveal data-tilt>
          <Shot id="spaceport" :alt="t('base.alt')" sizes="(min-width: 1000px) 720px, 92vw" />
          <span class="device__glare" aria-hidden="true"></span>
        </figure>
      </div>
    </section>

    <!-- 02 · Mission control -->
    <section id="lancement" class="sec control on-dark" aria-labelledby="control-title">
      <div class="control__bg" aria-hidden="true">
        <Shot id="launch" alt="" sizes="100vw" />
      </div>
      <div class="wrap">
        <div class="control__head" data-reveal>
          <p class="eyebrow">{{ t('home.ch') }} 02</p>
          <h2 id="control-title">{{ t('home.control.title') }}</h2>
          <p class="sec__lead">{{ t('home.control.text') }}</p>
        </div>
        <div class="control__grid">
          <div data-reveal>
            <p class="tryme">{{ t('home.control.try') }} ↓</p>
            <ControlRoom />
          </div>
          <div class="control__side" data-reveal>
            <p class="eyebrow eyebrow--red">{{ t('home.rso.title') }}</p>
            <p class="control__rsolead">{{ t('home.rso.lead') }}</p>
            <RangeSafety />
            <div class="fail">
              <h3>{{ t('home.fail.title') }}</h3>
              <p>{{ t('home.fail.text') }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 03 · Hangar and propulsion -->
    <section id="hangar" class="sec hangar-sec on-dark" aria-labelledby="hangar-title">
      <div class="wrap">
        <div class="sec__head" data-reveal>
          <p class="eyebrow">{{ t('home.ch') }} 03</p>
          <h2 id="hangar-title">{{ t('home.hangar.title') }}</h2>
          <p class="sec__lead">{{ t('home.hangar.text') }}</p>
        </div>
        <Hangar3D />

        <div class="sec__head prop-head" data-reveal>
          <h2>{{ t('home.prop.title') }}</h2>
          <p class="sec__lead">{{ t('home.prop.text') }}</p>
        </div>
        <Propellants />
        <p class="stand" data-reveal><span aria-hidden="true">⚙</span> {{ t('home.prop.stand') }}</p>
      </div>
    </section>

    <!-- 04 · Roadmap to the stars -->
    <Roadmap />

    <!-- Screenshots -->
    <section class="sec gallery on-dark" aria-labelledby="shots-title">
      <div class="wrap">
        <div class="sec__head" data-reveal>
          <h2 id="shots-title">{{ t('home.shots.title') }}</h2>
          <p class="sec__lead">{{ t('home.shots.text') }}</p>
        </div>
      </div>
      <ul class="gallery__row">
        <li v-for="g in gallery" :key="g.id" data-reveal>
          <figure class="device device--sm" data-tilt>
            <Shot :id="g.id" :alt="t(g.alt)" sizes="(min-width: 1000px) 560px, 84vw" />
            <span class="device__glare" aria-hidden="true"></span>
          </figure>
          <p class="gallery__cap">{{ t(g.cap) }}</p>
        </li>
      </ul>
    </section>

    <!-- Rivals and the news channel -->
    <section id="rivaux" class="rivals on-dark" aria-labelledby="rivals-title">
      <div class="ticker" role="region" :aria-label="t('rivals.tickerLabel')">
        <p class="ticker__name" aria-hidden="true">Le Fil Orbital</p>
        <div class="ticker__track">
          <ul class="ticker__list">
            <li v-for="(n, i) in news" :key="i">{{ n }}</li>
          </ul>
          <ul class="ticker__list" aria-hidden="true">
            <li v-for="(n, i) in news" :key="'b' + i">{{ n }}</li>
          </ul>
        </div>
      </div>
      <div class="wrap rivals__body" data-reveal>
        <h2 id="rivals-title">{{ t('rivals.title') }}</h2>
        <p class="sec__lead">{{ t('rivals.text') }}</p>
        <p class="rivals__note">{{ t('rivals.note') }}</p>
      </div>
    </section>

    <!-- NOVI and honest free-to-play -->
    <section id="free-to-play" class="sec fair on-dark" aria-labelledby="fair-title">
      <div class="wrap fair__grid">
        <div data-reveal>
          <h2 id="fair-title">{{ fairTitle[0] }}<span class="nowrap">free-to-play</span>{{ fairTitle[1] }}</h2>
          <ul class="fair__list">
            <li v-for="it in t('fair.items')" :key="it">{{ it }}</li>
          </ul>
        </div>
        <div class="novi" data-reveal>
          <div class="novi__face" aria-hidden="true"><i></i><i></i></div>
          <h3>{{ t('novi.title') }}</h3>
          <p>{{ t('novi.text') }}</p>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section id="faq" class="sec faqs on-dark" aria-labelledby="faq-title">
      <div class="wrap">
        <h2 id="faq-title" data-reveal>{{ t('faq.title') }}</h2>
        <FaqSection :items="t('faq.items')" dark />
        <p class="faqs__more"><RouterLink :to="pathFor('support')">{{ t('faq.more') }}</RouterLink></p>
      </div>
    </section>

    <!-- Download -->
    <section id="telecharger" class="final on-dark" aria-labelledby="final-title">
      <div class="final__glow" aria-hidden="true"></div>
      <div class="wrap final__in" data-reveal>
        <img class="final__icon" :src="asset('/media/icon-160.webp')" alt="" width="112" height="112" loading="lazy" />
        <h2 id="final-title">{{ t('final.title') }}</h2>
        <p>{{ t('final.text') }}</p>
        <StoreBadges center />
      </div>
    </section>
  </div>
</template>

<style scoped>
.home {
  background: #050b1d;
  color: #dcecfb;
}
.sec {
  position: relative;
  padding: clamp(80px, 11vw, 150px) 0;
}
.sec h2 {
  color: #fff;
}
.sec__head {
  max-width: 46rem;
  margin-bottom: clamp(28px, 4vw, 48px);
}
.sec__lead {
  margin-top: 16px;
  font-size: var(--fs-md);
  color: #c4d6ea;
  max-width: 42rem;
}
.nowrap {
  white-space: nowrap;
}

/* Stats */
.stats {
  position: relative;
  z-index: 2;
  margin-top: -1px;
  border-block: 1px solid rgba(86, 214, 255, 0.18);
  background: linear-gradient(180deg, #050b1d, #07112a);
}
.stats__list {
  list-style: none;
  margin: 0 auto;
  padding: 30px 0;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}
@media (min-width: 800px) {
  .stats__list {
    grid-template-columns: repeat(4, 1fr);
  }
}
.stats li {
  display: grid;
  gap: 4px;
  padding-left: 16px;
  border-left: 2px solid rgba(255, 122, 26, 0.7);
}
.stats strong {
  font: 900 clamp(2rem, 1.4rem + 2vw, 3.2rem) / 1 var(--font-display);
  color: #fff;
  font-variant-numeric: tabular-nums;
}
.stats li > span {
  font-size: 0.92rem;
  color: #9fb7d0;
}

/* Base */
.base {
  overflow: hidden;
}
.base__bg {
  position: absolute;
  inset: 0;
  opacity: 0.22;
  mask-image: linear-gradient(180deg, transparent, #000 30%, #000 70%, transparent);
}
.base__bg img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(2px) saturate(0.8);
}
.base__grid {
  position: relative;
  display: grid;
  gap: clamp(32px, 5vw, 72px);
  align-items: center;
}
@media (min-width: 960px) {
  .base__grid {
    grid-template-columns: 0.85fr 1.15fr;
  }
}
.chips {
  list-style: none;
  margin: 24px 0 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.chips li {
  padding: 8px 14px;
  border: 1px solid rgba(86, 214, 255, 0.35);
  background: rgba(86, 214, 255, 0.06);
  font-weight: 600;
  font-size: 0.92rem;
  color: #dff3ff;
}
.device {
  position: relative;
  margin: 0;
  padding: 10px;
  background: linear-gradient(145deg, #1b2a44, #0b1426);
  border-radius: 22px;
  box-shadow: 0 50px 100px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.08) inset, 0 0 60px rgba(86, 214, 255, 0.12);
  transition: transform 0.25s ease-out;
  transform-style: preserve-3d;
}
.device :deep(img) {
  border-radius: 14px;
}
.device__glare {
  position: absolute;
  inset: 10px;
  border-radius: 14px;
  pointer-events: none;
  background: radial-gradient(circle at var(--gx, 30%) var(--gy, 20%), rgba(255, 255, 255, 0.16), transparent 45%);
}
.device--sm {
  padding: 7px;
  border-radius: 16px;
}

/* Control */
.control {
  overflow: hidden;
  background: #061024;
}
.control__bg {
  position: absolute;
  inset: 0;
  opacity: 0.1;
  mask-image: radial-gradient(70% 70% at 70% 50%, #000, transparent);
}
.control__bg :deep(img) {
  width: 100%;
  height: 100%;
  aspect-ratio: auto;
  object-fit: cover;
  filter: blur(4px);
}
.control__head {
  position: relative;
  max-width: 46rem;
}
.control__grid {
  position: relative;
  margin-top: clamp(32px, 4vw, 56px);
  display: grid;
  gap: clamp(32px, 5vw, 64px);
}
@media (min-width: 1000px) {
  .control__grid {
    grid-template-columns: 1.15fr 0.85fr;
    align-items: start;
  }
}
.tryme {
  margin-bottom: 12px;
  font: 700 0.8rem var(--font-display);
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--amber);
}
.control__rsolead {
  margin-bottom: 16px;
  color: #ffd7d2;
}
.fail {
  margin-top: 26px;
  padding: 18px 20px;
  border-left: 3px solid #4be36a;
  background: rgba(75, 227, 106, 0.06);
}
.fail h3 {
  font-size: 1.2rem;
  color: #fff;
}
.fail p {
  margin-top: 6px;
  color: #c4d6ea;
}

/* Hangar */
.hangar-sec {
  background:
    radial-gradient(60% 40% at 30% 20%, rgba(42, 123, 255, 0.14), transparent 70%),
    linear-gradient(180deg, #061024, #050b1d);
}
.prop-head {
  margin-top: clamp(80px, 10vw, 140px);
}
.stand {
  margin-top: 22px;
  color: #9fb7d0;
}
.stand span {
  color: var(--amber);
}

/* Gallery */
.gallery {
  background: #050b1d;
  overflow: hidden;
}
.gallery__row {
  list-style: none;
  margin: 0;
  padding: 10px max(max(20px, 4vw), (100vw - var(--wrap)) / 2) 30px;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: min(84vw, 560px);
  gap: 22px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: thin;
  scrollbar-color: rgba(86, 214, 255, 0.4) transparent;
}
.gallery__row li {
  scroll-snap-align: start;
}
.gallery__cap {
  margin-top: 14px;
  font-weight: 600;
  color: #c4d6ea;
}

/* Rivals */
.rivals {
  background: #07112a;
  color: #dcecfb;
  padding-bottom: clamp(64px, 9vw, 110px);
}
.rivals h2 {
  color: #fff;
}
.ticker {
  display: flex;
  align-items: stretch;
  background: #040a1a;
  border-block: 1px solid var(--line);
  overflow: hidden;
}
.ticker__name {
  flex: none;
  display: flex;
  align-items: center;
  padding: 0 18px;
  background: var(--orange);
  color: #1d0d00;
  font-family: var(--font-display);
  font-weight: 900;
  font-size: 0.85rem;
  white-space: nowrap;
  z-index: 1;
}
.ticker__track {
  display: flex;
  overflow: hidden;
}
.ticker__list {
  flex: none;
  display: flex;
  list-style: none;
  margin: 0;
  padding: 14px 0;
  animation: ticker 40s linear infinite;
}
.ticker__list li {
  padding: 0 28px;
  white-space: nowrap;
  font-weight: 600;
  border-right: 1px solid rgba(86, 214, 255, 0.3);
}
.ticker:hover .ticker__list {
  animation-play-state: paused;
}
@keyframes ticker {
  to {
    transform: translateX(-100%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ticker__track {
    overflow-x: auto;
  }
  .ticker__list {
    animation: none;
  }
}
.rivals__body {
  padding-top: clamp(48px, 7vw, 88px);
  max-width: 48rem;
  margin-left: max(max(20px, 4vw), (100vw - var(--wrap)) / 2);
}
.rivals__note {
  margin-top: 14px;
  font-size: 0.92rem;
  color: #8ea6bf;
}

/* Fair play */
.fair {
  background: linear-gradient(180deg, #07112a, #050b1d);
}
.fair__grid {
  display: grid;
  gap: 40px;
  align-items: center;
}
@media (min-width: 900px) {
  .fair__grid {
    grid-template-columns: 1.3fr 1fr;
  }
}
.fair__list {
  list-style: none;
  margin: 26px 0 0;
  padding: 0;
  display: grid;
  gap: 14px;
}
.fair__list li {
  position: relative;
  padding-left: 34px;
  font-size: 1.05rem;
  color: #dcecfb;
}
.fair__list li::before {
  content: '✓';
  position: absolute;
  left: 0;
  top: 0;
  width: 22px;
  height: 22px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #22c55e;
  color: #fff;
  font-size: 0.8rem;
  font-weight: 700;
}
.novi {
  position: relative;
  padding: 28px;
  background: rgba(10, 22, 44, 0.8);
  border: 1px solid var(--line);
  clip-path: polygon(22px 0, 100% 0, 100% 100%, 0 100%, 0 22px);
}
.novi h3 {
  color: var(--cyan);
  font-size: 1.6rem;
}
.novi p {
  margin-top: 8px;
  color: #c4d6ea;
}
.novi__face {
  width: 74px;
  height: 52px;
  margin-bottom: 16px;
  display: flex;
  justify-content: center;
  gap: 16px;
  align-items: center;
  border-radius: 14px;
  background: linear-gradient(180deg, #0c1c38, #11274c);
  border: 1px solid rgba(86, 214, 255, 0.5);
  box-shadow: 0 0 24px rgba(86, 214, 255, 0.35);
}
.novi__face i {
  width: 12px;
  height: 18px;
  border-radius: 6px;
  background: var(--cyan);
  box-shadow: 0 0 12px var(--cyan);
  animation: novi 4s infinite;
}
@keyframes novi {
  0%,
  92%,
  100% {
    transform: scaleY(1);
  }
  95% {
    transform: scaleY(0.1);
  }
}

/* FAQ */
.faqs {
  background: #050b1d;
}
.faqs h2 {
  margin-bottom: 28px;
}
.faqs__more {
  margin-top: 22px;
}
.faqs__more a {
  color: var(--amber);
}

/* Final */
.final {
  position: relative;
  overflow: hidden;
  padding: clamp(100px, 14vw, 180px) 0;
  background: #050b1d;
  text-align: center;
}
.final__glow {
  position: absolute;
  left: 50%;
  bottom: -40%;
  width: 140vw;
  height: 90%;
  transform: translateX(-50%);
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(255, 122, 26, 0.35), rgba(255, 122, 26, 0.08) 50%, transparent);
  animation: breathe 6s ease-in-out infinite;
}
.final__in {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 18px;
}
.final__icon {
  width: 112px;
  height: 112px;
  border-radius: 26px;
  box-shadow: 0 20px 60px rgba(255, 122, 26, 0.35);
  animation: float 5s ease-in-out infinite;
}
.final h2 {
  font-size: clamp(2.4rem, 1.4rem + 4vw, 5rem);
  color: #fff;
}
.final p {
  color: #c4d6ea;
  font-size: var(--fs-md);
}
@keyframes breathe {
  50% {
    opacity: 0.7;
    transform: translateX(-50%) scale(1.05);
  }
}
@keyframes float {
  50% {
    transform: translateY(-10px);
  }
}
</style>
