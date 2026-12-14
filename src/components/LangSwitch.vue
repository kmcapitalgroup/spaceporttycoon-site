<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { PAGES } from '../../site.config.mjs'
import { useI18n, rememberLocale } from '../i18n/index.js'

/** FR / EN switch: link to the same page in the other language; the choice is remembered. */
const route = useRoute()
const { t, locale } = useI18n()
/** @param {'fr' | 'en'} loc */
const target = (loc) => {
  const page = PAGES.find((p) => p.key === route.meta.key)
  return page ? page.paths[loc] : loc === 'en' ? '/en/' : '/'
}
const items = computed(() => /** @type {const} */ (['fr', 'en']).map((loc) => ({ loc, to: target(loc), current: locale.value === loc })))
</script>

<template>
  <nav class="lang" :aria-label="t('common.langLabel')">
    <RouterLink
      v-for="it in items"
      :key="it.loc"
      :to="it.to"
      class="lang__link"
      :lang="it.loc"
      :hreflang="it.loc"
      :aria-current="it.current ? 'true' : undefined"
      :aria-label="t('common.langSwitch')[it.loc]"
      @click="rememberLocale(it.loc)"
      >{{ it.loc.toUpperCase() }}</RouterLink
    >
  </nav>
</template>

<style scoped>
.lang {
  display: inline-flex;
  border: 1px solid var(--line);
}
.lang__link {
  min-width: 42px;
  min-height: 40px;
  display: grid;
  place-items: center;
  color: #cfe6fb;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.8rem;
  text-decoration: none;
}
.lang__link:hover {
  color: #fff;
}
.lang__link[aria-current='true'] {
  background: var(--cyan);
  color: var(--ink);
}
</style>
