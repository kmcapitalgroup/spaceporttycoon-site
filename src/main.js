import { createWebHistory } from 'vue-router'
import { createSiteApp } from './app.js'
import { storedLocale } from './i18n/index.js'
import './styles/main.css'

/**
 * First visit on the root: soft redirect to /en/ when the browser does not ask for French.
 * A remembered manual choice (FR / EN switch) always wins. Never for bots, never from an internal link.
 * @returns {boolean} true when a redirect starts
 */
function redirectByLanguage() {
  const base = import.meta.env.BASE_URL
  if (window.location.pathname !== base) return false
  if (/bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|lighthouse|headless/i.test(navigator.userAgent)) return false
  const go = () => window.location.replace(base + 'en/' + window.location.search + window.location.hash)
  const stored = storedLocale()
  if (stored) {
    if (stored === 'en') go()
    return stored === 'en'
  }
  try {
    if (document.referrer && new URL(document.referrer).origin === window.location.origin) return false
  } catch {
    /* unreadable referrer */
  }
  const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'fr']
  if (langs.some((l) => /^fr\b/i.test(l))) return false
  go()
  return true
}

if (!redirectByLanguage()) {
  const el = /** @type {HTMLElement} */ (document.getElementById('app'))
  const { app, router } = createSiteApp({ ssr: el.hasChildNodes(), history: createWebHistory(import.meta.env.BASE_URL) })
  router.isReady().then(() => app.mount(el))
}
