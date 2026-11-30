import { RenderMode, type ServerRoute } from '@angular/ssr';
import athkar from '@content/catalogs/athkar.json';
import books from '@content/catalogs/books.json';
import mushafs from '@content/catalogs/mushafs.json';
import { POSTS } from './blog/posts';
import { SITE_LOCALES } from './i18n/locales';

// Only the site languages are built (SITE_LANGS); the other languages' old addresses get redirect pages from
// scripts/seo-files.mjs.
const eachLang = async () => SITE_LOCALES.map((l) => ({ lang: l.code }));
const each = <T>(items: T[], params: (item: T) => Record<string, string>) => async () =>
    SITE_LOCALES.flatMap((l) => items.map((item) => ({ lang: l.code, ...params(item) })));

export const serverRoutes: ServerRoute[] = [
    { path: '', renderMode: RenderMode.Prerender },
    { path: ':lang', renderMode: RenderMode.Prerender, getPrerenderParams: eachLang },
    { path: 'privacy', renderMode: RenderMode.Prerender },
    { path: ':lang/privacy', renderMode: RenderMode.Prerender, getPrerenderParams: eachLang },
    { path: 'license', renderMode: RenderMode.Prerender },
    { path: ':lang/license', renderMode: RenderMode.Prerender, getPrerenderParams: eachLang },
    { path: ':lang/blog', renderMode: RenderMode.Prerender, getPrerenderParams: eachLang },
    { path: ':lang/blog/:slug', renderMode: RenderMode.Prerender, getPrerenderParams: each(POSTS, (p) => ({ slug: p.slug })) },
    { path: ':lang/mushafs', renderMode: RenderMode.Prerender, getPrerenderParams: eachLang },
    { path: ':lang/mushafs/:key', renderMode: RenderMode.Prerender, getPrerenderParams: each(mushafs.mushafs, (m) => ({ key: m.key })) },
    { path: ':lang/library', renderMode: RenderMode.Prerender, getPrerenderParams: eachLang },
    { path: ':lang/library/:column', renderMode: RenderMode.Prerender, getPrerenderParams: each(books.books, (b) => ({ column: b.column })) },
    { path: ':lang/recitations', renderMode: RenderMode.Prerender, getPrerenderParams: eachLang },
    { path: ':lang/recitations/verse', renderMode: RenderMode.Prerender, getPrerenderParams: eachLang },
    { path: ':lang/athkar', renderMode: RenderMode.Prerender, getPrerenderParams: eachLang },
    { path: ':lang/athkar/:id', renderMode: RenderMode.Prerender, getPrerenderParams: each(athkar.categories, (c) => ({ id: String(c.id) })) },
    { path: ':lang/radio', renderMode: RenderMode.Prerender, getPrerenderParams: eachLang },
    { path: '404', renderMode: RenderMode.Prerender },
    { path: '**', renderMode: RenderMode.Client },
];
