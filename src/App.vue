<script setup>
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import { useI18n } from './i18n/index.js'

const { t } = useI18n()
</script>

<template>
  <a class="skip-link" href="#contenu">{{ t('common.skip') }}</a>
  <SiteHeader />
  <main id="contenu" tabindex="-1">
    <RouterView />
  </main>
  <SiteFooter />
</template>
