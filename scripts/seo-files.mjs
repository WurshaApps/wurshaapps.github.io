#!/usr/bin/env node
// Runs after `ng build` (package.json "postbuild") on the prerendered site in dist/wdc/browser:
// - moves the prerendered 404 page (404/index.html) to 404.html, which GitHub Pages serves for unknown addresses;
// - writes sitemap.xml from every page whose canonical link is its own address (so `/`, `/privacy` and
//   `/license`, which point at their Arabic page, are left out), with each page's hreflang alternates;
// - writes robots.txt, which allows everything and names the sitemap.
import { readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_URL = 'https://wursha.com';
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'wdc', 'browser');

await rename(join(out, '404', 'index.html'), join(out, '404.html'));
await rm(join(out, '404'), { recursive: true });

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
if (pages.length < 14) throw new Error(`sitemap: only ${pages.length} pages have a canonical link to themselves`);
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
console.log(`seo-files: 404.html, robots.txt and sitemap.xml with ${pages.length} pages`);
