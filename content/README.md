# Site content

This directory is the **single source of truth** for wursha.com. The Angular app reads these files at
build time and prerenders every page under `/ar/` — to change copy, edit JSON here.

## Files

| File | What it holds | Edit when… |
|---|---|---|
| `apps.json` | The six editions in display order: accent colour, release prefix, store/download URLs, version | New release; URL change |
| `ar.json` | All copy of the site, which is Arabic only for now; the master | Any copy change |
| `<lang>.json` (13 other files) | The old copy of the other languages, kept in the old shape until they come back; not built or checked | When a language is brought back |
| `catalogs/*.json` | The site's copies of the apps' catalogs: `mushafs`, `books`, `tartil`, `reciters` (verse by verse), `athkar`, `radio`, and `stats` (the counts the copy uses); written by `npm run fetch-catalogs` | Never by hand; the build refreshes them |
| `blog.json` | Blog posts (release announcements), newest first, in en and ar | Every app release |
| `schemas/apps.schema.json` | JSON Schema for `apps.json` | Adding an app field |
| `schemas/blog.schema.json` | JSON Schema for `blog.json` | Changing the post shape |
| `schemas/content.schema.json` | JSON Schema for `ar.json` (and every site language) | Adding/removing a field |
| `CONTRACT.md` | Every section and field, and what it controls | When the shape changes |

## Editing flow

1. Edit `ar.json`. Write genuine Arabic: no translated English idioms or slogans (`specs/website-redesign.md` §5).
2. `npm run check-content` checks every language in `SITE_LANGS` against `ar.json`: same keys, no empty text, only
   known `{placeholders}` (it also runs before `npm run build`).
3. Shape change (a field added or removed): update `schemas/content.schema.json`, the `Dict` interface in
   `src/app/i18n/translations.ts`, and the component that reads it.

## Counts in the copy

`{books}`, `{mushafs}`, `{tartilReciters}`, … in any text become the catalog's count with its noun in Arabic
counting, from `counts` in `ar.json` and `catalogs/stats.json`, exact: «244 قارئاً». Use them instead
of writing a number, so the copy follows the catalogs.

## Catalogs

`scripts/fetch-catalogs.mjs` runs before every build. It reads the catalogs the apps read on data.wursha.com and
keeps only what the pages show, in Arabic. A catalog that can't be fetched or looks wrong keeps its committed copy,
so commit `catalogs/` when it changes. The deploy workflow also runs every night, so the published pages follow the
catalogs without a commit.

## Images

`public/shots/{en,ar}/` is made by `npm run import-shots` from the store screenshots (see the script header).
The site uses the Arabic set: the hero's spread and phone, and the features section's screens.

`public/editions/<id>-icon.webp` is a WebP copy of the app repo's `editions/<edition>/assets/icon.png`; copy it
again when an app's icon changes. Book covers and Mushaf covers and previews load from data.wursha.com.

The stores' badges (`public/badges/`) and the editions' promo cards (`public/editions/<id>-promo*.webp`) are not
shown by the current pages: the download buttons are drawn in CSS (`src/app/shared/get-app.component.ts`,
`src/app/sections/download.component.ts`).

## Releases

`npm run update-links` fetches the newest Mac/Windows downloads and, once a release has one, the Linux .deb
(`urls.linux`) from `WurshaApps/QuranHolder_Releases` into `apps.json` (editions without a `release` prefix are
skipped). `urls.flathub` (`https://flathub.org/apps/com.wursha.QuranHolder`) is set by hand once the app is listed.

Announce each release on the blog: add a post at the top of `blog.json` with a new `slug` (`v35-1-2`, no
dots), the `version`, the release `date` and `en` + `ar` text. The Arabic follows the app repo's
`CHANGELOG.md`, the English its store What's New (`store/listings/en-US/listing.json`). A post may add
other languages under `text`; languages without one show the English text and `blog.langNote`.
A post's text and each of its sections may have an `image` (`{ src, alt }`, a 4:5 1080x1350 picture under
`public/blog/<slug>/`, shown under the summary or after the section); give it `alt` text in each language.
`npm run check-content` checks the order, slugs, that no text is empty and that every image exists.
For a release worth announcing on the home page, also change `hero.news.text` in `ar.json`: the line
above the headline links to the newest post.
