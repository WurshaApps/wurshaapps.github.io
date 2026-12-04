import { APPS } from '../shared/catalog';
import type { Post, PostText } from '../blog/posts';
import type { Lang } from './locales';
import type { Dict } from './translations';

/**
 * schema.org data for the page head (`<script type="application/ld+json">`, written by
 * I18nService.applyHead). Only facts the page itself shows: no ratings or review counts.
 */
export type JsonLd = Record<string, unknown>;

const SITE_URL = 'https://wursha.com';
const ORG_ID = `${SITE_URL}/#organization`;
const APP_ID = `${SITE_URL}/#app`;

const OPERATING_SYSTEMS = { android: 'Android', ios: 'iOS, iPadOS', mac: 'macOS', windows: 'Windows', linux: 'Linux', flathub: 'Linux', msstore: 'Windows' } as const;

function organization(dict: Dict): JsonLd {
    return {
        '@type': 'Organization',
        '@id': ORG_ID,
        name: dict.brand,
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/wursha-logo.png`,
        sameAs: ['https://t.me/wursha', 'https://twitter.com/WurshaApps'],
    };
}

/** The main app (Quran Holder), the one the home page is about. */
function mainApp(dict: Dict, lang: Lang): JsonLd {
    const app = APPS[0];
    const platforms = Object.keys(app.urls) as (keyof typeof OPERATING_SYSTEMS)[];
    const stores = platforms.map((p) => app.urls[p]!);
    return {
        '@type': 'MobileApplication',
        '@id': APP_ID,
        name: dict.editions.list[app.id].name,
        description: dict.editions.list[app.id].line,
        applicationCategory: 'ReferenceApplication',
        operatingSystem: [...new Set(platforms.map((p) => OPERATING_SYSTEMS[p]))].join(', '),
        inLanguage: lang,
        installUrl: stores[0],
        sameAs: stores,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': ORG_ID },
    };
}

/** Home page: the organization, the site and the main app with its store links. */
export function homeLd(dict: Dict, lang: Lang): JsonLd {
    return {
        '@context': 'https://schema.org',
        '@graph': [
            organization(dict),
            { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: dict.brand, url: `${SITE_URL}/`, publisher: { '@id': ORG_ID } },
            mainApp(dict, lang),
        ],
    };
}

/** A blog post: its headline, summary, release date and cover image. */
export function postLd(dict: Dict, post: Post, text: PostText, textLang: Lang, url: string): JsonLd {
    return {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: text.title,
        description: text.summary,
        datePublished: post.date,
        inLanguage: textLang,
        url,
        mainEntityOfPage: url,
        ...(text.image ? { image: `${SITE_URL}/${text.image.src}` } : {}),
        author: text.author ? { '@type': 'Person', name: text.author.name, worksFor: { '@id': ORG_ID } } : organization(dict),
        publisher: organization(dict),
    };
}

/** One step of a page's breadcrumb: its name and its address under `/<lang>/` (`''` is the home page). */
export interface Crumb {
    name: string;
    path: string;
}

function breadcrumb(lang: Lang, crumbs: Crumb[]): JsonLd {
    return {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${SITE_URL}/${lang}/${c.path}` })),
    };
}

/**
 * A catalog page: its breadcrumb, and what it is about. A list page names its items (`ItemList`, with each item's
 * page when it has one); a book or Mushaf page describes the work (`main`).
 */
export function catalogLd(
    lang: Lang,
    crumbs: Crumb[],
    page: { name: string; description: string; items?: { name: string; path?: string }[]; main?: JsonLd },
): JsonLd {
    const url = `${SITE_URL}/${lang}/${crumbs.at(-1)!.path}`;
    const graph: JsonLd[] = [
        {
            '@type': 'CollectionPage',
            '@id': url,
            url,
            name: page.name,
            description: page.description,
            inLanguage: lang,
            isPartOf: { '@id': `${SITE_URL}/#website` },
            breadcrumb: breadcrumb(lang, crumbs),
            ...(page.main ? { mainEntity: page.main } : {}),
            ...(page.items
                ? {
                      mainEntity: {
                          '@type': 'ItemList',
                          numberOfItems: page.items.length,
                          itemListElement: page.items.map((item, i) => ({
                              '@type': 'ListItem',
                              position: i + 1,
                              name: item.name,
                              ...(item.path ? { url: `${SITE_URL}/${lang}/${item.path}` } : {}),
                          })),
                      },
                  }
                : {}),
        },
    ];
    if (page.main) graph[0]['@type'] = 'WebPage';
    return { '@context': 'https://schema.org', '@graph': graph };
}

/** A book of the library, read in the main app. */
export function bookLd(book: { title: string; name?: string; author: string; summary: string; coverFull: string; language?: string; tags?: string[] }): JsonLd {
    return {
        '@type': 'Book',
        name: book.title,
        ...(book.name ? { alternateName: book.name } : {}),
        author: { '@type': 'Person', name: book.author },
        description: book.summary,
        image: book.coverFull,
        inLanguage: book.language ?? 'ar',
        about: 'القرآن الكريم',
        ...(book.tags?.length ? { keywords: book.tags.join('، ') } : {}),
        isAccessibleForFree: true,
    };
}

/** A Mushaf (a printed edition of the Quran), read in the main app. */
export function mushafLd(m: { name: string; description: string; coverFull: string; publisher?: string; pages: number; riwaya: string }): JsonLd {
    return {
        '@type': 'Book',
        name: m.name,
        description: m.description,
        image: m.coverFull,
        numberOfPages: m.pages,
        inLanguage: 'ar',
        bookFormat: 'https://schema.org/EBook',
        about: `القرآن الكريم برواية ${m.riwaya}`,
        ...(m.publisher ? { publisher: { '@type': 'Organization', name: m.publisher } } : {}),
        isAccessibleForFree: true,
    };
}
