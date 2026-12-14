<script setup>
import { ref } from 'vue'
import PageShell from '../components/PageShell.vue'
import { asset, PRESS_EMAIL } from '../config.js'
import { useI18n } from '../i18n/index.js'
import files from '../generated/press.json'

const { t, locale } = useI18n()
/** Key of the text just copied (button feedback). */
const copied = ref('')
const SHOTS = ['spaceport', 'launch', 'crossing', 'research', 'engines', 'fleet', 'frontier', 'colony']

/** @param {string} key */
async function copy(key) {
  try {
    await navigator.clipboard.writeText(t('press.' + key))
    copied.value = key
    setTimeout(() => (copied.value = ''), 2000)
  } catch {
    /* clipboard refused: the text stays selectable */
  }
}
/** Human size of a public/ file measured at build time. @param {string} path */
function size(path) {
  const b = /** @type {Record<string, number>} */ (files)[path]
  if (!b) return ''
  return b > 1e6 ? `${(b / 1e6).toFixed(1).replace('.', locale.value === 'fr' ? ',' : '.')} MB` : `${Math.round(b / 1e3)} kB`
}
/** @param {string} lang @param {string} id */
const shotPath = (lang, id) => `/media/press/spaceport-tycoon-${lang}-0${SHOTS.indexOf(id) + 1}_${id}.jpg`
</script>

<template>
  <PageShell :title="t('press.title')" :lead="t('press.lead')">
    <div class="press">
      <section aria-labelledby="facts">
        <h2 id="facts">{{ t('press.factsTitle') }}</h2>
        <dl class="facts">
          <div v-for="f in t('press.facts')" :key="f[0]">
            <dt>{{ f[0] }}</dt>
            <dd>{{ f[1] }}</dd>
          </div>
        </dl>
      </section>

      <section v-for="key in ['short', 'long']" :key="key" :aria-labelledby="'desc-' + key">
        <div class="copyhead">
          <h2 :id="'desc-' + key">{{ t(`press.${key}Title`) }}</h2>
          <button type="button" class="btn btn--ghost copybtn" @click="copy(key)">
            <span aria-live="polite">{{ copied === key ? t('press.copied') : t('press.copy') }}</span>
          </button>
        </div>
        <p class="copytext">{{ t('press.' + key) }}</p>
      </section>

      <section aria-labelledby="media">
        <h2 id="media">{{ t('press.mediaTitle') }}</h2>
        <p class="note">{{ t('press.mediaNote') }}</p>
        <ul class="files">
          <li>
            <img :src="asset('/media/icon-160.webp')" alt="" width="80" height="80" loading="lazy" />
            <a :href="asset('/media/press/spaceport-tycoon-icon-1024.png')" download>{{ t('press.files.icon') }}</a>
            <span>{{ size('/media/press/spaceport-tycoon-icon-1024.png') }}</span>
          </li>
          <li>
            <img :src="asset('/media/hero/base-960.webp')" alt="" width="142" height="80" loading="lazy" />
            <a :href="asset('/media/press/spaceport-tycoon-key-art-2560.jpg')" download>{{ t('press.files.art') }}</a>
            <span>{{ size('/media/press/spaceport-tycoon-key-art-2560.jpg') }}</span>
          </li>
          <li>
            <img :src="asset(`/media/video/trailer-${locale}-poster.webp`)" alt="" width="107" height="80" loading="lazy" />
            <a :href="asset(`/media/video/trailer-${locale}.mp4`)" download>{{ t('press.files.trailer') }}</a>
            <span>{{ size(`/media/video/trailer-${locale}.mp4`) }}</span>
          </li>
        </ul>
        <h3 class="shots-title">{{ t('press.files.shots') }}</h3>
        <ul class="shots">
          <li v-for="id in SHOTS" :key="id">
            <img :src="asset(`/media/shots/${id}-${locale}-800.webp`)" alt="" width="800" height="600" loading="lazy" />
            <strong>{{ t('press.shotNames.' + id) }}</strong>
            <span>
              <a :href="asset(shotPath('fr', id))" download hreflang="fr">{{ t('press.shotsFr') }}</a>
              <a :href="asset(shotPath('en', id))" download hreflang="en">{{ t('press.shotsEn') }}</a>
            </span>
          </li>
        </ul>
      </section>

      <section aria-labelledby="press-contact" class="hud contact on-dark">
        <h2 id="press-contact">{{ t('press.contactTitle') }}</h2>
        <p>{{ t('press.contactText') }} <a :href="'mailto:' + PRESS_EMAIL">{{ PRESS_EMAIL }}</a></p>
      </section>
    </div>
  </PageShell>
</template>

<style scoped>
.press {
  display: grid;
  gap: 56px;
  max-width: 64rem;
}
.press h2 {
  font-size: 1.5rem;
  margin-bottom: 16px;
}
.facts {
  margin: 0;
  display: grid;
  background: #fff;
  border: 1px solid #c9d6e3;
}
.facts div {
  display: grid;
  gap: 2px 24px;
  padding: 12px 16px;
  border-bottom: 1px solid #dde6ef;
}
.facts dt {
  font-weight: 700;
}
.facts dd {
  margin: 0;
}
@media (min-width: 700px) {
  .facts div {
    grid-template-columns: 14rem 1fr;
  }
}
.copyhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.copyhead h2 {
  margin: 0;
}
.copybtn {
  min-height: 40px;
  font-size: 0.8rem;
  color: var(--ink);
}
.copytext {
  margin-top: 14px;
  padding: 18px 20px;
  background: #fff;
  border-left: 4px solid var(--cyan);
  max-width: 50rem;
}
.note {
  color: var(--steel);
  margin-bottom: 18px;
}
.files,
.shots {
  list-style: none;
  margin: 0;
  padding: 0;
}
.files {
  display: grid;
  gap: 10px;
}
.files li {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  padding: 10px;
  background: #fff;
}
.files img {
  height: 80px;
  width: auto;
}
.files a {
  font-weight: 700;
}
.files span {
  color: var(--steel);
  font-size: 0.9rem;
}
.shots-title {
  margin: 32px 0 16px;
  font-size: 1.15rem;
}
.shots {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}
.shots li {
  background: #fff;
  padding-bottom: 12px;
}
.shots img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}
.shots strong,
.shots span {
  display: block;
  padding: 10px 12px 0;
}
.shots span {
  display: flex;
  gap: 14px;
  font-size: 0.92rem;
}
.contact {
  padding: 28px;
}
.contact h2 {
  color: #fff;
}
.contact p {
  color: #dcecfb;
}
.contact a {
  color: var(--cyan);
  font-weight: 600;
  word-break: break-all;
}
</style>
