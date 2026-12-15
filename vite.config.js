import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { SITE_URL, BASE_PATH, SITE_NAME, DEFAULT_DESCRIPTION, SUPPORT_EMAIL, PRESS_EMAIL } from './site.config.mjs'

/** Replaces the %SITE_URL% etc. tokens of index.html with site.config.mjs values. */
function siteTokens() {
  return {
    name: 'spaceport-site-tokens',
    transformIndexHtml(html) {
      return html.replaceAll('%SITE_URL%', SITE_URL).replaceAll('%SITE_NAME%', SITE_NAME).replaceAll('%DEFAULT_DESCRIPTION%', DEFAULT_DESCRIPTION)
    },
  }
}

export default defineConfig({
  base: BASE_PATH,
  plugins: [vue(), siteTokens()],
  define: {
    __SITE_URL__: JSON.stringify(SITE_URL),
    __SUPPORT_EMAIL__: JSON.stringify(SUPPORT_EMAIL),
    __PRESS_EMAIL__: JSON.stringify(PRESS_EMAIL),
  },
  server: { port: 5190, strictPort: true },
  preview: { port: 5191, strictPort: true },
  build: { target: 'es2020', cssCodeSplit: true, assetsInlineLimit: 2048, chunkSizeWarningLimit: 700 },
})
