<script setup>
/** FAQ list (details / summary: keyboard and screen-reader friendly, works without JS). */
defineProps({
  items: { type: Array, required: true },
})
</script>

<template>
  <div class="faq">
    <details v-for="(it, i) in items" :key="i" class="faq__item">
      <summary>{{ it.q }}</summary>
      <p>{{ it.a }}</p>
    </details>
  </div>
</template>

<style scoped>
.faq {
  display: grid;
  gap: 10px;
  max-width: 52rem;
}
.faq__item {
  background: #fff;
  border-left: 4px solid var(--cyan);
  box-shadow: 0 1px 0 rgba(14, 42, 71, 0.08);
}
.faq__item[open] {
  border-left-color: var(--orange);
}
summary {
  position: relative;
  padding: 18px 52px 18px 20px;
  font-weight: 700;
  font-size: 1.06rem;
  cursor: pointer;
  list-style: none;
}
summary::-webkit-details-marker {
  display: none;
}
summary::after {
  content: '';
  position: absolute;
  right: 22px;
  top: 50%;
  width: 10px;
  height: 10px;
  border-right: 2px solid var(--ink);
  border-bottom: 2px solid var(--ink);
  transform: translateY(-70%) rotate(45deg);
  transition: transform 0.2s ease;
}
.faq__item[open] summary::after {
  transform: translateY(-30%) rotate(-135deg);
}
.faq__item p {
  padding: 0 20px 20px;
  max-width: 46rem;
  color: #2b4058;
}
</style>
