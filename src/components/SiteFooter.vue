<script setup>
import { useI18n } from '../i18n/index.js'
import { asset, SUPPORT_EMAIL } from '../config.js'
import LangSwitch from './LangSwitch.vue'

const { t, pathFor } = useI18n()
</script>

<template>
  <footer class="ftr on-dark">
    <div class="wrap ftr__grid">
      <div class="ftr__brand">
        <img :src="asset('/media/icon-160.webp')" alt="" width="56" height="56" loading="lazy" />
        <p><strong>Spaceport Tycoon</strong><br />{{ t('footer.tagline') }}</p>
      </div>
      <nav :aria-label="t('footer.game')">
        <h2>{{ t('footer.game') }}</h2>
        <ul>
          <li><RouterLink :to="pathFor('home', undefined, '#base')">{{ t('nav.items.base') }}</RouterLink></li>
          <li><RouterLink :to="pathFor('home', undefined, '#lancement')">{{ t('nav.items.lancement') }}</RouterLink></li>
          <li><RouterLink :to="pathFor('press')">{{ t('footer.links.press') }}</RouterLink></li>
        </ul>
      </nav>
      <nav :aria-label="t('footer.help')">
        <h2>{{ t('footer.help') }}</h2>
        <ul>
          <li><RouterLink :to="pathFor('support')">{{ t('footer.links.support') }}</RouterLink></li>
          <li><a :href="'mailto:' + SUPPORT_EMAIL">{{ SUPPORT_EMAIL }}</a></li>
        </ul>
      </nav>
      <nav :aria-label="t('footer.legal')">
        <h2>{{ t('footer.legal') }}</h2>
        <ul>
          <li><RouterLink :to="pathFor('privacy')">{{ t('footer.links.privacy') }}</RouterLink></li>
          <li><RouterLink :to="pathFor('terms')">{{ t('footer.links.terms') }}</RouterLink></li>
          <li><RouterLink :to="pathFor('notice')">{{ t('footer.links.notice') }}</RouterLink></li>
        </ul>
      </nav>
    </div>
    <div class="wrap ftr__bottom">
      <p>{{ t('footer.publisher') }} {{ t('footer.copyright') }}</p>
      <LangSwitch />
    </div>
  </footer>
</template>

<style scoped>
.ftr {
  background: var(--deep);
  color: #cfe0f0;
  padding: 56px 0 28px;
  font-size: 0.95rem;
}
.ftr__grid {
  display: grid;
  gap: 32px;
  grid-template-columns: 1fr 1fr;
}
@media (max-width: 479px) {
  .ftr__grid {
    grid-template-columns: 1fr;
  }
}
.ftr__brand {
  grid-column: 1 / -1;
  display: flex;
  gap: 14px;
  align-items: center;
}
.ftr__brand img {
  border-radius: 14px;
}
.ftr__brand strong {
  font-family: var(--font-display);
  color: #fff;
}
.ftr h2 {
  font-family: var(--font-body);
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--cyan);
  margin-bottom: 10px;
}
.ftr ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 6px;
}
.ftr a {
  color: #fff;
  text-decoration: none;
  word-break: break-word;
}
.ftr a:hover {
  color: var(--amber);
  text-decoration: underline;
}
.ftr__bottom {
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid rgba(86, 214, 255, 0.2);
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
  font-size: 0.82rem;
  color: #9fb5ca;
}
.ftr__bottom p {
  max-width: 60rem;
}
@media (min-width: 860px) {
  .ftr__grid {
    grid-template-columns: 1.4fr 1fr 1fr 1fr;
  }
  .ftr__brand {
    grid-column: auto;
    align-items: flex-start;
  }
}
</style>
