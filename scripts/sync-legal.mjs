#!/usr/bin/env node
/**
 * Before dev and build:
 *  - content/legal/{fr,en}/{privacy,terms,notice}.md → src/generated/legal/<lang>/<doc>.json ({ title, html }),
 *    so `marked` never ships to the browser. Links starting with "/" (site pages) get data-internal for
 *    client-side navigation; tables are wrapped to scroll on small screens; external links open in a new tab.
 *  - src/generated/press.json: byte size of every downloadable press file (shown on the press page).
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { marked } from 'marked'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DOCS = ['privacy', 'terms', 'notice']

for (const lang of ['fr', 'en']) {
  const out = join(ROOT, 'src/generated/legal', lang)
  mkdirSync(out, { recursive: true })
  for (const doc of DOCS) {
    const md = readFileSync(join(ROOT, 'content/legal', lang, `${doc}.md`), 'utf8')
    const title = (md.match(/^#\s+(.+)$/m) || [, doc])[1].trim()
    let html = marked.parse(md, { gfm: true, breaks: true })
    html = html
      .replace(/<table>/g, '<div class="table-wrap"><table>')
      .replace(/<\/table>/g, '</table></div>')
      .replace(/<a href="(\/[^"]*)"/g, (m, href) => (/\.[a-z0-9]+$/i.test(href) ? `<a href="${href}"` : `<a href="${href}" data-internal`))
      .replace(/<a href="(https?:[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"')
    writeFileSync(join(out, `${doc}.json`), JSON.stringify({ title, html }) + '\n')
  }
}

/** @type {Record<string, number>} */
const sizes = {}
for (const dir of ['media/press', 'media/video']) {
  for (const f of readdirSync(join(ROOT, 'public', dir))) sizes[`/${dir}/${f}`] = statSync(join(ROOT, 'public', dir, f)).size
}
writeFileSync(join(ROOT, 'src/generated/press.json'), JSON.stringify(sizes, null, 1) + '\n')
console.log(`[sync] ${DOCS.length * 2} legal texts, ${Object.keys(sizes).length} press files`)
