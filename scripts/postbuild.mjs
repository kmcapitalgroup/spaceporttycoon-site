#!/usr/bin/env node
/**
 * After `vite build`: makes the site servable by any static host, with no rewrite rule.
 *  - one HTML file per route and language (dist/cgu.html, dist/en/terms.html, dist/en/index.html…) with lang, title,
 *    description, canonical, hreflang (fr, en, x-default), Open Graph / Twitter and JSON-LD;
 *  - the page content pre-rendered into <div id="app"> (src/entry-server.js, built into dist-ssr/), hydrated by the browser;
 *  - static redirect pages for address variants (site.config.mjs › REDIRECTS);
 *  - dist/404.html and dist/en/404.html (noindex): GitHub Pages serves dist/404.html for unknown addresses;
 *  - dist/sitemap.xml (with xhtml:link alternates), dist/robots.txt and dist/.nojekyll.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'
import { SITE_URL, BASE_PATH, PAGES, META, LOCALES, OG_LOCALES, REDIRECTS, SITE_NAME } from '../site.config.mjs'
import { structuredData } from './structured-data.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const SSR = join(ROOT, 'dist-ssr')
const { render: renderApp } = await import(pathToFileURL(join(SSR, 'entry-server.js')).href)
const template = readFileSync(join(DIST, 'index.html'), 'utf8')
const prefix = BASE_PATH.replace(/\/$/, '')
/** Absolute public URL of a site path (SITE_URL already includes the sub-folder). @param {string} path */
const abs = (path) => SITE_URL + path

/** @param {string} s */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
/** @param {unknown} v */
const jsonLd = (v) => `<script type="application/ld+json">${JSON.stringify(v).replace(/</g, '\\u003c')}</script>`

/** Home only: preload of the hero image (the LCP element), matching the <picture> sources. */
const heroPreload = (/** @type {string} */ loc) =>
  [
    `<link rel="preload" as="image" type="image/avif" media="(min-width: 700px)" imagesrcset="${prefix}/media/hero/base-960.avif 960w, ${prefix}/media/hero/base-1600.avif 1600w, ${prefix}/media/hero/base-2400.avif 2400w" imagesizes="100vw" fetchpriority="high" />`,
    `<link rel="preload" as="image" type="image/avif" media="(max-width: 699px)" href="${prefix}/media/hero/base-square-900.avif" fetchpriority="high" />`,
  ].join('\n    ') + (loc ? '' : '')

/**
 * @param {{ locale: 'fr' | 'en', title: string, description: string, url: string, html: string,
 *   alternates?: { fr: string, en: string }, noindex?: boolean, ld?: unknown, home?: boolean }} m
 */
function render(m) {
  const other = m.locale === 'fr' ? 'en' : 'fr'
  let out = template
    .replace(/<html lang="[^"]*"/, `<html lang="${m.locale}"`)
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(m.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*"/, `$1${esc(m.description)}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(m.title)}"`)
    .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(m.description)}"`)
    .replace(/(<meta name="twitter:title" content=")[^"]*"/, `$1${esc(m.title)}"`)
    .replace(/(<meta name="twitter:description" content=")[^"]*"/, `$1${esc(m.description)}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${esc(m.url)}"`)
    .replace(/(<meta property="og:locale" content=")[^"]*"/, `$1${OG_LOCALES[m.locale]}"`)
    .replace(/(<meta property="og:locale:alternate" content=")[^"]*"/, `$1${OG_LOCALES[other]}"`)
    .replace(/(<meta property="og:image:alt" content=")[^"]*"/, `$1${esc(META[m.locale].ogAlt)}"`)
    .replace(/(<meta name="twitter:image:alt" content=")[^"]*"/, `$1${esc(META[m.locale].ogAlt)}"`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${esc(m.url)}"`)
    .replace('<!--hero-preload-->', m.home ? heroPreload(m.locale) : '')
    .replace('<div id="app"></div>', () => `<div id="app">${m.html}</div>`)
  if (m.alternates) {
    out = out
      .replace(/(<link rel="alternate" hreflang="fr" href=")[^"]*"/, `$1${esc(m.alternates.fr)}"`)
      .replace(/(<link rel="alternate" hreflang="en" href=")[^"]*"/, `$1${esc(m.alternates.en)}"`)
      .replace(/(<link rel="alternate" hreflang="x-default" href=")[^"]*"/, `$1${esc(m.alternates.fr)}"`)
  }
  if (m.noindex) {
    out = out
      .replace(/\s*<link rel="canonical"[^>]*>/, '')
      .replace(/\s*<link rel="alternate" hreflang="[^"]*"[^>]*>/g, '')
      .replace(/(<meta name="robots" content=")[^"]*"/, '$1noindex"')
  }
  if (m.ld) out = out.replace('</head>', () => `    ${jsonLd(m.ld)}\n  </head>`)
  return out
}

/** Route path → dist/ file ("/" → index.html, "/en/" → en/index.html, "/cgu" → cgu.html). @param {string} path */
const fileFor = (path) => (path.endsWith('/') ? path.slice(1) + 'index.html' : path.slice(1) + '.html')

/** Last commit date touching these paths (sitemap lastmod); build date outside git. @param {string[]} paths */
function lastCommit(paths) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...paths], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out
  } catch {
    /* no git */
  }
  return new Date().toISOString().slice(0, 10)
}
const SOURCES = {
  home: ['src/views/HomeView.vue', 'src/components', 'src/i18n', 'public/media/shots'],
  support: ['src/views/SupportView.vue', 'src/i18n'],
  press: ['src/views/PressView.vue', 'public/media/press', 'src/i18n'],
  privacy: ['content/legal/fr/privacy.md', 'content/legal/en/privacy.md'],
  terms: ['content/legal/fr/terms.md', 'content/legal/en/terms.md'],
  notice: ['content/legal/fr/notice.md', 'content/legal/en/notice.md'],
}
const lastmod = Object.fromEntries(PAGES.map((p) => [p.key, lastCommit([...(SOURCES[/** @type {keyof SOURCES} */ (p.key)] || []), 'site.config.mjs'])]))
const videoDate = lastCommit(['public/media/video'])

let count = 0
for (const page of PAGES) {
  const alternates = { fr: abs(page.paths.fr), en: abs(page.paths.en) }
  for (const locale of LOCALES) {
    const file = join(DIST, fileFor(page.paths[locale]))
    mkdirSync(dirname(file), { recursive: true })
    const meta = META[locale][page.key]
    const html = await renderApp(page.paths[locale])
    const ld = structuredData({ page, locale, url: alternates[locale], title: meta.title, description: meta.description, abs, modified: lastmod[page.key], videoDate })
    writeFileSync(file, render({ locale, ...meta, url: alternates[locale], alternates, html, ld, home: page.key === 'home' }))
    count++
  }
}
writeFileSync(join(DIST, '404.html'), render({ locale: 'fr', ...META.fr.notFound, url: abs('/404'), html: await renderApp('/404'), noindex: true }))
mkdirSync(join(DIST, 'en'), { recursive: true })
writeFileSync(join(DIST, 'en', '404.html'), render({ locale: 'en', ...META.en.notFound, url: abs('/en/404'), html: await renderApp('/en/404'), noindex: true }))
rmSync(SSR, { recursive: true, force: true })

for (const r of REDIRECTS) {
  const file = join(DIST, fileFor(r.from))
  if (existsSync(file)) {
    console.error(`[postbuild] redirect ${r.from}: ${fileFor(r.from)} is a real page.`)
    process.exit(1)
  }
  mkdirSync(dirname(file), { recursive: true })
  const to = prefix + r.to
  writeFileSync(
    file,
    `<!doctype html>\n<html lang="${r.to.startsWith('/en/') ? 'en' : 'fr'}">\n  <head>\n    <meta charset="UTF-8" />\n    <title>${SITE_NAME}</title>\n    <meta name="robots" content="noindex" />\n    <link rel="canonical" href="${esc(abs(r.to))}" />\n    <meta http-equiv="refresh" content="0; url=${esc(to)}" />\n  </head>\n  <body>\n    <p><a href="${esc(to)}">${esc(abs(r.to))}</a></p>\n  </body>\n</html>\n`,
  )
}

const urls = PAGES.flatMap((page) =>
  LOCALES.map(
    (locale) => `  <url>
    <loc>${abs(page.paths[locale])}</loc>
    <lastmod>${lastmod[page.key]}</lastmod>
    <priority>${page.priority}</priority>
    <xhtml:link rel="alternate" hreflang="fr" href="${abs(page.paths.fr)}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${abs(page.paths.en)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(page.paths.fr)}"/>
  </url>`,
  ),
)
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`)
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)
writeFileSync(join(DIST, '.nojekyll'), '')
console.log(`[postbuild] ${count} pages (fr + en), ${REDIRECTS.length} redirects, 404.html, sitemap.xml, robots.txt (${SITE_URL}/, base ${BASE_PATH})`)
