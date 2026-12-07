#!/usr/bin/env node
// Runs after `ng build` (package.json "postbuild") on the prerendered site in dist/wdc/browser:
// - moves the prerendered 404 page (404/index.html) to 404.html, which GitHub Pages serves for unknown addresses,
//   with a script that sends an app link without the app (/<slug>/…, scripts/short-links.mjs) to its short link;
// - writes sitemap.xml from every page whose canonical link is its own address (so `/`, `/privacy` and
//   `/license`, which point at their Arabic page, are left out), with each page's hreflang alternates;
// - writes robots.txt, which allows everything and names the sitemap;
// - writes redirect pages for the old addresses of the languages the site is not built in (LOCALES not in SITE_LANGS,
//   src/app/i18n/locales.ts): `/<lang>/`, its privacy, license and blog pages and every post go to the Arabic page.
//   GitHub Pages has no server redirects, so each is a small page with a meta refresh, a canonical link to the Arabic
//   page and `noindex`;
// - writes the same redirect pages for the moved pages of every site language (MOVED): `/<lang>/recitations/verse/`
//   goes to `/<lang>/recitations/`, which lists both kinds of recitation.
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LINKS } from './short-links.mjs';

const SITE_URL = 'https://wursha.com';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist', 'wdc', 'browser');

await rename(join(out, '404', 'index.html'), join(out, '404.html'));
await rm(join(out, '404'), { recursive: true });
// An app link opens the app where it is installed; here it is unknown, so it goes on to its edition's short link,
// which sends the reader to the store.
const slugs = LINKS.map((l) => l.slug).join('|');
const notFound = await readFile(join(out, '404.html'), 'utf8');
if (!notFound.includes('<head>')) throw new Error('seo-files: 404.html has no <head>');
await writeFile(
    join(out, '404.html'),
    notFound.replace(
        '<head>',
        `<head><script>(function(){var m=/^\\/(${slugs})\\/./.exec(location.pathname);if(m)location.replace('/'+m[1]+'/');})();</script>`,
    ),
);

const pages = [];
for (const file of await readdir(out, { recursive: true })) {
    if (!file.endsWith('index.html')) continue;
    const html = await readFile(join(out, file), 'utf8');
    const dir = relative('.', dirname(file)).split(sep).join('/');
    const url = `${SITE_URL}/${dir && dir !== '.' ? `${dir}/` : ''}`;
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (canonical !== url) continue;
    const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(([, lang, href]) => ({ lang, href }));
    pages.push({ url, alternates });
}
if (pages.length < 100) throw new Error(`sitemap: only ${pages.length} pages have a canonical link to themselves`);
pages.sort((a, b) => a.url.localeCompare(b.url));

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...pages.map(({ url, alternates }) =>
        [
            '  <url>',
            `    <loc>${esc(url)}</loc>`,
            ...alternates.map((a) => `    <xhtml:link rel="alternate" hreflang="${esc(a.lang)}" href="${esc(a.href)}"/>`),
            '  </url>',
        ].join('\n'),
    ),
    '</urlset>',
    '',
].join('\n');
await writeFile(join(out, 'sitemap.xml'), sitemap);
await writeFile(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

// Redirect pages for the languages that wait for a translation.
const locales = await readFile(join(root, 'src', 'app', 'i18n', 'locales.ts'), 'utf8');
const all = [...locales.slice(0, locales.indexOf('] as const')).matchAll(/code: '([a-z]{2})'/g)].map((m) => m[1]);
const site = [...(locales.match(/SITE_LANGS: readonly Lang\[\] = \[([^\]]*)\]/)?.[1] ?? '').matchAll(/'([a-z]{2})'/g)].map((m) => m[1]);
if (!all.length || !site.includes('ar')) throw new Error('seo-files: LOCALES or SITE_LANGS not found in locales.ts');
const posts = JSON.parse(await readFile(join(root, 'content', 'blog.json'), 'utf8')).posts.map((p) => `blog/${p.slug}/`);
const paths = ['', 'privacy/', 'license/', 'blog/', ...posts];
const redirect = (to) =>
    `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>حامل القرآن — ورشة</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${to}">
<meta http-equiv="refresh" content="0; url=${to}">
<script>
var moved = { editions: 'download', downloads: 'download', tech: 'download', reciters: 'features', sciences: 'features', gestures: 'features', books: 'library' };
var hash = location.hash.slice(1);
location.replace(${JSON.stringify(to)} + (hash ? '#' + (moved[hash] || hash) : ''));
</script>
</head>
<body><p><a href="${to}">${to}</a></p></body>
</html>
`;
let redirects = 0;
for (const lang of all.filter((l) => !site.includes(l))) {
    for (const path of paths) {
        const dir = join(out, lang, path);
        await mkdir(dir, { recursive: true });
        await writeFile(join(dir, 'index.html'), redirect(`${SITE_URL}/ar/${path}`));
        redirects++;
    }
}
const MOVED = { 'recitations/verse/': 'recitations/' };
for (const lang of site) {
    for (const [from, to] of Object.entries(MOVED)) {
        const dir = join(out, lang, from);
        await mkdir(dir, { recursive: true });
        await writeFile(join(dir, 'index.html'), redirect(`${SITE_URL}/${lang}/${to}`));
        redirects++;
    }
}
console.log(`seo-files: 404.html (with the app-link fallback), robots.txt, sitemap.xml with ${pages.length} pages, ${redirects} redirect pages`);
