import { createRouter } from 'vue-router'
import Home from './views/HomeView.vue'
import { PAGES, LOCALES, REDIRECTS, META } from '../site.config.mjs'
import { applyHead } from './composables/head.js'
import { locale } from './i18n/index.js'

const legal = () => import('./views/LegalView.vue')
/** View of each page (key of site.config.mjs › PAGES). */
const VIEWS = {
  home: Home,
  support: () => import('./views/SupportView.vue'),
  press: () => import('./views/PressView.vue'),
  privacy: legal,
  terms: legal,
  notice: legal,
}

const routes = PAGES.flatMap((page) =>
  LOCALES.map((loc) => ({
    path: page.paths[loc],
    name: `${page.key}-${loc}`,
    component: VIEWS[page.key],
    props: ['privacy', 'terms', 'notice'].includes(page.key) ? { doc: page.key } : false,
    meta: { key: page.key, locale: loc },
  })),
)
for (const r of REDIRECTS) routes.push({ path: r.from, redirect: r.to })
routes.push({ path: '/en', redirect: '/en/' })
const notFound = () => import('./views/NotFoundView.vue')
routes.push({ path: '/en/:pathMatch(.*)*', name: 'not-found-en', component: notFound, meta: { key: 'notFound', locale: 'en' } })
routes.push({ path: '/:pathMatch(.*)*', name: 'not-found', component: notFound, meta: { key: 'notFound', locale: 'fr' } })

/**
 * @param {import('vue-router').RouterHistory} history
 * @returns {import('vue-router').Router}
 */
export function createSiteRouter(history) {
  const router = createRouter({
    history,
    routes,
    scrollBehavior(to, from, saved) {
      if (saved) return saved
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (to.hash) return { el: to.hash, top: 72, behavior: reduce ? 'auto' : 'smooth' }
      return { top: 0 }
    },
  })
  router.beforeEach((to) => {
    locale.value = to.meta.locale === 'en' ? 'en' : 'fr'
  })
  // In Node, head tags are written by scripts/postbuild.mjs.
  if (!import.meta.env.SSR) {
    router.afterEach((to) => {
      const loc = locale.value
      const key = /** @type {string} */ (to.meta.key || 'notFound')
      const page = PAGES.find((p) => p.key === key) || null
      applyHead({ ...META[loc][key], locale: loc, page, path: to.path })
    })
  }
  return router
}
