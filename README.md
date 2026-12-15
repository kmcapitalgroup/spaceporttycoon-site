# Spaceport Tycoon: official website

Static website of **Spaceport Tycoon** (English App Store name: *Spaceport Tycoon: Rockets*), published by KM Capital Group.
Vue 3 + Vite (JavaScript only), history router, every route pre-rendered to static HTML at build time, hosted on GitHub Pages.
Same architecture as the publisher's Starriot site (`kmcapitalgroup/stargame › site/`), without a backend.

Live: https://kmcapitalgroup.github.io/spaceporttycoon-site/

## Pages

| Page | French (primary) | English |
|---|---|---|
| Home | `/` | `/en/` |
| Support (App Store “Support URL”) | `/support` | `/en/support` |
| Privacy policy (App Store “Privacy Policy URL”) | `/confidentialite` | `/en/privacy` |
| Terms of use (incl. in-app purchases, VIP subscription, Apple EULA) | `/cgu` | `/en/terms` |
| Legal notice | `/mentions-legales` | `/en/legal-notice` |
| Press kit | `/presse` | `/en/press` |
| 404 | `404.html` | `en/404.html` |

Address variants (`/press`, `/privacy`, `/terms`, `/en/presse`…) get static redirect pages (`site.config.mjs › REDIRECTS`).
The first visit on `/` from a browser that does not ask for French is redirected to `/en/` (never for bots; a manual FR/EN choice is remembered).

## Run locally

```sh
npm install
npm run dev       # http://localhost:5190 (runs the sync first)
npm run build     # sync, client build (dist/), SSR build (dist-ssr/, temporary), then static pages, sitemap, robots
npm run preview   # serves dist/ on http://localhost:5191
```

Node 20 or later. Dependencies: `vue`, `vue-router`, and at build time `vite`, `@vitejs/plugin-vue`, `marked`. Nothing is loaded from a third-party server at runtime (fonts and media are self-hosted, no cookies, no analytics).

## Configuration (domain, base path, contact)

Everything lives in **`site.config.mjs`**:

| Setting | Env variable | Role |
|---|---|---|
| `SITE_URL` | `VITE_SITE_URL` | public URL of the site root, **including** the sub-folder if any (canonical, Open Graph, sitemap, JSON-LD) |
| `BASE_PATH` | `VITE_BASE` | publication sub-folder: `/spaceporttycoon-site/` on the GitHub Pages project URL, `/` on a custom domain |
| `SUPPORT_EMAIL` | `VITE_SUPPORT_EMAIL` | mailto on the support page, footer, structured data |
| `PRESS_EMAIL` | `VITE_PRESS_EMAIL` | press kit contact (defaults to the support address) |
| `APP_STORE_URL`, `APP_STORE_LIVE` | – | App Store link; set `APP_STORE_LIVE = true` at release to change “Coming soon on” into “Download on” |
| `PLAY_URL` | – | empty = “Coming soon on Google Play” without a link; set the Play listing URL once it exists |
| `PAGES`, `META` | – | paths, titles and descriptions per language |

The workflow (`.github/workflows/pages.yml`) sets `VITE_BASE=/spaceporttycoon-site/` and
`VITE_SITE_URL=https://kmcapitalgroup.github.io/spaceporttycoon-site` unless repository variables with the same names exist.

**Moving to a custom domain** (e.g. `spaceporttycoon.fr`):
1. Add `public/CNAME` containing the domain, and configure the DNS (GitHub Pages docs).
2. Set repository variables `VITE_BASE=/` and `VITE_SITE_URL=https://<domain>` (Settings › Secrets and variables › Actions › Variables), or change the defaults in the workflow.
3. Push. Then update the URLs in App Store Connect and in the game (`scripts/monetization/iap_config.gd › TERMS_URL / PRIVACY_URL`).

Note: `robots.txt` and `sitemap.xml` are only honoured at a domain root; on the project URL they sit under `/spaceporttycoon-site/`. Submit the sitemap in Google Search Console instead.

## Home page: real-time 3D

The home page renders the game's own 3D models in WebGL (Three.js, loaded on demand, only in the browser):
the hero shows a looping countdown and liftoff on the L3 launch pad, and the hangar is a turntable of six rockets.
Everything else is Vue + CSS animation (control-room mini-game, Range Safety decision, propellant flames,
pinned "Feuille de route" journey). Visitors with *reduced motion* get still frames; without WebGL, the key art.

Models live in `public/media/3d/` and are exported from the game repo (`assets/models/…`), compressed with:

```sh
npx @gltf-transform/cli optimize in.glb public/media/3d/rockets_cargo.glb --compress meshopt --texture-compress webp --texture-size 1024
```

## Content

- **Texts**: `src/i18n/fr.js` and `src/i18n/en.js`. Claims come from the App Store listing of the game (`docs/APP_STORE_LISTING.md`, `fastlane/metadata/*`): do not add features that are not in the game.
- **Legal texts**: Markdown in `content/legal/{fr,en}/{privacy,terms,notice}.md` (the French version prevails). `scripts/sync-legal.mjs` converts them to `src/generated/legal/` before `dev` and `build`, so `marked` never ships to the browser. Links starting with `/` become in-site links.
- **Press kit**: texts in `src/i18n/*.js › press`, files in `public/media/press/`; sizes are measured by the sync into `src/generated/press.json`.

## SEO

Each page is pre-rendered (`src/entry-server.js` + `scripts/postbuild.mjs`) with its title, description, canonical, hreflang (fr, en, x-default), Open Graph / Twitter tags and JSON-LD (`scripts/structured-data.mjs`): `Organization`, `WebSite`, `WebPage` everywhere; on the home page `VideoGame` + `MobileApplication` (screenshots, trailer `VideoObject`) and `FAQPage`; `BreadcrumbList` elsewhere. Rendering must stay synchronous and identical in Node and the browser: read `window` or `localStorage` only in `onMounted`.

## Media

All images and the video are real captures from the game (the game repository is read only). Regenerate them with:

```sh
GAME=/path/to/spaceporttycoon npm run media     # ONLY=shots|hero|video|icons|press|fonts for one step
```

Requires `magick`, `cwebp`, `avifenc` and `ffmpeg`. Outputs: screenshots in AVIF + WebP at 800 and 1600 px per language, hero key art (960/1600/2400 px + a square crop for phones), the App Store preview re-encoded to 1280×960 H.264 + VP9 with a poster, icons, press JPEGs, and the game's fonts (Orbitron, Exo 2, SIL Open Font License 1.1, licence files shipped in `public/fonts/`).

## Deploy

Push to `main`: the **Deploy to GitHub Pages** workflow builds and publishes `dist/` (Pages source: GitHub Actions). `dist/.nojekyll` and `dist/404.html` are generated by the build.
