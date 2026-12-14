import { createApp, createSSRApp } from 'vue'
import App from './App.vue'
import { createSiteRouter } from './router.js'

/**
 * Shared factory for the browser (main.js) and the build-time pre-render (entry-server.js).
 * @param {{ ssr: boolean, history: import('vue-router').RouterHistory }} opts
 */
export function createSiteApp({ ssr, history }) {
  const app = ssr ? createSSRApp(App) : createApp(App)
  const router = createSiteRouter(history)
  app.use(router)
  return { app, router }
}
