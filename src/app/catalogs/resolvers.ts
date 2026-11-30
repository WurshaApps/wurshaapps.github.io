import { inject } from '@angular/core';
import type { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { I18nService, SITE_URL, STATS } from '../i18n/i18n.service';
import type { Lang } from '../i18n/locales';
import { bookLd, catalogLd, mushafLd, type Crumb } from '../i18n/structured-data';
import { countText, fill, type Dict } from '../i18n/translations';
import * as data from './data';
import { hijri } from './format';
import * as localize from './localize';

/**
 * The catalog pages' resolvers. Each loads its catalog (a chunk of its own), sets the page's head (title, description,
 * canonical, JSON-LD, Open Graph image) through `I18nService.use`, and returns what the page shows: the route's `page`
 * input. Every page is prerendered (app.routes.server.ts) and listed in the sitemap.
 */

/** The breadcrumb of a page: home, then the list, then the item. Shown on the page and in its JSON-LD. */
export type Crumbs = Crumb[];

const langOf = (route: ActivatedRouteSnapshot) => route.paramMap.get('lang') as Lang;
const home = (dict: Dict): Crumb => ({ name: dict.nav.home, path: '' });
const f = (dict: Dict, text: string, values: Record<string, string | number> = {}) => fill(text, dict, STATS, values);
/** A description cut to about 160 characters at a word boundary. */
const short = (text: string, max = 160) => (text.length <= max ? text : `${text.slice(0, text.lastIndexOf(' ', max))}…`);

export interface MushafsPage {
    crumbs: Crumbs;
    catalog: data.MushafsCatalog;
}
export const mushafsPage: ResolveFn<MushafsPage> = async (route) => {
    const i18n = inject(I18nService);
    const lang = langOf(route);
    const catalog = localize.mushafs(await data.loadMushafs(), lang, await i18n.dict(lang));
    let crumbs: Crumbs = [];
    await i18n.use(langOf(route), 'mushafs', (dict) => {
        const t = dict.catalogs.mushafs;
        crumbs = [home(dict), { name: t.title, path: 'mushafs/' }];
        const description = f(dict, t.metaDescription);
        return {
            title: f(dict, t.metaTitle),
            description,
            ld: catalogLd(langOf(route), crumbs, {
                name: t.title,
                description,
                items: catalog.mushafs.map((m) => ({ name: m.name, path: `mushafs/${m.key}/` })),
            }),
        };
    });
    return { crumbs, catalog };
};

export interface MushafPage {
    crumbs: Crumbs;
    mushaf: data.Mushaf;
    series?: { key: string; title: string };
    sameRiwaya: data.Mushaf[];
    sameSeries: data.Mushaf[];
}
export const mushafPage: ResolveFn<MushafPage> = async (route) => {
    const i18n = inject(I18nService);
    const lang = langOf(route);
    const catalog = localize.mushafs(await data.loadMushafs(), lang, await i18n.dict(lang));
    const key = route.paramMap.get('key');
    const mushaf = catalog.mushafs.find((m) => m.key === key)!;
    const series = catalog.series.find((s) => s.key === mushaf.series);
    let crumbs: Crumbs = [];
    await i18n.use(langOf(route), `mushafs/${mushaf.key}`, (dict) => {
        crumbs = [home(dict), { name: dict.catalogs.mushafs.title, path: 'mushafs/' }, { name: mushaf.shortName, path: `mushafs/${mushaf.key}/` }];
        const description = short(`${mushaf.name}: ${mushaf.description}.`);
        return {
            title: `${mushaf.name} — ${dict.editions.list.madina.name}`,
            description,
            image: mushaf.coverFull,
            ld: catalogLd(langOf(route), crumbs, { name: mushaf.name, description, main: mushafLd(mushaf) }),
        };
    });
    const others = catalog.mushafs.filter((m) => m.key !== mushaf.key);
    return {
        crumbs,
        mushaf,
        series,
        sameRiwaya: others.filter((m) => m.riwayaKey === mushaf.riwayaKey).slice(0, 7),
        sameSeries: others.filter((m) => m.series === mushaf.series && m.riwayaKey !== mushaf.riwayaKey).slice(0, 7),
    };
};

export interface LibraryPage {
    crumbs: Crumbs;
    catalog: data.BooksCatalog;
}
export const libraryPage: ResolveFn<LibraryPage> = async (route) => {
    const i18n = inject(I18nService);
    const lang = langOf(route);
    const catalog = localize.books(await data.loadBooks(), lang, await i18n.dict(lang));
    let crumbs: Crumbs = [];
    await i18n.use(langOf(route), 'library', (dict) => {
        const t = dict.catalogs.library;
        crumbs = [home(dict), { name: t.title, path: 'library/' }];
        const description = f(dict, t.metaDescription);
        return {
            title: f(dict, t.metaTitle),
            description,
            ld: catalogLd(langOf(route), crumbs, {
                name: t.title,
                description,
                items: catalog.books.map((b) => ({ name: b.title, path: `library/${b.column}/` })),
            }),
        };
    });
    return { crumbs, catalog };
};

export interface BookPage {
    crumbs: Crumbs;
    book: data.Book;
    category: data.BookCategory;
    related: data.Book[];
}
export const bookPage: ResolveFn<BookPage> = async (route) => {
    const i18n = inject(I18nService);
    const lang = langOf(route);
    const catalog = localize.books(await data.loadBooks(), lang, await i18n.dict(lang));
    const column = route.paramMap.get('column');
    const book = catalog.books.find((b) => b.column === column)!;
    const category = catalog.categories.find((c) => c.key === book.category)!;
    let crumbs: Crumbs = [];
    await i18n.use(langOf(route), `library/${book.column}`, (dict) => {
        crumbs = [
            home(dict),
            { name: dict.catalogs.library.title, path: 'library/' },
            { name: book.title, path: `library/${book.column}/` },
        ];
        const comma = ['ar', 'fa', 'ur', 'ps'].includes(lang) ? '، ' : ', ';
        const by = book.death ? `${book.author} (${dict.catalogs.book.died} ${hijri(book.death, dict.catalogs.book, comma)})` : book.author;
        return {
            title: `${book.title}${comma}${by} — ${dict.editions.list.madina.name}`,
            description: short(book.summary),
            image: book.coverFull,
            ld: catalogLd(langOf(route), crumbs, { name: book.title, description: short(book.summary), main: bookLd(book) }),
        };
    });
    const sameAuthor = catalog.books.filter((b) => b.author === book.author && b.column !== book.column);
    const sameCategory = catalog.books.filter((b) => b.category === book.category && b.column !== book.column && b.author !== book.author);
    return { crumbs, book, category, related: [...sameAuthor, ...sameCategory].slice(0, 7) };
};

export interface TartilPage {
    crumbs: Crumbs;
    catalog: data.TartilCatalog;
}
export const tartilPage: ResolveFn<TartilPage> = async (route) => {
    const i18n = inject(I18nService);
    const catalog = localize.tartil(await data.loadTartil(), langOf(route));
    let crumbs: Crumbs = [];
    await i18n.use(langOf(route), 'recitations', (dict) => {
        const t = dict.catalogs.recitations;
        crumbs = [home(dict), { name: t.title, path: 'recitations/' }];
        const description = f(dict, t.metaDescription);
        return {
            title: f(dict, t.metaTitle),
            description,
            ld: catalogLd(langOf(route), crumbs, { name: t.title, description, items: catalog.reciters.map((r) => ({ name: r.name })) }),
        };
    });
    return { crumbs, catalog };
};

export interface VerseRecitersPage {
    crumbs: Crumbs;
    catalog: data.VerseRecitersCatalog;
}
export const verseRecitersPage: ResolveFn<VerseRecitersPage> = async (route) => {
    const i18n = inject(I18nService);
    const lang = langOf(route);
    const catalog = localize.verseReciters(await data.loadVerseReciters(), lang, await i18n.dict(lang));
    let crumbs: Crumbs = [];
    await i18n.use(langOf(route), 'recitations/verse', (dict) => {
        const t = dict.catalogs.recitations;
        crumbs = [home(dict), { name: t.title, path: 'recitations/' }, { name: t.verse, path: 'recitations/verse/' }];
        const description = f(dict, t.verseMetaDescription);
        return {
            title: f(dict, t.verseMetaTitle),
            description,
            ld: catalogLd(langOf(route), crumbs, { name: `${t.title}: ${t.verse}`, description, items: catalog.reciters.map((r) => ({ name: r.name })) }),
        };
    });
    return { crumbs, catalog };
};

export interface AthkarPage {
    crumbs: Crumbs;
    catalog: data.AthkarCatalog;
}
export const athkarPage: ResolveFn<AthkarPage> = async (route) => {
    const i18n = inject(I18nService);
    const catalog = localize.athkar(await data.loadAthkar(), langOf(route));
    let crumbs: Crumbs = [];
    await i18n.use(langOf(route), 'athkar', (dict) => {
        const t = dict.catalogs.athkar;
        crumbs = [home(dict), { name: t.title, path: 'athkar/' }];
        const description = f(dict, t.metaDescription);
        return {
            title: f(dict, t.metaTitle),
            description,
            ld: catalogLd(langOf(route), crumbs, {
                name: t.title,
                description,
                items: catalog.categories.map((c) => ({ name: c.title, path: `athkar/${c.id}/` })),
            }),
        };
    });
    return { crumbs, catalog };
};

export interface ChapterPage {
    crumbs: Crumbs;
    chapter: data.AthkarChapter;
    prev?: data.AthkarChapter;
    next?: data.AthkarChapter;
}
export const chapterPage: ResolveFn<ChapterPage> = async (route) => {
    const i18n = inject(I18nService);
    const catalog = localize.athkar(await data.loadAthkar(), langOf(route));
    const index = catalog.categories.findIndex((c) => String(c.id) === route.paramMap.get('id'));
    const chapter = catalog.categories[index];
    let crumbs: Crumbs = [];
    await i18n.use(langOf(route), `athkar/${chapter.id}`, (dict) => {
        const t = dict.catalogs.athkar;
        crumbs = [home(dict), { name: t.title, path: 'athkar/' }, { name: chapter.title, path: `athkar/${chapter.id}/` }];
        const description = f(dict, t.chapterDescription, { title: chapter.title, count: countText(chapter.items.length, dict.counts.athkar) });
        return {
            title: `${chapter.title} — ${dict.editions.list.madina.name}`,
            description,
            ld: catalogLd(langOf(route), crumbs, { name: chapter.title, description, items: chapter.items.map((i) => ({ name: short(i.text, 110) })) }),
        };
    });
    return { crumbs, chapter, prev: catalog.categories[index - 1], next: catalog.categories[index + 1] };
};

export interface RadioPage {
    crumbs: Crumbs;
    catalog: data.RadioCatalog;
}
export const radioPage: ResolveFn<RadioPage> = async (route) => {
    const i18n = inject(I18nService);
    const catalog = localize.radio(await data.loadRadio(), langOf(route));
    let crumbs: Crumbs = [];
    await i18n.use(langOf(route), 'radio', (dict) => {
        const t = dict.catalogs.radio;
        crumbs = [home(dict), { name: t.title, path: 'radio/' }];
        const description = f(dict, t.metaDescription);
        return {
            title: f(dict, t.metaTitle),
            description,
            ld: catalogLd(langOf(route), crumbs, {
                name: t.title,
                description,
                items: [...catalog.channels, ...catalog.stations].map((s) => ({ name: s.name })),
            }),
        };
    });
    return { crumbs, catalog };
};

/** Absolute address of a site path, for the few links that leave the router (none yet). */
export const absolute = (lang: Lang, path: string) => `${SITE_URL}/${lang}/${path}`;
