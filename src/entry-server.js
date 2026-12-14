/** Build-time pre-render (scripts/postbuild.mjs): full HTML of each page, hydrated by the browser. */
import { createMemoryHistory } from 'vue-router'
import { renderToString } from 'vue/server-renderer'
import { createSiteApp } from './app.js'

/**
 * @param {string} url path without the publication sub-folder ("/", "/en/terms"...)
 * @returns {Promise<string>}
 */
export async function render(url) {
  const { app, router } = createSiteApp({ ssr: true, history: createMemoryHistory(import.meta.env.BASE_URL) })
  await router.push(url)
  await router.isReady()
  return renderToString(app)
}
