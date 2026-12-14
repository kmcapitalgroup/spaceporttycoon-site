<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { asset } from '../config.js'
import { useI18n } from '../i18n/index.js'
import LangSwitch from './LangSwitch.vue'

/** Home anchors (same ids in both languages). */
const NAV = ['base', 'lancement', 'missions', 'faq']
const { t, pathFor } = useI18n()
const route = useRoute()
const open = ref(false)
const scrolled = ref(false)
const onScroll = () => {
  scrolled.value = window.scrollY > 40
}
/** @param {KeyboardEvent} e */
const onKey = (e) => {
  if (e.key === 'Escape' && open.value) open.value = false
}
onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKey)
})
watch(() => route.fullPath, () => (open.value = false))
</script>

<template>
  <header class="hdr on-dark" :class="{ 'hdr--solid': scrolled || open || route.meta.key !== 'home' }">
    <div class="hdr__in">
      <RouterLink :to="pathFor('home')" class="hdr__brand" :aria-label="t('common.homeLabel')">
        <img :src="asset('/media/icon-160.webp')" alt="" width="40" height="40" />
        <span aria-hidden="true">Spaceport<br />Tycoon</span>
      </RouterLink>

      <nav id="menu-principal" class="hdr__nav" :class="{ 'is-open': open }" :aria-label="t('nav.label')">
        <ul>
          <li v-for="id in NAV" :key="id">
            <RouterLink :to="pathFor('home', undefined, '#' + id)">{{ t('nav.items.' + id) }}</RouterLink>
          </li>
          <li><RouterLink :to="pathFor('press')">{{ t('nav.press') }}</RouterLink></li>
          <li><RouterLink :to="pathFor('support')">{{ t('nav.support') }}</RouterLink></li>
        </ul>
      </nav>

      <div class="hdr__end">
        <LangSwitch />
        <RouterLink class="btn hdr__cta" :to="pathFor('home', undefined, '#telecharger')">{{ t('nav.cta') }}</RouterLink>
        <button class="hdr__toggle" type="button" :aria-expanded="open" aria-controls="menu-principal" @click="open = !open">
          <span class="visually-hidden">{{ open ? t('nav.close') : t('nav.open') }}</span>
          <span class="hdr__burger" :class="{ 'is-open': open }" aria-hidden="true"><i></i><i></i><i></i></span>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.hdr {
  position: fixed;
  inset: 0 0 auto;
  z-index: 50;
  height: var(--header-h);
  color: #fff;
  background: linear-gradient(rgba(8, 26, 46, 0.55), rgba(8, 26, 46, 0));
  transition: background-color 0.3s ease;
}
.hdr--solid {
  background: var(--ink);
  box-shadow: 0 1px 0 var(--line);
}
.hdr__in {
  height: 100%;
  display: flex;
  align-items: center;
  gap: 18px;
  padding-inline: max(16px, 3vw);
}
.hdr__brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #fff;
  text-decoration: none;
  font-family: var(--font-display);
  font-weight: 900;
  font-size: 0.78rem;
  line-height: 1.05;
  letter-spacing: 0.04em;
}
.hdr__brand img {
  width: 40px;
  height: 40px;
  border-radius: 10px;
}
.hdr__end {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 10px;
}
.hdr__cta {
  min-height: 40px;
  padding: 0.4em 1.1em;
  font-size: 0.8rem;
}
.hdr__toggle {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--line);
  background: transparent;
  color: #fff;
  cursor: pointer;
}
.hdr__burger {
  display: grid;
  gap: 5px;
}
.hdr__burger i {
  display: block;
  width: 20px;
  height: 2px;
  background: currentColor;
  transition: transform 0.2s ease, opacity 0.2s ease;
}
.hdr__burger.is-open i:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.hdr__burger.is-open i:nth-child(2) { opacity: 0; }
.hdr__burger.is-open i:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
.hdr__nav {
  position: fixed;
  inset: var(--header-h) 0 auto;
  padding: 8px max(16px, 3vw) 20px;
  background: var(--ink);
  border-bottom: 1px solid var(--line);
  display: none;
}
.hdr__nav.is-open {
  display: block;
}
.hdr__nav ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
}
.hdr__nav a {
  display: block;
  padding: 12px 4px;
  color: #fff;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.05rem;
  text-decoration: none;
}
.hdr__nav a:hover {
  color: var(--amber);
}
@media (max-width: 479px) {
  .hdr__cta {
    display: none;
  }
}
@media (min-width: 1024px) {
  .hdr__toggle {
    display: none;
  }
  .hdr__nav,
  .hdr__nav.is-open {
    display: block;
    position: static;
    margin-left: auto;
    padding: 0;
    background: none;
    border: 0;
  }
  .hdr__end {
    margin-left: 8px;
  }
  .hdr__nav ul {
    display: flex;
    gap: 26px;
  }
  .hdr__nav a {
    padding: 6px 0;
    font-family: var(--font-body);
    font-weight: 600;
    font-size: 0.98rem;
  }
}
</style>
