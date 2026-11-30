# Content contract

`ar.json` is the master: every language in `SITE_LANGS` (`src/app/i18n/locales.ts`, the 14 interface languages of the apps) has its shape,
checked by `npm run check-content` against `schemas/content.schema.json` and the `Dict` interface in
`src/app/i18n/translations.ts`. `{name}` tokens: a key of `counts` becomes that catalog's count (content/README.md
"Counts in the copy"); the others are filled by the component that reads the text, and check-content rejects unknown ones.

| Key | Read by | Purpose |
|---|---|---|
| `meta` | `I18nService` (document head) | The home page's `<title>` and meta description |
| `brand` | `header`, `footer` | Logo text «ورشة» |
| `nav` | `header`, `footer`, `layout` | Header and footer links, the mobile menu's open/close labels, the skip link |
| `counts` | `fill()` / `countText()` | Arabic counting forms of each catalog count |
| `hero` | `hero`, `header`, `get-app`, `blog/post` | Tagline, subtitle, the device-aware download button, the platforms line, image alt texts, release announcement |
| `sections` | `tiles` | «أقسام التطبيق»: one tile per part of the app, linking to its catalog page |
| `features` | `features` | «أبواب التطبيق»: ARIA tabs with points and screens |
| `download` | `download` | The download section: five platform cards, the specialized editions' line |
| `editions` | `hero`, `download`, `structured-data`, resolvers | Edition names (the main app's name is the `<h1>` and the suffix of catalog page titles) and one line each |
| `library` | `band` | The library card on the home page |
| `languages` | `band` | The interface languages card; names from `locales.ts` |
| `account` | `band` | Optional account: why to sign in, and the privacy link |
| `downloads` | `download`, `blog` | Store link labels, the blog's version label |
| `footer` | `footer` | About line, rights, column titles, privacy and license links |
| `catalogs` | `src/app/catalogs/*` | The catalog pages (`specs/website-redesign.md` §10) |
| `privacy` | `legal/legal-page.component`, `I18nService` | The privacy policy page `/<lang>/privacy/` and its head |
| `license` | `legal/legal-page.component`, `I18nService` | The license page `/<lang>/license/` and its head |
| `blog` | `blog/blog.component`, `blog/post.component`, `I18nService` | The blog `/<lang>/blog/`; posts are in `blog.json` |
| `notFound` | `not-found` | The 404 page |

## Fields

```ts
CountForms: { one, two, few, many, hundred }   // {n} is the number: 1, 2, 3–10, 11–99, 100/200/…
meta:      { title, description }
brand:     string
nav:       { label, home, mushafs, library, recitations, athkar, radio, blog, download, menu, close, skip }
counts:    { [mushafs|riwayat|books|tartilReciters|tartilRecordings|verseReciters|verseRecordings|athkarChapters|athkar|stations|channels]: CountForms }
hero:      { title, subtitle, cta, more, imageAlt, phoneAlt, news: { label, text },
             download: { [any|ios|android|mac|windows|linux]: { title, sub } } }
sections:  { title, subtitle, tiles: { [read|listen|memorize|reflect|athkar|radio]: { title, text } } }
features:  { title, subtitle, tabs: [{ id, label, title, lede, points: string[], shots: string[], note? }] }
download:  { title, subtitle, platforms: { ios, android, mac, windows, linux }, notes: { mac, windows, linux }, editions }
editions:  { list: { [madina|tajweed|warsh|qalon|shamarli]: { name, line } } }
library:   { title, text, all }
languages: { title, subtitle }
account:   { title, subtitle }   // the privacy link reuses footer.privacy
downloads: { version, columns: { mac, windows, linux, ubuntu }, links: { ios, android, mac, windows, linux, flathub }, winNote }
footer:    { about, rights, privacy, license, columns: { download, sections, about } }
catalogs:  { breadcrumb, search, all, noResults, getApp, getAppNote,
             mushafs, mushaf, library, book, recitations, athkar, radio }   // one block per page; see schemas/content.schema.json
privacy:   { metaTitle, metaDescription, title, updated, intro,
             sections: [{ title, paragraphs: string[], items: string[] }] }
license:   same shape as privacy
blog:      { metaTitle, metaDescription, title, subtitle, readMore, all, langNote }
notFound:  { metaTitle, title, text, home }
```

Notes:

- The hero's headline (`<h1>`) is the main app's name, `editions.list.madina.name`; `hero.title` is the tagline under it.
- `hero.download`: the primary download button. The prerendered page shows `any` (links to `#download`); after load
  `DeviceService` switches it to the visitor's platform. `hero.more` (with `{platforms}`) lists the other platforms.
- `hero.cta` is the blog posts' download button.
- `features.tabs[].id` is one of read, listen, memorize, reflect, athkar, radio; each `shots` id picks
  `public/shots/<lang>/<id>.webp`. `note` is an optional line under the points.
- `download.editions` must contain `{apps}`: the specialized editions' names, each linked to its Google Play page
  (App Store when it has none).
- `editions.list` keys must match `apps.json` ids.
- `catalogs.*.metaTitle` / `metaDescription`: each list page's head; they may use count tokens.
- `catalogs.radio.countries`, `.kinds`, `.tvKinds`: names of the catalog's country codes and kinds. A new code in the
  radio catalog needs its name here, or the page shows the code.
- `catalogs.getAppNote`: the fine print under «اقرأه في حامل القرآن», one line per target: `any` (the download
  section, before the device is known), `ios`, `android`, `mac`, `windows`, `linux` (the .deb), `flathub`.
- `catalogs.library.categories`: each book category's name and its Aya page tab (`whereText`'s `{tab}`), in the
  app's words; `catalogs.mushaf.roles`: the credit roles printed, published, prepared; `catalogs.mushafs.other`: the
  series of Mushafs in none; `catalogs.book.hijri`: a death year, «{n} هـ».
- `nav.language`: the language picker's label (header, mobile menu, footer).
- `catalogs.athkar.chapterDescription` uses `{title}` and `{count}`; `catalogs.athkar.times` is the «تكرار» count.

## `apps.json`

```ts
{ version: "35.0.2", apps: [{ id, accent: "#rrggbb", promoAlt: { en, ar }, release?: "madina", urls: { ios?, android?, mac?, windows? } }] }
```

Order of `apps` is the display order. `accent` is the edition's store colour (card panel). `release` is
the tag prefix in `WurshaApps/QuranHolder_Releases` used by `scripts/update-links.mjs`. `version` is shown nowhere on the site (`update-links` keeps it). `promoAlt` is the alt
text of the edition's promo card (`public/editions/<id>-promo.webp`): `ar` on RTL pages, `en` on the others.
- `account`: Google's OAuth brand verification checks that the home page says why the apps ask for
  Google data and links the privacy policy; this section does both. Keep it true to the app repo's
  `specs/accounts.md` (providers per platform, what syncs) and to the `privacy` text.
- `privacy`: plain text; `https://…` URLs and email addresses become links on the page. Sections and their
  `paragraphs`/`items` counts must match `en.json` (checked). Keep it true to what the apps do — the data
  list follows the app repo's `specs/accounts.md` §4/§8 — and change `updated` with every edit.
