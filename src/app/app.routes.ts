import { inject } from '@angular/core';
import type { ActivatedRouteSnapshot, CanMatchFn, ResolveFn, Routes, UrlSegment } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { LegalPageComponent } from './legal/legal-page.component';
import { NotFoundComponent } from './not-found/not-found.component';
import { I18nService, SITE_URL } from './i18n/i18n.service';
import { isLang, type Lang } from './i18n/locales';
import type { Dict } from './i18n/translations';

const isLangSegment: CanMatchFn = (_route, segments: UrlSegment[]) => isLang(segments[0]?.path);
// `:lang/blog/:slug` only matches posts in content/blog.json; anything else falls through to `**`.
const isPostSegment: CanMatchFn = async (_route, segments: UrlSegment[]) =>
    isLang(segments[0]?.path) && (await import('./blog/posts')).findPost(segments[2]?.path) !== undefined;
const langDict: ResolveFn<Dict> = (route: ActivatedRouteSnapshot) => inject(I18nService).use(route.paramMap.get('lang') as Lang);
// `/` is prerendered in Arabic for crawlers and no-JS visitors; the inline script in index.html sends
// everyone else to their language before Angular starts.
const rootDict: ResolveFn<Dict> = () => inject(I18nService).use('ar');
const legalDict =
    (page: 'privacy' | 'license'): ResolveFn<Dict> =>
    (route: ActivatedRouteSnapshot) =>
        inject(I18nService).use((route.paramMap.get('lang') as Lang | null) ?? 'ar', page);
const notFoundDict: ResolveFn<Dict> = (_route, state) => {
    const segment = state.url.split(/[/?#]/)[1];
    return inject(I18nService).use(isLang(segment) ? segment : 'ar', 'notFound');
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

export const routes: Routes = [
    { path: '', pathMatch: 'full', component: HomeComponent, resolve: { dict: rootDict } },
    { path: ':lang', canMatch: [isLangSegment], component: HomeComponent, resolve: { dict: langDict } },
    // `/privacy` (the app stores) and `/license` (the Linux metainfo) are Arabic for crawlers, and index.html's
    // script sends visitors to `/<lang>/privacy/` or `/<lang>/license/` like it does for `/`.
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
    // `404` is prerendered to `404.html` (scripts/seo-files.mjs moves it), which GitHub Pages serves for every
    // unknown address; `**` shows the same page when the app is already running. Its language comes from the
    // address (`/en/old-page` is English), Arabic when it has none.
    { path: '404', component: NotFoundComponent, resolve: { dict: notFoundDict } },
    { path: '**', component: NotFoundComponent, resolve: { dict: notFoundDict } },
];
