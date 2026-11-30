import type { Lang } from './locales';

export type EditionId = 'madina' | 'tajweed' | 'warsh' | 'qalon' | 'shamarli';
/** Screenshots in `public/shots/<set>/` (scripts/import-shots.mjs). */
export type SceneId = 'radio' | 'tv' | 'recite' | 'meaning' | 'tartil' | 'memorize' | 'night' | 'tracks' | 'athkar' | 'share';
/** Download targets: the stores, the Mac and Windows installers, the Linux .deb (`linux`) and Flathub. */
export type Platform = 'ios' | 'android' | 'mac' | 'windows' | 'linux' | 'flathub';
/** The home page's section tiles and feature tabs. */
export type SectionId = 'read' | 'listen' | 'memorize' | 'reflect' | 'athkar' | 'radio';
/** The catalog counts (`content/catalogs/stats.json`) the copy can name as `{key}`. */
export type CountKey =
    | 'mushafs'
    | 'riwayat'
    | 'books'
    | 'tartilReciters'
    | 'tartilRecordings'
    | 'verseReciters'
    | 'verseRecordings'
    | 'athkarChapters'
    | 'athkar'
    | 'stations'
    | 'channels';

/**
 * A number with its noun (Arabic counting): `one` for 1, `two` for 2, `few` for 3–10, `many` for 11–99, `hundred`
 * for 100, 200… (and 101, 102…). `{n}` is the number.
 */
export interface CountForms {
    one: string;
    two: string;
    few: string;
    many: string;
    hundred: string;
}

/** A policy-style page (`privacy`, `license`). URLs and emails in the text become links. */
export interface LegalPage {
    metaTitle: string;
    metaDescription: string;
    title: string;
    updated: string;
    intro: string;
    sections: { title: string; paragraphs: string[]; items: string[] }[];
}

/** Head of a catalog list page. */
interface ListPage {
    metaTitle: string;
    metaDescription: string;
    title: string;
    lede: string;
}

/**
 * Shape of one locale's content. Mirrors `content/schemas/content.schema.json`.
 * Source of truth for copy: `content/<code>.json` files; `npm run check-content` compares the site languages' files
 * with ar.json. Text wrapped in `*…*` is highlighted (see `HlComponent`); `{books}` and the other count keys become the
 * catalog's number with its noun (`I18nService.fill`).
 */
export interface Dict {
    meta: { title: string; description: string };
    brand: string;
    nav: {
        label: string;
        home: string;
        mushafs: string;
        library: string;
        recitations: string;
        athkar: string;
        radio: string;
        blog: string;
        download: string;
        /** The language picker's label. */
        language: string;
        menu: string;
        close: string;
        skip: string;
    };
    counts: Record<CountKey, CountForms>;
    hero: {
        title: string;
        subtitle: string;
        /** The blog posts' download button. */
        cta: string;
        /** The primary button: `any` before the device is known, then the device's line and the line under it. */
        download: Record<'any' | 'ios' | 'android' | 'mac' | 'windows' | 'linux', { title: string; sub: string }>;
        /** «ومتوفر ل{platforms}»: the other platforms, from `download.platforms`. */
        more: string;
        imageAlt: string;
        phoneAlt: string;
        /** Announcement above the headline, linking to the newest blog post. */
        news: { label: string; text: string };
    };
    sections: { title: string; subtitle: string; tiles: Record<SectionId, { title: string; text: string }> };
    features: {
        title: string;
        subtitle: string;
        tabs: { id: SectionId; label: string; title: string; lede: string; points: string[]; note?: string; shots: SceneId[] }[];
    };
    download: {
        title: string;
        subtitle: string;
        platforms: Record<'ios' | 'android' | 'mac' | 'windows' | 'linux', string>;
        notes: Record<'mac' | 'windows' | 'linux', string>;
        /** The specialized editions, in one line; `{apps}` becomes their linked names. */
        editions: string;
    };
    editions: { list: Record<EditionId, { name: string; line: string }> };
    library: { title: string; text: string; all: string };
    languages: { title: string; subtitle: string };
    /** The optional account: what sign-in is for (Google's OAuth brand verification reads it). The privacy link reuses `footer.privacy`. */
    account: { title: string; subtitle: string };
    /** Download labels: store badge alt text, the Mac/Windows/Linux buttons, the blog's "Version" label. */
    downloads: {
        version: string;
        /** Button titles: `linux` under Flathub's button, `ubuntu` under the .deb's. */
        columns: Record<'mac' | 'windows' | 'linux' | 'ubuntu', string>;
        links: Record<Platform, string>;
        /** Tooltip of the Windows button. */
        winNote: string;
    };
    footer: { about: string; rights: string; privacy: string; license: string; columns: { download: string; sections: string; about: string } };
    /** The catalog pages (specs/website-redesign.md §10). */
    catalogs: {
        breadcrumb: string;
        search: string;
        all: string;
        noResults: string;
        getApp: string;
        /** The fine print under «اقرأه في حامل القرآن»: where the link goes on this device. */
        getAppNote: Record<'any' | 'ios' | 'android' | 'mac' | 'windows' | 'linux' | 'flathub', string>;
        /** `other`: the series of the Mushafs that belong to none. */
        mushafs: ListPage & { other: string };
        mushaf: {
            riwaya: string;
            facts: { pages: string; lines: string; size: string; version: string };
            previews: string;
            previewAlt: string;
            page: string;
            features: string;
            unavailable: string;
            featureNames: Record<'words' | 'farsh' | 'lines' | 'info' | 'hamsh' | 'tajweed' | 'colors', { title: string; text: string }>;
            credits: string;
            /** A credit's role, before the publisher's name. */
            roles: Record<'printed' | 'published' | 'prepared', string>;
            info: { riwaya: string; publisher: string; year: string; updated: string };
            related: string;
            series: string;
            coverAlt: string;
        };
        /** `categories`: each book category's name and the Aya page tab that shows it, in the app's words. */
        library: ListPage & { searchHint: string; categories: Record<'tafseer' | 'short' | 'qeraat' | 'quranSciences' | 'translation', { title: string; tab: string }> };
        book: {
            facts: { download: string; coverage: string; full: string; language: string; arabic: string; rev: string };
            sample: string;
            about: string;
            source: string;
            tags: string;
            where: string;
            whereText: string;
            related: string;
            died: string;
            /** A Hijri year, «{n} هـ». */
            hijri: string;
            coverAlt: string;
            kb: string;
            mb: string;
        };
        recitations: ListPage & {
            tartil: string;
            verse: string;
            verseLede: string;
            verseMetaTitle: string;
            verseMetaDescription: string;
            searchHint: string;
            kind: string;
            otherRiwayat: string;
            more: string;
            wholeSurahs: string;
            verseByVerse: string;
            /** The link to the other recitations page, after each page's lede. */
            toVerse: string;
            toTartil: string;
            letter: string;
        };
        athkar: ListPage & {
            daily: string;
            all: string;
            searchHint: string;
            times: CountForms;
            next: string;
            prev: string;
            inApp: string;
            chapterDescription: string;
        };
        radio: ListPage & {
            tv: string;
            live: string;
            kinds: Record<string, string>;
            tvKinds: Record<string, string>;
            countries: Record<string, string>;
            inApp: string;
        };
    };
    /** The privacy policy page, `/<lang>/privacy/`. */
    privacy: LegalPage;
    /** The license page, `/<lang>/license/`. */
    license: LegalPage;
    /** The blog, `/<lang>/blog/` and `/<lang>/blog/<slug>/`. The posts themselves are in `content/blog.json`. */
    blog: {
        metaTitle: string;
        metaDescription: string;
        title: string;
        subtitle: string;
        readMore: string;
        /** Link from a post back to the list. */
        all: string;
        /** Shown on a post that has no text in this language, above the English text. */
        langNote: string;
    };
    /** The page GitHub Pages serves for an unknown address (`404.html`). */
    notFound: { metaTitle: string; title: string; text: string; home: string };
}

/** «148 كتاباً»: `n` with the form of its noun that Arabic counting asks for (see `CountForms`). */
export function countText(n: number, forms: CountForms): string {
    const rest = n % 100;
    const form =
        n === 1 ? forms.one : n === 2 ? forms.two : n >= 100 && rest <= 2 ? forms.hundred : rest >= 3 && rest <= 10 ? forms.few : forms.many;
    return form.replace('{n}', String(n));
}

/** Replaces `{key}`: a catalog count with its noun (`dict.counts`), else `values[key]`. Unknown keys stay. */
export function fill(text: string, dict: Dict, stats: Record<string, number>, values: Record<string, string | number> = {}): string {
    return text.replace(/\{(\w+)\}/g, (all, key: string) => {
        if (key in values) return String(values[key]);
        if (key in dict.counts && key in stats) return countText(stats[key], dict.counts[key as CountKey]);
        return all;
    });
}

/** Per-language dynamic import factories, one chunk per locale (the site languages, `SITE_LANGS`). */
const LOADERS: Partial<Record<Lang, () => Promise<{ default: unknown }>>> = {
    ar: () => import('@content/ar.json'),
    en: () => import('@content/en.json'),
    az: () => import('@content/az.json'),
    bn: () => import('@content/bn.json'),
    de: () => import('@content/de.json'),
    fa: () => import('@content/fa.json'),
    fr: () => import('@content/fr.json'),
    hi: () => import('@content/hi.json'),
    id: () => import('@content/id.json'),
    ms: () => import('@content/ms.json'),
    ps: () => import('@content/ps.json'),
    tr: () => import('@content/tr.json'),
    ur: () => import('@content/ur.json'),
    uz: () => import('@content/uz.json'),
};

export async function loadDict(lang: Lang): Promise<Dict> {
    const loader = LOADERS[lang];
    if (!loader) throw new Error(`No content for ${lang}: add it to LOADERS and SITE_LANGS once it is translated.`);
    return (await loader()).default as Dict;
}
