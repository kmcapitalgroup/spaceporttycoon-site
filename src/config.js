/** Values exposed to the browser. Single source: site.config.mjs (injected by vite.config.js). */
/** @type {string} */
export const SITE_URL = __SITE_URL__
/** @type {string} */
export const SUPPORT_EMAIL = __SUPPORT_EMAIL__
/** @type {string} */
export const PRESS_EMAIL = __PRESS_EMAIL__
export { PUBLISHER, PLAY_URL, APP_STORE_URL, APP_STORE_LIVE, STORE_NAME } from '../site.config.mjs'

/**
 * Path of a public/ file, with the publication sub-folder.
 * @param {string} path starts with "/"
 * @returns {string}
 */
export function asset(path) {
  return import.meta.env.BASE_URL.replace(/\/$/, '') + path
}
