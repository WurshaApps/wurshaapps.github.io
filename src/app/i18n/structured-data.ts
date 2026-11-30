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

const OPERATING_SYSTEMS = { android: 'Android', ios: 'iOS, iPadOS', mac: 'macOS', windows: 'Windows', linux: 'Linux', flathub: 'Linux' } as const;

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

/** Home page: the organization, the site and one MobileApplication per edition, with its store links. */
export function homeLd(dict: Dict, lang: Lang): JsonLd {
    const apps = APPS.map((app) => {
        const platforms = Object.keys(app.urls) as (keyof typeof OPERATING_SYSTEMS)[];
        const stores = platforms.map((p) => app.urls[p]!);
        return {
            '@type': 'MobileApplication',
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
    });
    return {
        '@context': 'https://schema.org',
        '@graph': [
            organization(dict),
            {
                '@type': 'WebSite',
                '@id': `${SITE_URL}/#website`,
                name: dict.brand,
                url: `${SITE_URL}/`,
                publisher: { '@id': ORG_ID },
            },
            ...apps,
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
        author: organization(dict),
        publisher: organization(dict),
    };
}
