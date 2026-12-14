/**
 * Single site configuration (domain, base path, contact, store links, pages, meta tags).
 *
 * SITE_URL  : public URL of the site root, INCLUDING the sub-folder if any (canonical, Open Graph,
 *             sitemap, robots). Env: VITE_SITE_URL. No trailing slash.
 * BASE_PATH : publication sub-folder ("/" for a custom domain, "/spaceporttycoon-site/" for the
 *             GitHub Pages project URL). Env: VITE_BASE.
 */
const env = typeof process !== 'undefined' ? process.env : {}

/** @type {string} */
export const SITE_URL = (env.VITE_SITE_URL || 'https://kmcapitalgroup.github.io/spaceporttycoon-site').replace(/\/+$/, '')
/** @type {string} */
export const BASE_PATH = normalizeBase(env.VITE_BASE || '/')
/** Support and privacy contact (the address already published for the publisher's other game). */
export const SUPPORT_EMAIL = env.VITE_SUPPORT_EMAIL || 'kevinm@kmcapitalgroup.fr'
/** Press contact: the support address until a dedicated one exists. */
export const PRESS_EMAIL = env.VITE_PRESS_EMAIL || SUPPORT_EMAIL

export const SITE_NAME = 'Spaceport Tycoon'
/** Store names: « Spaceport Tycoon » alone is already taken in English on the App Store. */
export const STORE_NAME = { fr: 'Spaceport Tycoon', en: 'Spaceport Tycoon: Rockets' }
export const PUBLISHER = 'KM Capital Group'
/** App Store (app not released yet: the button reads « coming soon » but keeps the link). */
export const APP_STORE_URL = 'https://apps.apple.com/app/id6846224847'
/** Google Play: not published yet, no link. Set the URL here once the listing exists. */
export const PLAY_URL = ''
/** false until the game is live on the App Store: switches the button label. */
export const APP_STORE_LIVE = false

export const LOCALES = /** @type {const} */ (['fr', 'en'])
export const DEFAULT_LOCALE = 'fr'
export const OG_LOCALES = { fr: 'fr_FR', en: 'en_US' }

/**
 * Public pages and their path in each language (one static HTML file per page and language).
 * @typedef {{ key: string, priority: string, paths: { fr: string, en: string } }} Page
 * @type {Page[]}
 */
export const PAGES = [
  { key: 'home', priority: '1.0', paths: { fr: '/', en: '/en/' } },
  { key: 'support', priority: '0.7', paths: { fr: '/support', en: '/en/support' } },
  { key: 'press', priority: '0.5', paths: { fr: '/presse', en: '/en/press' } },
  { key: 'privacy', priority: '0.4', paths: { fr: '/confidentialite', en: '/en/privacy' } },
  { key: 'terms', priority: '0.3', paths: { fr: '/cgu', en: '/en/terms' } },
  { key: 'notice', priority: '0.3', paths: { fr: '/mentions-legales', en: '/en/legal-notice' } },
]

/** Address variants, written as static redirect pages by scripts/postbuild.mjs. */
export const REDIRECTS = [
  { from: '/press', to: '/presse' },
  { from: '/privacy', to: '/confidentialite' },
  { from: '/terms', to: '/cgu' },
  { from: '/en/presse', to: '/en/press' },
  { from: '/en/confidentialite', to: '/en/privacy' },
  { from: '/en/cgu', to: '/en/terms' },
]

/** Title (~60 chars) and description (~160 chars) of every page, per language. */
export const META = {
  fr: {
    home: {
      title: 'Spaceport Tycoon : bâtissez votre base spatiale, lancez vos fusées',
      description:
        'Jeu de gestion spatiale sur iPhone, iPad et Android : construisez votre spaceport, suivez chaque lancement depuis la salle de contrôle et partez vers la Lune et Mars.',
    },
    support: { title: 'Support et contact | Spaceport Tycoon', description: 'Aide de Spaceport Tycoon : sauvegarde, achats, abonnement VIP, publicités, notifications. Questions fréquentes et contact par e-mail.' },
    press: { title: 'Kit presse : logo, captures, vidéo | Spaceport Tycoon', description: 'Kit presse de Spaceport Tycoon : fiche d’identité, descriptions prêtes à copier, icône, illustration, captures du jeu et bande-annonce.' },
    privacy: { title: 'Politique de confidentialité | Spaceport Tycoon', description: 'Quelles données Spaceport Tycoon traite (publicité facultative, rapports de plantage, achats), pourquoi, combien de temps, et vos droits.' },
    terms: { title: 'Conditions générales d’utilisation | Spaceport Tycoon', description: 'Conditions d’utilisation de Spaceport Tycoon : achats intégrés, abonnement VIP, objets virtuels, propriété intellectuelle.' },
    notice: { title: 'Mentions légales | Spaceport Tycoon', description: 'Éditeur, hébergement et crédits de Spaceport Tycoon.' },
    notFound: { title: 'Page introuvable | Spaceport Tycoon', description: 'Cette page n’existe pas.' },
    ogAlt: 'Une base spatiale en 3D vue de haut : pas de tir, fusée blanche, usines et routes',
  },
  en: {
    home: {
      title: 'Spaceport Tycoon: Rockets – build your spaceport, launch rockets',
      description:
        'Space management game for iPhone, iPad and Android: build your spaceport, follow every launch from the control room and head for the Moon and Mars.',
    },
    support: { title: 'Support and contact | Spaceport Tycoon', description: 'Spaceport Tycoon help: saves, purchases, VIP subscription, ads, notifications. Frequently asked questions and email contact.' },
    press: { title: 'Press kit: logo, screenshots, video | Spaceport Tycoon', description: 'Spaceport Tycoon press kit: fact sheet, ready-to-copy descriptions, icon, key art, game screenshots and trailer.' },
    privacy: { title: 'Privacy Policy | Spaceport Tycoon', description: 'What data Spaceport Tycoon processes (optional ads, crash reports, purchases), why, for how long, and your rights.' },
    terms: { title: 'Terms of Use | Spaceport Tycoon', description: 'Spaceport Tycoon terms of use: in-app purchases, VIP subscription, virtual items, intellectual property.' },
    notice: { title: 'Legal notice | Spaceport Tycoon', description: 'Publisher, hosting and credits for Spaceport Tycoon.' },
    notFound: { title: 'Page not found | Spaceport Tycoon', description: 'This page does not exist.' },
    ogAlt: 'A 3D spaceport seen from above: launch pads, a white rocket, factories and roads',
  },
}
export const DEFAULT_DESCRIPTION = META.fr.home.description

/** @param {string} b */
function normalizeBase(b) {
  let out = b.trim() || '/'
  if (!out.startsWith('/')) out = '/' + out
  if (!out.endsWith('/')) out += '/'
  return out
}
