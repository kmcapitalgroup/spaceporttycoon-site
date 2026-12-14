<script setup>
import { computed } from 'vue'
import PageShell from '../components/PageShell.vue'
import FaqSection from '../components/FaqSection.vue'
import { SUPPORT_EMAIL } from '../config.js'
import { useI18n } from '../i18n/index.js'

const { t, pathFor } = useI18n()
const mailto = computed(() => `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(t('support.subject'))}`)
</script>

<template>
  <PageShell :title="t('support.title')" :lead="t('support.lead')">
    <div class="sup">
      <FaqSection :items="t('support.items')" />
      <aside id="contact" class="hud sup__contact on-dark" aria-labelledby="contact-title">
        <h2 id="contact-title">{{ t('support.contactTitle') }}</h2>
        <p>{{ t('support.contactText') }}</p>
        <a class="btn" :href="mailto">{{ t('support.contactCta') }}</a>
        <p class="sup__mail"><a :href="mailto">{{ SUPPORT_EMAIL }}</a></p>
        <p class="sup__delay">{{ t('support.delay') }}</p>
        <h3>{{ t('support.legalTitle') }}</h3>
        <ul>
          <li><RouterLink :to="pathFor('privacy')">{{ t('footer.links.privacy') }}</RouterLink></li>
          <li><RouterLink :to="pathFor('terms')">{{ t('footer.links.terms') }}</RouterLink></li>
          <li><RouterLink :to="pathFor('notice')">{{ t('footer.links.notice') }}</RouterLink></li>
        </ul>
      </aside>
    </div>
  </PageShell>
</template>

<style scoped>
.sup {
  display: grid;
  gap: 40px;
  align-items: start;
}
.sup__contact {
  padding: 28px;
}
.sup__contact h2 {
  font-size: 1.5rem;
  color: #fff;
  margin-bottom: 12px;
}
.sup__contact p {
  margin-bottom: 18px;
  color: #dcecfb;
}
.sup__mail a {
  color: var(--cyan);
  font-weight: 600;
  word-break: break-all;
}
.sup__delay {
  font-size: 0.9rem;
  color: #9fb5ca !important;
}
.sup__contact h3 {
  font-family: var(--font-body);
  font-size: 1rem;
  color: var(--cyan);
  margin: 8px 0 8px;
}
.sup__contact ul {
  margin: 0;
  padding-left: 18px;
}
.sup__contact li a {
  color: #fff;
}
@media (min-width: 960px) {
  .sup {
    grid-template-columns: 1.6fr 1fr;
  }
  .sup__contact {
    position: sticky;
    top: calc(var(--header-h) + 24px);
  }
}
</style>
