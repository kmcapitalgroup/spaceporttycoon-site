/**
 * schema.org JSON-LD of each page, written by scripts/postbuild.mjs.
 *  - every page: WebPage, linked to the WebSite and the publisher (Organization);
 *  - home: the game (VideoGame + MobileApplication, free, iOS / Android, screenshots, trailer VideoObject) and FAQPage
 *    (same questions as the FAQ section on the page);
 *  - other pages: BreadcrumbList Home › page.
 */
import { SITE_URL, SITE_NAME, STORE_NAME, PUBLISHER, APP_STORE_URL, SUPPORT_EMAIL, PAGES, META } from '../site.config.mjs'
import fr from '../src/i18n/fr.js'
import en from '../src/i18n/en.js'

const TEXT = { fr, en }
const LANG = { fr: 'fr-FR', en: 'en-US' }
const SHOTS = ['spaceport', 'launch', 'crossing', 'research', 'engines', 'fleet', 'frontier', 'colony']
const ALT = { spaceport: 'base', launch: 'launch', crossing: 'crossing', research: 'research', engines: 'engines', fleet: 'crossing', frontier: 'missions', colony: 'missions' }
const ALT_KEY = { fleet: 'fleetAlt', frontier: 'frontierAlt', colony: 'colonyAlt' }

/**
 * @param {{ page: import('../site.config.mjs').Page, locale: 'fr' | 'en', url: string, title: string, description: string,
 *   abs: (path: string) => string, modified: string, videoDate: string }} p
 */
export function structuredData({ page, locale, url, title, description, abs, modified, videoDate }) {
  const t = TEXT[locale]
  const home = abs(PAGES[0].paths[locale])
  const ids = { org: `${SITE_URL}/#organization`, site: `${SITE_URL}/#website`, game: `${SITE_URL}/#game` }
  const organization = {
    '@type': 'Organization',
    '@id': ids.org,
    name: PUBLISHER,
    url: SITE_URL + '/',
    logo: { '@type': 'ImageObject', url: abs('/icon-512.png'), width: 512, height: 512 },
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: SUPPORT_EMAIL, availableLanguage: ['French', 'English'] },
  }
  const website = { '@type': 'WebSite', '@id': ids.site, url: SITE_URL + '/', name: SITE_NAME, inLanguage: [LANG.fr, LANG.en], publisher: { '@id': ids.org } }
  const webPage = {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: LANG[locale],
    isPartOf: { '@id': ids.site },
    dateModified: modified,
    primaryImageOfPage: { '@type': 'ImageObject', url: abs('/og-image.jpg'), width: 1200, height: 630 },
  }
  /** @type {any[]} */
  const graph = [organization, website, webPage]

  if (page.key === 'home') {
    /** @type {any} */ (webPage).about = { '@id': ids.game }
    graph.push({
      '@type': ['VideoGame', 'MobileApplication'],
      '@id': ids.game,
      name: STORE_NAME[locale],
      alternateName: locale === 'fr' ? STORE_NAME.en : STORE_NAME.fr,
      url: home,
      description: META[locale].home.description,
      slogan: t.hero.tagline,
      inLanguage: [LANG.fr, LANG.en],
      image: abs('/og-image.jpg'),
      screenshot: SHOTS.map((id) => ({
        '@type': 'ImageObject',
        url: abs(`/media/shots/${id}-${locale}-1600.webp`),
        description: t[ALT[id]][ALT_KEY[id] || 'alt'],
      })),
      genre: locale === 'fr' ? ['Gestion', 'Simulation', 'Stratégie', 'Idle'] : ['Management', 'Simulation', 'Strategy', 'Idle'],
      playMode: 'SinglePlayer',
      gamePlatform: ['iOS', 'iPadOS', 'Android'],
      operatingSystem: 'iOS, iPadOS, Android',
      applicationCategory: 'GameApplication',
      applicationSubCategory: locale === 'fr' ? 'Jeu de simulation' : 'Simulation game',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', availability: 'https://schema.org/PreOrder', url: APP_STORE_URL },
      author: { '@id': ids.org },
      publisher: { '@id': ids.org },
      sameAs: [APP_STORE_URL],
      trailer: {
        '@type': 'VideoObject',
        name: t.trailer.label,
        description: t.trailer.lead,
        thumbnailUrl: [abs(`/media/video/trailer-${locale}-poster.webp`)],
        contentUrl: abs(`/media/video/trailer-${locale}.mp4`),
        uploadDate: videoDate,
        duration: 'PT27S',
        inLanguage: LANG[locale],
      },
    })
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      inLanguage: LANG[locale],
      isPartOf: { '@id': `${url}#webpage` },
      mainEntity: t.faq.items.map((/** @type {{ q: string, a: string }} */ i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
    })
  } else {
    /** @type {any} */ (webPage).breadcrumb = { '@id': `${url}#breadcrumb` }
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: home },
        { '@type': 'ListItem', position: 2, name: title.replace(/\s*\|\s*Spaceport Tycoon$/, ''), item: url },
      ],
    })
  }
  return { '@context': 'https://schema.org', '@graph': graph }
}
