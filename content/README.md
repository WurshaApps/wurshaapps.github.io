# Site content

This directory is the **single source of truth** for wursha.com. The Angular app reads these files at
build time and prerenders every page under `/<lang>/` for the 14 site languages — to change copy, edit JSON here.

## Files

| File | What it holds | Edit when… |
|---|---|---|
| `apps.json` | The six editions in display order: accent colour, release prefix, store/download URLs, version | New release; URL change |
| `ar.json` | All copy of the site; the master | Any copy change |
| `<lang>.json` (13 other files) | Its translations, in the same shape (en, az, bn, de, fa, fr, hi, id, ms, ps, tr, ur, uz) | With every change to `ar.json` |
| `catalogs/*.json` | The site's copies of the apps' catalogs: `mushafs`, `books`, `tartil`, `reciters` (verse by verse, each with the `tartil` id of the same reciter when there is one), `athkar`, `radio`, and `stats` (the counts the copy uses); written by `npm run fetch-catalogs` | Never by hand; the build refreshes them |
| `blog.json` | Blog posts (release announcements), newest first, in en and ar | Every app release |
| `schemas/apps.schema.json` | JSON Schema for `apps.json` | Adding an app field |
| `schemas/blog.schema.json` | JSON Schema for `blog.json` | Changing the post shape |
| `schemas/content.schema.json` | JSON Schema for `ar.json` (and every site language) | Adding/removing a field |
| `CONTRACT.md` | Every section and field, and what it controls | When the shape changes |

## Editing flow

1. Edit `ar.json`. Write genuine Arabic: no translated English idioms or slogans (`specs/website-redesign.md` §5).
   Then make the same change in the 13 other files, as natural copy in each language, with the app's own terms
   (the app repo's `src/assets/i18n/<lang>.json`). `node scripts/check-content.mjs <lang>` checks one file.
2. `npm run check-content` checks every language in `SITE_LANGS` against `ar.json`: same keys, no empty text, only
   known `{placeholders}` (it also runs before `npm run build`).
3. Shape change (a field added or removed): update `schemas/content.schema.json`, the `Dict` interface in
   `src/app/i18n/translations.ts`, and the component that reads it.

## Counts in the copy

`{books}`, `{mushafs}`, `{tartilReciters}`, … in any text become the catalog's count with its noun, from `counts` in
the language's file and `catalogs/stats.json`, exact: «244 قارئاً». The form is picked by Arabic counting (one, two,
few 3–10, many 11–99, hundred 100+); every language fills all five forms its own way («244 reciters»). Use them instead
of writing a number, so the copy follows the catalogs.

## Catalogs

`scripts/fetch-catalogs.mjs` runs before every build. It reads the catalogs the apps read on data.wursha.com and
keeps only what the pages show. A name the catalog translates (Mushaf names, reciters, radio and TV, Tartil, athkar
chapters, book tags and sources) keeps its translations, and each page shows it the way the app does (lang → en →
ar; athkar chapters lang → ar), in `src/app/catalogs/localize.ts`. What the app shows only in Arabic (book titles,
authors, summaries, athkar texts) stays Arabic on every page, marked `lang="ar"`. A catalog that can't be fetched or looks wrong keeps its committed copy,
so commit `catalogs/` when it changes. The deploy workflow also runs every night, so the published pages follow the
catalogs without a commit.

## Images

`public/shots/<lang>/` holds clean app screens in each site language, captured from the current app in headless
Chrome with the app repo's `wursha-store-screenshots` skill (madina, one run per UI language; the memorization test
is Arabic only), and imported by `npm run import-shots -- <SHOTS_WORK>` (see the
script header for the capture commands). The site draws the iPhone around them in CSS
(`src/app/shared/device.component.ts`): frame, status bar in the screen's own colour (`shot-colors.ts`, written by the
script), glare, shadow and reflection. Look at every capture before importing: a clipped label, an open tip or a
loading state is fixed in the capture plan, never by editing the image.

`public/editions/<id>-icon.webp` is a WebP copy of the app repo's `editions/<edition>/assets/icon.png`; copy it
again when an app's icon changes. Book covers and Mushaf covers and previews load from data.wursha.com.

The stores' badges (`public/badges/`) and the editions' promo cards (`public/editions/<id>-promo*.webp`) are not
shown by the current pages: the download buttons are drawn in CSS (`src/app/shared/get-app.component.ts`,
`src/app/sections/download.component.ts`).

## Releases

`npm run update-links` fetches the newest Mac/Windows downloads and, once a release has one, the Linux .deb
(`urls.linux`) from `WurshaApps/QuranHolder_Releases` into `apps.json` (editions without a `release` prefix are
skipped). `urls.flathub` (`https://flathub.org/apps/com.wursha.QuranHolder`) is set by hand once the app is listed.
`urls.msstore` (`https://apps.microsoft.com/detail/9NNXRT01058Z`) is set by hand and kept by `update-links`. While it
is there, the Windows card and the header's Windows button open the Microsoft Store, and the Setup.exe (`urls.windows`)
is the link under the card, «أو نزّل ملف ‎.exe بدلاً من المتجر» (`download.exeInstead`; `altDownloadUrl` in
`src/app/shared/download.ts`). Flathub and the .deb work
the same way on Linux.

Announce each release on the blog: add a post at the top of `blog.json` with a new `slug` (`v35-1-2`, no
dots), the `version`, the release `date` and `en` + `ar` text. The Arabic follows the app repo's
`CHANGELOG.md`, the English its store What's New (`store/listings/en-US/listing.json`). A post may add
other languages under `text`; languages without one show the English text and `blog.langNote`.
A post's text and each of its sections may have an `image` (`{ src, alt }`, a 4:5 1080x1350 picture under
`public/blog/<slug>/`, shown under the summary or after the section); give it `alt` text in each language.
`npm run check-content` checks the order, slugs, that no text is empty and that every image exists.
For a release worth announcing on the home page, also change `hero.news.text` in `ar.json`: the line
above the headline links to the newest post.
