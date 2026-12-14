<script setup>
import { computed } from 'vue'
import { asset } from '../config.js'
import { useI18n } from '../i18n/index.js'

/** A real game screenshot (iPad 4:3), AVIF + WebP at 800 / 1600 px, in the page language. */
const props = defineProps({
  id: { type: String, required: true },
  alt: { type: String, required: true },
  sizes: { type: String, default: '(min-width: 1000px) 640px, 92vw' },
  eager: { type: Boolean, default: false },
})
const { locale } = useI18n()
const src = computed(() => (/** @type {number} */ w, /** @type {string} */ ext) => asset(`/media/shots/${props.id}-${locale.value}-${w}.${ext}`))
</script>

<template>
  <picture class="shot">
    <source type="image/avif" :srcset="`${src(800, 'avif')} 800w, ${src(1600, 'avif')} 1600w`" :sizes="sizes" />
    <source type="image/webp" :srcset="`${src(800, 'webp')} 800w, ${src(1600, 'webp')} 1600w`" :sizes="sizes" />
    <img :src="src(1600, 'webp')" :alt="alt" width="1600" height="1200" :loading="eager ? 'eager' : 'lazy'" decoding="async" />
  </picture>
</template>

<style scoped>
.shot img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}
</style>
