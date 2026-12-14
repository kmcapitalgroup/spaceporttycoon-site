<script setup>
/** Secondary page layout (legal, support, press): title band, lead, reading column. */
defineProps({
  title: { type: String, required: true },
  lead: { type: String, default: '' },
})
</script>

<template>
  <article class="page">
    <header class="page__head on-dark">
      <div class="wrap">
        <h1>{{ title }}</h1>
        <p v-if="lead" class="page__lead">{{ lead }}</p>
      </div>
    </header>
    <div class="wrap page__body">
      <slot />
    </div>
  </article>
</template>

<style scoped>
.page__head {
  position: relative;
  padding: calc(var(--header-h) + 56px) 0 44px;
  background: var(--ink);
  color: #fff;
  overflow: hidden;
}
.page__head::after {
  /* launch-pad marking: amber and navy hazard band */
  content: '';
  position: absolute;
  inset: auto 0 0;
  height: 8px;
  background: repeating-linear-gradient(-45deg, var(--amber) 0 14px, var(--ink) 14px 28px);
}
.page__head h1 {
  font-size: var(--fs-xl);
  max-width: 20ch;
}
.page__lead {
  margin-top: 16px;
  max-width: 44rem;
  font-size: var(--fs-md);
  color: #cfe6fb;
}
.page__body {
  padding-block: 48px 96px;
}
</style>
