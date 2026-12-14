<script setup>
import { ref, computed } from 'vue'
import { asset } from '../config.js'
import { useI18n } from '../i18n/index.js'
import { useReveal } from '../composables/motion.js'
import StoreBadges from '../components/StoreBadges.vue'
import FaqSection from '../components/FaqSection.vue'
import Shot from '../components/Shot.vue'

const { t, locale, pathFor } = useI18n()
const root = ref(null)
useReveal(root)
/** Step of the launch sequence highlighted, as in the liftoff screenshot. */
const CURRENT_STEP = 2
/** Headlines repeated so one list is always wider than the screen (seamless loop). */
/** "free-to-play" kept on one line in the heading. */
const fairTitle = computed(() => {
  const [a, b = ''] = String(t('fair.title')).split('free-to-play')
  return [a, b]
})
const news = computed(() => [...t('rivals.ticker'), ...t('rivals.ticker')])
</script>

<template>
  <div ref="root" class="home">
    <!-- Hero: the App Store key art of the base, the title in a HUD panel like the game's windows. -->
    <section class="hero on-dark" aria-labelledby="hero-title">
      <picture class="hero__art">
        <source media="(max-width: 699px)" type="image/avif" :srcset="asset('/media/hero/base-square-900.avif')" />
        <source media="(max-width: 699px)" type="image/webp" :srcset="asset('/media/hero/base-square-900.webp')" />
        <source type="image/avif" :srcset="`${asset('/media/hero/base-960.avif')} 960w, ${asset('/media/hero/base-1600.avif')} 1600w, ${asset('/media/hero/base-2400.avif')} 2400w`" sizes="100vw" />
        <img
          :src="asset('/media/hero/base-1600.webp')"
          :srcset="`${asset('/media/hero/base-960.webp')} 960w, ${asset('/media/hero/base-1600.webp')} 1600w, ${asset('/media/hero/base-2400.webp')} 2400w`"
          sizes="100vw"
          :alt="t('hero.artAlt')"
          width="2400"
          height="1350"
          fetchpriority="high"
          decoding="async"
        />
      </picture>
      <div class="wrap hero__inner">
        <div class="hud hero__panel">
          <h1 id="hero-title">{{ t('hero.title') }}</h1>
          <p class="hero__tagline">{{ t('hero.tagline') }}</p>
          <p class="hero__lead">{{ t('hero.lead') }}</p>
          <StoreBadges />
          <p class="hero__meta">{{ t('hero.platforms') }}</p>
          <p class="hero__play"><a href="#bande-annonce">{{ t('hero.trailer') }}</a></p>
        </div>
      </div>
    </section>

    <!-- Trailer: the App Store preview video, with sound, loaded only on demand. -->
    <section id="bande-annonce" class="trailer on-dark" aria-labelledby="trailer-title">
      <div class="wrap trailer__grid">
        <div class="trailer__text" data-reveal>
          <h2 id="trailer-title">{{ t('trailer.title') }}</h2>
          <p>{{ t('trailer.lead') }}</p>
          <p><a :href="asset(`/media/video/trailer-${locale}.mp4`)" download>{{ t('trailer.download') }}</a></p>
        </div>
        <div class="trailer__frame hud" data-reveal>
          <video
            :key="locale"
            controls
            playsinline
            preload="none"
            width="1280"
            height="960"
            :poster="asset(`/media/video/trailer-${locale}-poster.webp`)"
            :aria-label="t('trailer.label')"
          >
            <source :src="asset(`/media/video/trailer-${locale}.webm`)" type="video/webm" />
            <source :src="asset(`/media/video/trailer-${locale}.mp4`)" type="video/mp4" />
            {{ t('trailer.fallback') }}
          </video>
        </div>
      </div>
    </section>

    <!-- The base -->
    <section id="base" class="feat feat--sky" aria-labelledby="base-title">
      <div class="wrap feat__grid">
        <div class="feat__text" data-reveal>
          <h2 id="base-title">{{ t('base.title') }}</h2>
          <p>{{ t('base.text') }}</p>
        </div>
        <figure class="feat__media frame" data-reveal>
          <Shot id="spaceport" :alt="t('base.alt')" sizes="(min-width: 1000px) 720px, 92vw" />
        </figure>
      </div>
    </section>

    <!-- Launches: mission control -->
    <section id="lancement" class="launch on-dark" aria-labelledby="launch-title">
      <div class="wrap">
        <div class="launch__head" data-reveal>
          <h2 id="launch-title">{{ t('launch.title') }}</h2>
          <p>{{ t('launch.text') }}</p>
        </div>
        <ol class="steps" :aria-label="t('launch.stepsLabel')" data-reveal>
          <li v-for="(s, i) in t('launch.steps')" :key="s" :class="{ 'is-done': i < CURRENT_STEP, 'is-now': i === CURRENT_STEP }">
            <span class="steps__n" aria-hidden="true">{{ i + 1 }}</span>{{ s }}
          </li>
        </ol>
        <div class="launch__grid">
          <figure class="frame frame--dark launch__shot" data-reveal>
            <Shot id="launch" :alt="t('launch.alt')" sizes="(min-width: 1000px) 780px, 92vw" />
          </figure>
          <div class="hud launch__fail" data-reveal>
            <h3>{{ t('launch.failTitle') }}</h3>
            <p>{{ t('launch.failText') }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Engines and research -->
    <section id="recherche" class="duo" aria-labelledby="engines-title">
      <div class="wrap duo__grid">
        <article class="duo__item" data-reveal>
          <figure class="frame"><Shot id="engines" :alt="t('engines.alt')" sizes="(min-width: 1000px) 560px, 92vw" /></figure>
          <h2 id="engines-title">{{ t('engines.title') }}</h2>
          <p>{{ t('engines.text') }}</p>
          <p class="duo__winds">{{ t('engines.winds') }}</p>
        </article>
        <article class="duo__item duo__item--low" data-reveal>
          <figure class="frame"><Shot id="research" :alt="t('research.alt')" sizes="(min-width: 1000px) 560px, 92vw" /></figure>
          <h2>{{ t('research.title') }}</h2>
          <p>{{ t('research.text') }}</p>
        </article>
      </div>
    </section>

    <!-- Missions: Moon, Mars and beyond -->
    <section id="missions" class="space on-dark" aria-labelledby="missions-title">
      <div class="wrap">
        <div class="space__head" data-reveal>
          <h2 id="missions-title">{{ t('missions.title') }}</h2>
          <p>{{ t('missions.text') }}</p>
        </div>
        <ol class="route" :aria-label="t('missions.stopsLabel')" data-reveal>
          <li v-for="s in t('missions.stops')" :key="s"><span>{{ s }}</span></li>
        </ol>
        <div class="space__grid">
          <figure class="frame frame--dark" data-reveal>
            <Shot id="frontier" :alt="t('missions.frontierAlt')" sizes="(min-width: 1000px) 580px, 92vw" />
            <figcaption>{{ t('missions.frontierCaption') }}</figcaption>
          </figure>
          <figure class="frame frame--dark space__low" data-reveal>
            <Shot id="colony" :alt="t('missions.colonyAlt')" sizes="(min-width: 1000px) 580px, 92vw" />
            <figcaption>{{ t('missions.colonyCaption') }}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <!-- The Great Crossing and the fleet -->
    <section id="traversee" class="feat feat--sky" aria-labelledby="crossing-title">
      <div class="wrap feat__grid feat__grid--flip">
        <div class="feat__text" data-reveal>
          <h2 id="crossing-title">{{ t('crossing.title') }}</h2>
          <p>{{ t('crossing.text') }}</p>
          <p>{{ t('crossing.fleetText') }}</p>
        </div>
        <div class="feat__media stack" data-reveal>
          <figure class="frame"><Shot id="crossing" :alt="t('crossing.alt')" sizes="(min-width: 1000px) 620px, 92vw" /></figure>
          <figure class="frame stack__back"><Shot id="fleet" :alt="t('crossing.fleetAlt')" sizes="(min-width: 1000px) 360px, 60vw" /></figure>
        </div>
      </div>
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
        <p>{{ t('rivals.text') }}</p>
        <p class="rivals__note">{{ t('rivals.note') }}</p>
      </div>
    </section>

    <!-- NOVI and honest free-to-play -->
    <section id="free-to-play" class="fair" aria-labelledby="fair-title">
      <div class="wrap fair__grid">
        <div data-reveal>
          <h2 id="fair-title">{{ fairTitle[0] }}<span class="nowrap">free-to-play</span>{{ fairTitle[1] }}</h2>
          <ul class="fair__list">
            <li v-for="it in t('fair.items')" :key="it">{{ it }}</li>
          </ul>
        </div>
        <div class="hud fair__novi" data-reveal>
          <h3>{{ t('novi.title') }}</h3>
          <p>{{ t('novi.text') }}</p>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section id="faq" class="faqs" aria-labelledby="faq-title">
      <div class="wrap">
        <h2 id="faq-title">{{ t('faq.title') }}</h2>
        <FaqSection :items="t('faq.items')" />
        <p class="faqs__more"><RouterLink :to="pathFor('support')">{{ t('faq.more') }}</RouterLink></p>
      </div>
    </section>

    <!-- Download -->
    <section id="telecharger" class="final on-dark" aria-labelledby="final-title">
      <div class="wrap final__in">
        <img class="final__icon" :src="asset('/media/icon-160.webp')" alt="" width="96" height="96" loading="lazy" />
        <h2 id="final-title">{{ t('final.title') }}</h2>
        <p>{{ t('final.text') }}</p>
        <StoreBadges center />
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ── Hero ── */
.hero {
  position: relative;
  min-height: 100svh;
  display: flex;
  align-items: flex-end;
  overflow: hidden;
  background: var(--ink);
  color: #fff;
}
.hero__art {
  position: absolute;
  inset: 0;
}
.hero__art img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 20% 45%;
  animation: settle 2.6s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}
.hero::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(8, 26, 46, 0.35) 0%, rgba(8, 26, 46, 0) 22%, rgba(8, 26, 46, 0) 50%, rgba(8, 26, 46, 0.55) 100%);
  pointer-events: none;
}
.hero__inner {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: flex-end;
  padding: calc(var(--header-h) + 32px) 0 clamp(24px, 6vh, 64px);
}
.hero__panel {
  --cut: 26px;
  max-width: 36rem;
  padding: clamp(22px, 3vw, 40px);
  animation: dock 1s 0.5s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}
.hero h1 {
  font-size: clamp(2.3rem, 1rem + 4.6vw, 4.6rem);
  line-height: 0.98;
  color: #fff;
}
.hero__tagline {
  margin-top: 12px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: clamp(1rem, 0.8rem + 0.8vw, 1.35rem);
  color: var(--amber);
}
.hero__lead {
  margin: 16px 0 24px;
  font-size: var(--fs-md);
  color: #dcecfb;
  max-width: 34rem;
}
.hero__meta {
  margin-top: 18px;
  font-size: 0.92rem;
  color: #b9d3ea;
}
.hero__play {
  margin-top: 8px;
}
.hero__play a {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  color: var(--cyan);
  font-weight: 700;
}
.hero__play a::before {
  content: '';
  width: 0;
  height: 0;
  border-left: 12px solid currentColor;
  border-block: 8px solid transparent;
}
@keyframes settle {
  from {
    transform: scale(1.08);
  }
  to {
    transform: none;
  }
}
@keyframes dock {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@media (max-width: 699px) {
  .hero {
    display: block;
    min-height: 0;
  }
  .hero__art {
    position: relative;
    aspect-ratio: 1;
  }
  .hero::after {
    display: none;
  }
  .hero__inner {
    display: block;
    padding: 0 0 28px;
    margin-top: -64px;
  }
}

/* ── Shared frames ── */
.frame {
  margin: 0;
  position: relative;
  background: var(--ink);
  padding: 6px;
  clip-path: polygon(20px 0, 100% 0, 100% calc(100% - 20px), calc(100% - 20px) 100%, 0 100%, 0 20px);
  box-shadow: inset 0 0 0 1px var(--line);
}
.frame figcaption {
  padding: 10px 8px 6px;
  font-size: 0.9rem;
  color: #b9d3ea;
}
section h2 + p {
  margin-top: 18px;
}

/* ── Trailer ── */
.trailer {
  background: var(--ink);
  color: #dcecfb;
  padding: clamp(64px, 9vw, 120px) 0;
}
.trailer h2 {
  color: #fff;
  font-size: clamp(1.8rem, 1.2rem + 2vw, 2.6rem);
}
.trailer a {
  color: var(--cyan);
  font-weight: 600;
}
.trailer__grid {
  display: grid;
  gap: 32px;
  align-items: center;
}
.trailer__text p + p {
  margin-top: 14px;
}
.trailer__frame {
  padding: 8px;
  background: var(--deep);
}
.trailer__frame video {
  width: 100%;
  aspect-ratio: 4 / 3;
  background: #000;
}
@media (min-width: 960px) {
  .trailer__grid {
    grid-template-columns: 0.8fr 1.4fr;
    gap: 56px;
  }
}

/* ── Feature (light) ── */
.feat {
  padding: clamp(72px, 10vw, 140px) 0;
}
.feat--sky {
  background: linear-gradient(180deg, var(--sky) 0%, #eef6fe 100%);
}
.feat__grid {
  display: grid;
  gap: 36px;
  align-items: center;
}
.feat__text {
  max-width: 34rem;
}
.feat__text p {
  font-size: var(--fs-md);
  color: #2b4058;
}
.feat__text p + p {
  margin-top: 14px;
}
@media (min-width: 960px) {
  .feat__grid {
    grid-template-columns: 0.85fr 1.25fr;
    gap: 64px;
  }
  .feat__grid--flip .feat__text {
    order: 2;
  }
  .feat__media {
    margin-right: calc(-1 * max(20px, (100vw - var(--wrap)) / 2) + 24px);
  }
  .feat__grid--flip .feat__media {
    margin-right: 0;
    margin-left: calc(-1 * max(20px, (100vw - var(--wrap)) / 2) + 24px);
  }
}

/* ── Launch (mission control) ── */
.launch {
  background:
    radial-gradient(70% 60% at 80% 0%, rgba(86, 214, 255, 0.16), transparent 70%),
    var(--deep);
  color: #dcecfb;
  padding: clamp(72px, 10vw, 140px) 0;
}
.launch h2 {
  color: #fff;
}
.launch__head {
  max-width: 46rem;
}
.launch__head p {
  font-size: var(--fs-md);
}
.steps {
  list-style: none;
  margin: 40px 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  counter-reset: none;
}
.steps li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: rgba(22, 58, 95, 0.7);
  box-shadow: inset 0 0 0 1px rgba(86, 214, 255, 0.25);
  font-weight: 600;
  font-size: 0.95rem;
  color: #9fb5ca;
}
.steps__n {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  flex: none;
  border: 1px solid currentColor;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.8rem;
}
.steps .is-done {
  color: #fff;
}
.steps .is-done .steps__n {
  background: #2fbf71;
  border-color: #2fbf71;
  color: var(--deep);
}
.steps .is-now {
  color: var(--deep);
  background: var(--amber);
  box-shadow: none;
}
@media (min-width: 760px) {
  .steps {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (min-width: 1100px) {
  .steps {
    grid-template-columns: repeat(6, 1fr);
  }
}
.launch__grid {
  display: grid;
  gap: 24px;
  align-items: end;
}
.launch__fail {
  padding: 28px;
}
.launch__fail h3 {
  color: var(--amber);
  margin-bottom: 12px;
}
@media (min-width: 960px) {
  .launch__grid {
    grid-template-columns: 1.6fr 0.9fr;
  }
  .launch__fail {
    margin-left: -80px;
    margin-bottom: 40px;
    position: relative;
    z-index: 1;
  }
}

/* ── Engines + research ── */
.duo {
  background: var(--concrete);
  padding: clamp(72px, 10vw, 140px) 0;
}
.duo__grid {
  display: grid;
  gap: 56px;
}
.duo__item h2 {
  margin-top: 28px;
  font-size: var(--fs-lg);
}
.duo__item p {
  margin-top: 12px;
  max-width: 34rem;
  color: #2b4058;
}
.duo__winds {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.95rem;
  color: var(--orange-dark) !important;
}
@media (min-width: 900px) {
  .duo__grid {
    grid-template-columns: 1fr 1fr;
    gap: 48px;
  }
  .duo__item--low {
    margin-top: 120px;
  }
}

/* ── Space (missions) ── */
.space {
  background:
    radial-gradient(1px 1px at 12% 18%, #fff 50%, transparent 51%),
    radial-gradient(1px 1px at 72% 12%, #fff 50%, transparent 51%),
    radial-gradient(1.5px 1.5px at 40% 30%, #cfe6fb 50%, transparent 51%),
    radial-gradient(1px 1px at 88% 44%, #fff 50%, transparent 51%),
    radial-gradient(1px 1px at 24% 62%, #fff 50%, transparent 51%),
    radial-gradient(1.5px 1.5px at 60% 80%, #cfe6fb 50%, transparent 51%),
    linear-gradient(180deg, #2a6fb0 0%, var(--ink) 18%, var(--deep) 60%, #040d18 100%);
  color: #dcecfb;
  padding: clamp(96px, 12vw, 160px) 0 clamp(72px, 10vw, 140px);
}
.space h2 {
  color: #fff;
}
.space__head {
  max-width: 46rem;
}
.space__head p {
  font-size: var(--fs-md);
}
.route {
  list-style: none;
  margin: 48px 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 18px 0;
}
.route li {
  position: relative;
  flex: 1 1 auto;
  padding-top: 26px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.9rem;
  color: #fff;
  min-width: 100px;
}
.route li::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 8px;
  border-top: 2px dashed rgba(86, 214, 255, 0.5);
}
.route li::after {
  content: '';
  position: absolute;
  left: 0;
  top: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--deep);
  border: 2px solid var(--cyan);
}
.route li:last-child::before {
  display: none;
}
.route li:last-child::after {
  background: var(--amber);
  border-color: var(--amber);
}
.space__grid {
  display: grid;
  gap: 28px;
}
@media (min-width: 900px) {
  .space__grid {
    grid-template-columns: 1fr 1fr;
  }
  .space__low {
    margin-top: 80px;
  }
}

/* ── Crossing (stacked shots) ── */
.stack {
  position: relative;
}
.stack__back {
  width: 58%;
  margin: -18% 0 0 auto;
  position: relative;
  z-index: 1;
}

/* ── Rivals and news ticker ── */
.rivals {
  background: var(--ink);
  color: #dcecfb;
  padding-bottom: clamp(64px, 9vw, 110px);
}
.rivals h2 {
  color: #fff;
}
.ticker {
  display: flex;
  align-items: stretch;
  background: var(--deep);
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
.rivals__body p {
  font-size: var(--fs-md);
}
.rivals__note {
  margin-top: 16px;
  font-size: 0.95rem !important;
  color: #9fb5ca;
}

/* ── Fair play ── */
.nowrap {
  white-space: nowrap;
}
.fair {
  position: relative;
  background: var(--concrete);
  padding: clamp(80px, 10vw, 140px) 0 clamp(64px, 8vw, 110px);
}
.fair::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 10px;
  background: repeating-linear-gradient(-45deg, var(--amber) 0 16px, var(--ink) 16px 32px);
}
.fair__grid {
  display: grid;
  gap: 40px;
  align-items: start;
}
.fair__list {
  list-style: none;
  margin: 28px 0 0;
  padding: 0;
  display: grid;
  gap: 14px;
  max-width: 40rem;
}
.fair__list li {
  position: relative;
  padding-left: 36px;
  font-size: var(--fs-md);
}
.fair__list li::before {
  content: '';
  position: absolute;
  left: 2px;
  top: 0.35em;
  width: 18px;
  height: 10px;
  border-left: 3px solid #1f9d5b;
  border-bottom: 3px solid #1f9d5b;
  transform: rotate(-45deg);
}
.fair__novi {
  padding: 28px;
}
.fair__novi h3 {
  color: var(--cyan);
  margin-bottom: 10px;
}
@media (min-width: 900px) {
  .fair__grid {
    grid-template-columns: 1.4fr 0.8fr;
    gap: 64px;
  }
  .fair__novi {
    margin-top: 72px;
  }
}

/* ── FAQ ── */
.faqs {
  background: #e4edf5;
  padding: clamp(72px, 9vw, 120px) 0;
}
.faqs h2 {
  margin-bottom: 32px;
}
.faqs__more {
  margin-top: 24px;
  font-weight: 600;
}

/* ── Final ── */
.final {
  background:
    linear-gradient(180deg, rgba(14, 42, 71, 0.9), rgba(8, 26, 46, 0.96)),
    var(--ink);
  color: #dcecfb;
  padding: clamp(80px, 10vw, 140px) 0;
  text-align: center;
}
.final__in {
  display: grid;
  justify-items: center;
  gap: 18px;
}
.final__icon {
  border-radius: 22px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
}
.final h2 {
  color: #fff;
}
.final p {
  margin: 0 0 12px;
  font-size: var(--fs-md);
}
</style>
