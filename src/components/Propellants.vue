<script setup>
import { computed } from 'vue'
import { useI18n } from '../i18n/index.js'

/** Propellant families of the game, each with its own animated exhaust (pure CSS). */
const { t } = useI18n()
const list = computed(() => t('home.prop.list'))
</script>

<template>
  <ul class="props">
    <li v-for="(p, i) in list" :key="p.id" class="prop" :class="'prop--' + p.id" :style="{ '--d': i * 0.12 + 's' }" data-reveal>
      <div class="prop__fx" aria-hidden="true">
        <span class="prop__nozzle"></span>
        <span class="prop__flame"><i></i><i></i><i></i></span>
        <span class="prop__diamonds"><b></b><b></b><b></b></span>
        <span class="prop__smoke"></span>
      </div>
      <h3>{{ p.name }}</h3>
      <p class="prop__tag">{{ p.tag }}</p>
      <p>{{ p.text }}</p>
    </li>
  </ul>
</template>

<style scoped>
.props {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fit, minmax(min(150px, 44vw), 1fr));
}
.prop {
  --c1: #fff5d6;
  --c2: #ffb347;
  --c3: rgba(255, 90, 30, 0.55);
  --len: 1;
  position: relative;
  padding: 0 18px 22px;
  background: linear-gradient(180deg, rgba(8, 18, 38, 0.2), rgba(12, 26, 52, 0.85));
  border: 1px solid rgba(86, 214, 255, 0.2);
  transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1), border-color 0.3s ease;
  transition-delay: var(--d);
}
.prop:hover {
  transform: translateY(-6px);
  border-color: var(--c2);
}
.prop h3 {
  font-size: 1.35rem;
  color: #fff;
}
.prop__tag {
  margin: 4px 0 10px;
  font: 700 0.72rem var(--font-display);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--c2);
}
.prop p:last-child {
  color: #c4d6ea;
  font-size: 0.95rem;
}
.prop__fx {
  position: relative;
  height: 210px;
  margin: 0 -18px 14px;
  overflow: hidden;
  background: radial-gradient(50% 60% at 50% 70%, color-mix(in srgb, var(--c2) 22%, transparent), transparent 70%);
}
.prop__nozzle {
  position: absolute;
  left: 50%;
  top: 0;
  width: 56px;
  height: 46px;
  transform: translateX(-50%);
  background: linear-gradient(90deg, #4a5566, #c9d3de 45%, #6b7787);
  clip-path: polygon(30% 0, 70% 0, 100% 100%, 0 100%);
}
.prop__flame {
  position: absolute;
  left: 50%;
  top: 44px;
  width: 54px;
  height: calc(150px * var(--len));
  transform: translateX(-50%);
  transform-origin: 50% 0;
  animation: grow 0.09s infinite alternate;
  filter: blur(1.5px);
}
.prop__flame i {
  position: absolute;
  left: 50%;
  top: 0;
  border-radius: 45% 45% 50% 50% / 10% 10% 90% 90%;
  transform: translateX(-50%);
  mix-blend-mode: screen;
}
.prop__flame i:nth-child(1) {
  width: 100%;
  height: 100%;
  background: linear-gradient(var(--c2), var(--c3) 55%, transparent);
  animation: flick 0.13s infinite alternate;
}
.prop__flame i:nth-child(2) {
  width: 62%;
  height: 70%;
  background: linear-gradient(var(--c1), var(--c2) 60%, transparent);
  animation: flick 0.07s infinite alternate-reverse;
}
.prop__flame i:nth-child(3) {
  width: 30%;
  height: 34%;
  background: linear-gradient(#fff, var(--c1));
}
.prop__diamonds {
  position: absolute;
  left: 50%;
  top: 70px;
  display: grid;
  gap: 18px;
  transform: translateX(-50%);
  opacity: 0;
}
.prop__diamonds b {
  width: 14px;
  height: 14px;
  background: var(--c1);
  transform: rotate(45deg) scaleY(1.6);
  filter: blur(1px);
  opacity: 0.85;
  animation: tw 0.1s infinite alternate;
}
@keyframes tw {
  to {
    opacity: 0.35;
  }
}
.prop__smoke {
  position: absolute;
  left: 50%;
  bottom: -40px;
  width: 160px;
  height: 80px;
  transform: translateX(-50%);
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(220, 220, 225, 0.0), transparent);
}
/* Families */
.prop--solid {
  --c1: #fff2c4;
  --c2: #ff9a2e;
  --c3: rgba(255, 70, 20, 0.7);
  --len: 1.15;
}
.prop--solid .prop__smoke {
  background: radial-gradient(closest-side, rgba(230, 228, 224, 0.75), rgba(200, 200, 205, 0.3) 60%, transparent);
  animation: billow 2.4s infinite ease-in-out;
}
.prop--kerolox {
  --c1: #fff4d0;
  --c2: #ffaa3b;
  --c3: rgba(255, 110, 30, 0.55);
}
.prop--hydrolox {
  --c1: #f4fbff;
  --c2: rgba(160, 205, 255, 0.75);
  --c3: rgba(120, 170, 255, 0.18);
  --len: 0.9;
}
.prop--hydrolox .prop__diamonds,
.prop--methalox .prop__diamonds {
  opacity: 1;
}
.prop--methalox {
  --c1: #e9f2ff;
  --c2: #4f8dff;
  --c3: rgba(40, 90, 255, 0.45);
}
.prop--hypergol {
  --c1: #ffe9d6;
  --c2: #ff7a5c;
  --c3: rgba(255, 70, 120, 0.4);
  --len: 0.6;
}
@keyframes flick {
  to {
    transform: translateX(-50%) scaleY(1.07) scaleX(0.94);
    opacity: 0.9;
  }
}
@keyframes grow {
  to {
    transform: translateX(-50%) scaleY(1.03);
  }
}
@keyframes billow {
  50% {
    transform: translateX(-50%) scale(1.15);
  }
}
</style>
