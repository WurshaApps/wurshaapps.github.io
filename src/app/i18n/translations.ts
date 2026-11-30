import type { Lang } from './locales';

export type EditionId = 'madina' | 'tajweed' | 'warsh' | 'qalon' | 'shamarli';
export type SceneId = 'radio' | 'tv' | 'recite' | 'meaning' | 'tartil' | 'memorize' | 'night' | 'tracks' | 'athkar' | 'share';
/** Download targets: the stores, the Mac and Windows installers, the Linux .deb (`linux`) and Flathub. */
export type Platform = 'ios' | 'android' | 'mac' | 'windows' | 'linux' | 'flathub';

/**
 * Shape of one locale's content. Mirrors `content/schemas/content.schema.json`.
 * Source of truth for copy: `content/<code>.json` files; `npm run check-content` compares every
 * locale's keys with en.json. Text wrapped in `*…*` is highlighted (see `HlComponent`).
 */
/** A policy-style page (`privacy`, `license`). URLs and emails in the text become links. */
export interface LegalPage {
    metaTitle: string;
    metaDescription: string;
    title: string;
    updated: string;
    intro: string;
    sections: { title: string; paragraphs: string[]; items: string[] }[];
}

export interface Dict {
    meta: { title: string; description: string };
    brand: string;
    nav: { editions: string; features: string; library: string; blog: string; language: string };
    hero: {
        title: string;
        subtitle: string;
        cta: string;
        ctaSecondary: string;
        platforms: string;
        imageAlt: string;
        /** Announcement above the headline, linking to the newest blog post. */
        news: { label: string; text: string };
    };
    editions: {
        title: string;
        subtitle: string;
        /** Badge on the main app's card (madina). */
        mainLabel: string;
        /** Heading and lede over the other editions' cards. */
        specialTitle: string;
        specialSubtitle: string;
        /** Heading of the Mushaf list on each specialized edition's card (names from content/layouts.json). */
        layoutsTitle: string;
        list: Record<EditionId, { name: string; line: string }>;
    };
    story: {
        title: string;
        subtitle: string;
        /** Shown under the heading when the screenshots are in another language than the page; empty in en/ar. */
        screensNote: string;
        scenes: { id: SceneId; title: string; subtitle: string; items: string[]; note?: string }[];
    };
    library: {
        title: string;
        subtitle: string;
        more: string;
        groups: { title: string; items: string[] }[];
    };
    languages: { title: string; subtitle: string };
    /** The optional account: what sign-in is for (Google's OAuth brand verification reads it). The privacy link reuses `footer.privacy`. */
    account: { title: string; subtitle: string; delete: string };
    /** Download labels: store badge alt text, the Mac/Windows buttons, the blog's "Version" label. */
    downloads: {
        version: string;
        /** Button titles: `linux` under Flathub's button, `ubuntu` under the .deb's. */
        columns: Record<'mac' | 'windows' | 'linux' | 'ubuntu', string>;
        links: Record<Platform, string>;
        /** Tooltip of the Windows button. */
        winNote: string;
        /** Under each specialized edition's badges: Mac, Windows and Linux users get the main app. `{app}` is its linked name. */
        desktopNote: string;
    };
    footer: {
        about: string;
        rights: string;
        /** Footer link to the privacy policy page. */
        privacy: string;
        /** Footer link to the license page. */
        license: string;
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

/**
 * Per-language dynamic import factories. Each call site is statically analyzable
 * by the bundler, so esbuild emits one chunk per locale and only the requested
 * one is fetched at runtime.
 */
const LOADERS: Record<Lang, () => Promise<{ default: unknown }>> = {
    ar: () => import('@content/ar.json'),
    az: () => import('@content/az.json'),
    bn: () => import('@content/bn.json'),
    de: () => import('@content/de.json'),
    en: () => import('@content/en.json'),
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
    const mod = await LOADERS[lang]();
    return mod.default as Dict;
}
