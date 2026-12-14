import { ref, computed } from 'vue'
import { PAGES, DEFAULT_LOCALE } from '../../site.config.mjs'
import fr from './fr.js'
import en from './en.js'

/** In-house i18n (no dependency): fr.js / en.js dictionaries, language taken from the route. */
const MESSAGES = { fr, en }
const STORAGE_KEY = 'spt-lang'

/** @type {import('vue').Ref<'fr' | 'en'>} */
export const locale = ref(/** @type {'fr' | 'en'} */ (DEFAULT_LOCALE))

/**
 * @param {string} key dotted path, e.g. "hero.lead"
 * @param {Record<string, string | number>} [vars]
 * @returns {any}
 */
export function t(key, vars) {
  const pick = (/** @type {any} */ d) => key.split('.').reduce((o, k) => (o == null ? o : o[k]), d)
  let v = pick(MESSAGES[locale.value])
  if (v == null) v = pick(MESSAGES.fr)
  if (v == null) return key
  if (typeof v === 'string' && vars) v = v.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`))
  return v
}

/**
 * @param {string} key page key (site.config.mjs › PAGES)
 * @param {'fr' | 'en'} [loc]
 * @param {string} [hash]
 */
export function pathFor(key, loc = locale.value, hash = '') {
  const page = PAGES.find((p) => p.key === key)
  return (page ? page.paths[loc] : loc === 'en' ? '/en/' : '/') + hash
}

/** @param {'fr' | 'en'} loc */
export function rememberLocale(loc) {
  try {
    localStorage.setItem(STORAGE_KEY, loc)
  } catch {
    /* storage unavailable */
  }
}

/** @returns {'fr' | 'en' | null} */
export function storedLocale() {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'fr' || v === 'en' ? v : null
  } catch {
    return null
  }
}

export function useI18n() {
  return { t, locale, pathFor, isEn: computed(() => locale.value === 'en') }
}
