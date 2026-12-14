<script setup>
import { useI18n } from '../i18n/index.js'
import { APP_STORE_URL, APP_STORE_LIVE, PLAY_URL } from '../config.js'

/** Store buttons. App Store: link kept even before release (label "coming soon"). Google Play: no link until published. */
defineProps({ center: { type: Boolean, default: false } })
const { t } = useI18n()
</script>

<template>
  <ul class="stores" :class="{ 'stores--center': center }" :aria-label="t('common.badgesLabel')">
    <li>
      <a class="store" :href="APP_STORE_URL" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.8-3.5.8-.7 0-1.8-.8-3-.8-1.6 0-3 .9-3.8 2.3-1.6 2.8-.4 6.9 1.2 9.2.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.5 1.3-2.6 0 0-2.5-1-2.5-3.6zM14.1 5.9c.6-.8 1.1-1.8 1-2.9-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.8 1 .1 2.1-.5 2.7-1.3z" /></svg>
        <span><small>{{ APP_STORE_LIVE ? t('common.appStoreLiveTop') : t('common.appStoreTop') }}</small><b>{{ t('common.appStore') }}</b></span>
        <span class="visually-hidden">{{ t('common.newTab') }}</span>
      </a>
    </li>
    <li>
      <a v-if="PLAY_URL" class="store" :href="PLAY_URL" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 3.2v17.6c0 .4.4.6.7.4L19.6 12.4a.5.5 0 0 0 0-.8L4.7 2.8c-.3-.2-.7 0-.7.4z" /></svg>
        <span><small>{{ t('common.playTop') }}</small><b>{{ t('common.play') }}</b></span>
      </a>
      <span v-else class="store store--off" :title="t('common.playSoon')">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 3.2v17.6c0 .4.4.6.7.4L19.6 12.4a.5.5 0 0 0 0-.8L4.7 2.8c-.3-.2-.7 0-.7.4z" /></svg>
        <span><small>{{ t('common.playTop') }}</small><b>{{ t('common.play') }}</b></span>
      </span>
    </li>
  </ul>
</template>

<style scoped>
.stores {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.stores--center {
  justify-content: center;
}
.store {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 200px;
  min-height: 58px;
  padding: 8px 20px 8px 14px;
  background: #000;
  color: #fff;
  text-decoration: none;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 12px;
  transition: border-color 0.2s ease, transform 0.2s ease;
}
a.store:hover {
  color: #fff;
  border-color: var(--amber);
  transform: translateY(-2px);
}
.store svg {
  width: 26px;
  height: 26px;
  flex: none;
}
.store small {
  display: block;
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1.1;
  color: #d4dde6;
}
.store b {
  display: block;
  font-size: 1.2rem;
  font-weight: 700;
  line-height: 1.15;
}
.store--off {
  background: rgba(0, 0, 0, 0.55);
  color: #d4dde6;
  border-style: dashed;
}
</style>
