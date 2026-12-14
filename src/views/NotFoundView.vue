<script setup>
import PageShell from '../components/PageShell.vue'
import { useI18n } from '../i18n/index.js'

const { t, pathFor } = useI18n()
</script>

<template>
  <PageShell :title="t('notFound.title')" :lead="t('notFound.text')">
    <RouterLink class="btn" :to="pathFor('home')">{{ t('notFound.home') }}</RouterLink>
  </PageShell>
</template>
