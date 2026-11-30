import { inject } from '@angular/core';
import type { ActivatedRouteSnapshot, CanMatchFn, ResolveFn, Routes, UrlSegment } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { LegalPageComponent } from './legal/legal-page.component';
import { NotFoundComponent } from './not-found/not-found.component';
import { I18nService, SITE_URL } from './i18n/i18n.service';
import { isSiteLang, type Lang } from './i18n/locales';
import type { Dict } from './i18n/translations';
// The catalog pages' resolvers (specs/website-redesign.md §10): each loads its catalog on demand, sets the head and
// hands the component what it shows as its `page` input.
import * as pages from './catalogs/resolvers';

const isLangSegment: CanMatchFn = (_route, segments: UrlSegment[]) => isSiteLang(segments[0]?.path);
// `:lang/blog/:slug` only matches posts in content/blog.json; anything else falls through to `**`.
const isPostSegment: CanMatchFn = async (_route, segments: UrlSegment[]) =>
    isSiteLang(segments[0]?.path) && (await import('./blog/posts')).findPost(segments[2]?.path) !== undefined;
const langDict: ResolveFn<Dict> = (route: ActivatedRouteSnapshot) => inject(I18nService).use(route.paramMap.get('lang') as Lang);
// `/` is prerendered in Arabic for crawlers and no-JS visitors; the inline script in index.html sends
// everyone else to `/ar/` before Angular starts.
const rootDict: ResolveFn<Dict> = () => inject(I18nService).use('ar');
const legalDict =
    (page: 'privacy' | 'license'): ResolveFn<Dict> =>
    (route: ActivatedRouteSnapshot) =>
        inject(I18nService).use((route.paramMap.get('lang') as Lang | null) ?? 'ar', page);
const notFoundDict: ResolveFn<Dict> = (_route, state) => {
    const segment = state.url.split(/[/?#]/)[1];
    return inject(I18nService).use(isSiteLang(segment) ? segment : 'ar', 'notFound');
};
const blogDict: ResolveFn<Dict> = (route: ActivatedRouteSnapshot) =>
    inject(I18nService).use(route.paramMap.get('lang') as Lang, 'blog');
const postDict: ResolveFn<Dict> = async (route: ActivatedRouteSnapshot) => {
    const i18n = inject(I18nService); // before the await, while still in the injection context
    const [{ findPost, postText }, { postLd }] = await Promise.all([import('./blog/posts'), import('./i18n/structured-data')]);
    const lang = route.paramMap.get('lang') as Lang;
    const post = findPost(route.paramMap.get('slug'))!;
    const { text, lang: textLang } = postText(post, lang);
    return i18n.use(lang, `blog/${post.slug}`, (dict) => ({
        title: `${text.title} — ${dict.brand}`,
        description: text.summary,
        ld: postLd(dict, post, text, textLang, `${SITE_URL}/${lang}/blog/${post.slug}/`),
    }));
};

// Catalog item pages only match an item the catalog lists; anything else falls through to `**` (404).
const isMushaf: CanMatchFn = async (_r, s: UrlSegment[]) =>
    isSiteLang(s[0]?.path) && (await import('./catalogs/data').then((m) => m.loadMushafs())).mushafs.some((m) => m.key === s[2]?.path);
const isBook: CanMatchFn = async (_r, s: UrlSegment[]) =>
    isSiteLang(s[0]?.path) && (await import('./catalogs/data').then((m) => m.loadBooks())).books.some((b) => b.column === s[2]?.path);
const isChapter: CanMatchFn = async (_r, s: UrlSegment[]) =>
    isSiteLang(s[0]?.path) && (await import('./catalogs/data').then((m) => m.loadAthkar())).categories.some((c) => String(c.id) === s[2]?.path);

export const routes: Routes = [
    { path: '', pathMatch: 'full', component: HomeComponent, resolve: { dict: rootDict } },
    { path: ':lang', canMatch: [isLangSegment], component: HomeComponent, resolve: { dict: langDict } },
    // `/privacy` (the app stores) and `/license` (the Linux metainfo) are Arabic for crawlers, and index.html's
    // script sends visitors to `/ar/privacy/` or `/ar/license/` like it does for `/`.
    { path: 'privacy', component: LegalPageComponent, resolve: { dict: legalDict('privacy') } },
    { path: ':lang/privacy', canMatch: [isLangSegment], component: LegalPageComponent, resolve: { dict: legalDict('privacy') } },
    { path: 'license', component: LegalPageComponent, resolve: { dict: legalDict('license') } },
    { path: ':lang/license', canMatch: [isLangSegment], component: LegalPageComponent, resolve: { dict: legalDict('license') } },
    {
        path: ':lang/blog',
        canMatch: [isLangSegment],
        loadComponent: () => import('./blog/blog.component').then((m) => m.BlogComponent),
        resolve: { dict: blogDict },
    },
    {
        path: ':lang/blog/:slug',
        canMatch: [isPostSegment],
        loadComponent: () => import('./blog/post.component').then((m) => m.PostComponent),
        resolve: { dict: postDict },
    },
    {
        path: ':lang/mushafs',
        canMatch: [isLangSegment],
        loadComponent: () => import('./catalogs/mushafs.component').then((m) => m.MushafsComponent),
        resolve: { page: pages.mushafsPage },
    },
    {
        path: ':lang/mushafs/:key',
        canMatch: [isMushaf],
        loadComponent: () => import('./catalogs/mushaf.component').then((m) => m.MushafComponent),
        resolve: { page: pages.mushafPage },
    },
    {
        path: ':lang/library',
        canMatch: [isLangSegment],
        loadComponent: () => import('./catalogs/library.component').then((m) => m.LibraryPageComponent),
        resolve: { page: pages.libraryPage },
    },
    {
        path: ':lang/library/:column',
        canMatch: [isBook],
        loadComponent: () => import('./catalogs/book.component').then((m) => m.BookComponent),
        resolve: { page: pages.bookPage },
    },
    {
        path: ':lang/recitations',
        canMatch: [isLangSegment],
        loadComponent: () => import('./catalogs/tartil.component').then((m) => m.TartilComponent),
        resolve: { page: pages.tartilPage },
    },
    {
        path: ':lang/recitations/verse',
        canMatch: [isLangSegment],
        loadComponent: () => import('./catalogs/verse-reciters.component').then((m) => m.VerseRecitersComponent),
        resolve: { page: pages.verseRecitersPage },
    },
    {
        path: ':lang/athkar',
        canMatch: [isLangSegment],
        loadComponent: () => import('./catalogs/athkar.component').then((m) => m.AthkarComponent),
        resolve: { page: pages.athkarPage },
    },
    {
        path: ':lang/athkar/:id',
        canMatch: [isChapter],
        loadComponent: () => import('./catalogs/chapter.component').then((m) => m.ChapterComponent),
        resolve: { page: pages.chapterPage },
    },
    {
        path: ':lang/radio',
        canMatch: [isLangSegment],
        loadComponent: () => import('./catalogs/radio.component').then((m) => m.RadioComponent),
        resolve: { page: pages.radioPage },
    },
    // `404` is prerendered to `404.html` (scripts/seo-files.mjs moves it), which GitHub Pages serves for every
    // unknown address; `**` shows the same page when the app is already running.
    { path: '404', component: NotFoundComponent, resolve: { dict: notFoundDict } },
    { path: '**', component: NotFoundComponent, resolve: { dict: notFoundDict } },
];
