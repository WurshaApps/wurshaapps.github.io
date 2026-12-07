# wursha.com

Marketing site for the Wursha Mushaf apps (Quran Holder and Khair Zad editions). Angular 21, prerendered
to static pages, deployed to GitHub Pages by `.github/workflows/node.js.yml` on every push to `main`.

- The site is in the apps' 14 interface languages (`SITE_LANGS` in `src/app/i18n/locales.ts`), each under
  `/<lang>/`, with `hreflang` links between them and `x-default` on Arabic. `/`, `/privacy` and `/license` send
  visitors to the same page in their language (inline script in `src/index.html`: the language picker's saved
  choice, else the browser's languages, else Arabic; it skips user agents matching
  `bot|crawl|spider|slurp|lighthouse`) and are themselves the Arabic pages for crawlers, canonical to `/ar/…`.
- `content/ar.json` is the source of the copy; the other `content/<lang>.json` files are its translations.
- Catalog pages, prerendered from the apps' catalogs (`specs/website-redesign.md` §10): Mushafs `/ar/mushafs/`
  and each Mushaf, the library `/ar/library/` and each book, recitations `/ar/recitations/` (Tartil
  and verse-by-verse reciters in one list; `/ar/recitations/verse/` redirects there), athkar `/ar/athkar/` and each chapter, radio and TV `/ar/radio/`.
  `scripts/fetch-catalogs.mjs` (prebuild) refreshes `content/catalogs/`; the workflow also runs every night at
  02:30 UTC so the pages follow catalog changes without a commit.
- The privacy policy is `/<lang>/privacy/` (`src/app/legal/`), text in the `privacy` block of each
  `content/<lang>.json`. `/privacy` — the address the app stores link to — sends visitors to `/ar/privacy/`
  the same way `/` does, and is the Arabic page for crawlers. Keep it in step with what the apps do
  (the app repo's `specs/accounts.md` §4/§8) and change `privacy.updated` with every edit.
- The license is `/<lang>/license/`, text in the `license` block, same layout as the privacy policy
  (`src/app/legal/`). `/license` sends visitors to `/ar/license/` like `/privacy` and is the license URL in the
  Linux app's AppStream metainfo (`LicenseRef-proprietary=https://wursha.com/license/`, app repo
  `specs/linux-desktop.md`): never move it. Change `license.updated` with every edit.
- The blog is `/<lang>/blog/` (`src/app/blog/`): one announcement per app release, linked from the header and
  footer. Posts are in `content/blog.json`, in English and Arabic (from the app repo's `CHANGELOG.md` and the
  store's What's New); other languages show the English text with a note. Add a post at the top for every release. A post's optional `author` (name, role) shows a byline with the date under the title and makes the author a `Person` in its JSON-LD; every post has one. Posts may
  show images (`public/blog/<slug>/`), e.g. the release's promo cards.
- `/delete-account` (`public/delete-account/index.html`) forwards to the account-deletion page on the sign-in
  domain (app repo, `firebase-cloud/hosting/`), keeping `?lang=` and `#`. It is the address in the privacy policy
  and Google Play's "Delete account URL".
- App short links `/madina`, `/shmrly`, `/tjwid`, `/warsh`, `/qalon`, `/hafs` (`public/<slug>/index.html`, written by
  `npm run short-links` from the table in `scripts/short-links.mjs`) are what the apps put in shared text. Each sends
  Android to Google Play, iPhone/iPad/Mac to the App Store (both tagged `share-<slug>`) and anything else to `/`.
  Shipped apps carry these addresses: never rename or remove one.
- App links: any address under a short link, `/<slug>/<kind>/<args>` (a shared topic is `/madina/topic/t0012`),
  opens that edition's app where it is installed (app repo SPEC.md §17.1.13). `npm run short-links` also writes
  `public/.well-known/apple-app-site-association` and `assetlinks.json` from the table: editions with an `ios` id,
  each with `playSigning`, Play's app signing key of that app; the Apple team and the upload key follow the table.
  The Pages workflow uploads hidden files for them. Without the app the address is unknown, and `404.html` sends
  `/<slug>/…` on to `/<slug>/`.
- Visitor numbers, with no cookies or IDs:
  App Store and Play links carry a `wursha.com-<lang>` campaign tag (`storeUrl()` in
  `src/app/shared/catalog.ts`), read in App Store Connect (App Analytics → Campaigns) and Play Console
  (acquisition by UTM). Desktop downloads: the Mac/Windows links go through `data.wursha.com/dl/`, whose logs count each download per day and country (wursha-data `npm run stats:downloads`); GitHub's all-time counts are `npm run download-counts`. Page visits go
  to a cookieless Cloudflare Web Analytics counter, switched on by the `token` in `src/index.html`'s last script.
- Search engines: after `ng build`, `scripts/seo-files.mjs` (`postbuild`) writes `sitemap.xml` (every page whose
  canonical link is its own address, with its `hreflang` alternates), `robots.txt` (allows all, names the sitemap) and
  `404.html`. Submit `https://wursha.com/sitemap.xml` in Search Console once; it updates itself with each build.
- Each page head carries schema.org JSON-LD (`src/app/i18n/structured-data.ts`, written by `I18nService`): the home
  pages an `Organization`, the `WebSite` and one `MobileApplication` per edition with its store links; a blog post a
  `BlogPosting`; a catalog page a `BreadcrumbList` and an `ItemList` of its items, a Mushaf page a `Book`, a book
  page a `Book` with its author. Only facts the page shows: never add ratings or review counts the page doesn't display.
- `404.html` is the prerendered `/404` route (`src/app/not-found/`), text in the `notFound` block. GitHub Pages serves
  it, with status 404, for any unknown address; it is Arabic, carries `noindex` and no canonical link.
  `scripts/seo-files.mjs` puts a script first in its head that sends an app link (`/<slug>/…`) to its short link.
- All copy lives in `content/` — see `content/README.md`. Design and copy rules: `specs/website-redesign.md`.

## Commands

| Command                 | Does                                                                     |
| ----------------------- | ------------------------------------------------------------------------ |
| `npm start`             | Dev server at http://localhost:4200 (server-renders the requested page)  |
| `npm run build`         | Fetches the catalogs, checks content, builds and prerenders every page into `dist/wdc/browser`, then writes `sitemap.xml`, `robots.txt` and `404.html` |
| `npm run check-content` | Checks every site language's `content/<lang>.json` against `ar.json`, and `blog.json` |
| `npm run fetch-catalogs` | Refreshes `content/catalogs/` from data.wursha.com (`-- --offline` rewrites only `stats.json`) |
| `npm run update-links`  | Pulls the newest Mac/Windows/Linux (.deb) download links into `content/apps.json` (through `data.wursha.com/dl/`, which counts each download) |
| `npm run download-counts` | Mac/Windows downloads per edition from GitHub (`-- --versions` per release) |
| `npm run short-links`   | Rewrites the app short-link pages in `public/<slug>/`                    |
| `npm run import-shots -- <SHOTS_WORK>` | Imports fresh app captures (wursha-store-screenshots skill, headless Chrome) into `public/shots/<lang>/` (needs ImageMagick) |

To check the built site the way GitHub Pages serves it:

```bash
python3 -m http.server 4311 --directory dist/wdc/browser
```
