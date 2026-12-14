import { SITE_URL } from '../config.js'
import { OG_LOCALES, META } from '../../site.config.mjs'

const INDEX = 'index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1'

/**
 * Updates lang, title, description, canonical, hreflang and Open Graph on client-side navigation
 * (every pre-rendered page already ships the right values on first load).
 * @param {{ title: string, description: string, locale: 'fr' | 'en', path: string, page: { paths: { fr: string, en: string } } | null }} m
 */
export function applyHead({ title, description, locale, path, page }) {
  const abs = (/** @type {string} */ p) => SITE_URL + p
  const url = abs(page ? page.paths[locale] : path)
  document.documentElement.lang = locale
  document.title = title
  set('meta[name="description"]', 'content', description)
  set('meta[property="og:title"]', 'content', title)
  set('meta[property="og:description"]', 'content', description)
  set('meta[name="twitter:title"]', 'content', title)
  set('meta[name="twitter:description"]', 'content', description)
  set('meta[property="og:url"]', 'content', url)
  set('meta[property="og:locale"]', 'content', OG_LOCALES[locale])
  set('meta[property="og:locale:alternate"]', 'content', OG_LOCALES[locale === 'fr' ? 'en' : 'fr'])
  set('meta[property="og:image:alt"]', 'content', META[locale].ogAlt)
  set('meta[name="twitter:image:alt"]', 'content', META[locale].ogAlt)
  set('link[rel="canonical"]', 'href', url)
  if (page) {
    set('link[hreflang="fr"]', 'href', abs(page.paths.fr))
    set('link[hreflang="en"]', 'href', abs(page.paths.en))
    set('link[hreflang="x-default"]', 'href', abs(page.paths.fr))
  }
  set('meta[name="robots"]', 'content', page ? INDEX : 'noindex')
}

/** @param {string} sel @param {string} attr @param {string} value */
function set(sel, attr, value) {
  const el = document.querySelector(sel)
  if (el) el.setAttribute(attr, value)
}
