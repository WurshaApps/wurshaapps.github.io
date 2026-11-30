import stats from '@content/catalogs/stats.json';
import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { LOCALES, RTL_LANGS, SITE_LOCALES, type Direction, type Lang } from './locales';
import { homeLd, type JsonLd } from './structured-data';
import { countText, fill, loadDict, type CountKey, type Dict } from './translations';

const FALLBACK: Lang = 'ar';
export const SITE_URL = 'https://wursha.com';
/** Where the language picker saves the visitor's choice; index.html's script reads it on `/`. */
export const LANG_KEY = 'wursha-lang';
/** Languages written in the Arabic script: «،» as their comma. */
const ARABIC_SCRIPT: ReadonlySet<Lang> = new Set(['ar', 'fa', 'ur', 'ps']);
/**
 * Fonts a language needs besides Markazi Text (Arabic and Latin): Nastaliq for Urdu, Devanagari for Hindi, Bengali for
 * Bengali (styles.scss `:lang()` rules). Loaded only on that language's pages.
 */
const SCRIPT_FONTS: Partial<Record<Lang, string>> = {
    ur: 'Noto+Nastaliq+Urdu:wght@400;600;700',
    hi: 'Noto+Sans+Devanagari:wght@400;500;600;700',
    bn: 'Noto+Sans+Bengali:wght@400;500;600;700',
};

/** The catalog counts (`content/catalogs/stats.json`, written by `scripts/fetch-catalogs.mjs`). */
export const STATS = stats as Record<CountKey, number>;

/**
 * The site's pages; each exists once per site language at `/<lang>/<page>/`: `home`, `privacy`, `license`, `blog`,
 * `blog/<slug>`, and the catalog pages (`mushafs`, `mushafs/<key>`, `library`, `library/<column>`, `recitations`,
 * `recitations/verse`, `athkar`, `athkar/<id>`, `radio`). `notFound` is the one page with no address of its own:
 * `404.html`, shown for any unknown address.
 */
export type Page = string;
const pagePath = (page: Page) => (page === 'home' ? '' : `${page}/`);

/** `<title>` and meta description of a page. */
export interface HeadText {
    title: string;
    description: string;
    /** schema.org data for the page (`structured-data.ts`); the home page builds its own. */
    ld?: JsonLd;
    /** Open Graph image, an absolute URL (a book or Mushaf cover); the site's `og.jpg` otherwise. */
    image?: string;
}

/** Each language is its own prerendered page at `/<lang>/`; the route decides the language. */
@Injectable({ providedIn: 'root' })
export class I18nService {
    private readonly document = inject(DOCUMENT);
    private readonly title = inject(Title);
    private readonly meta = inject(Meta);
    private readonly cache = new Map<Lang, Dict>();
    private readonly _lang = signal<Lang>(FALLBACK);
    private readonly _dict = signal<Dict | null>(null);
    private readonly _page = signal<Page>('home');

    readonly lang = this._lang.asReadonly();
    readonly page = this._page.asReadonly();
    readonly dir = computed<Direction>(() => (RTL_LANGS.has(this._lang()) ? 'rtl' : 'ltr'));
    /** Every language the apps' interface speaks (the home page's languages card), not only the site's. */
    readonly appLocales = LOCALES;
    readonly t = computed<Dict>(() => {
        const dict = this._dict();
        if (!dict) throw new Error('I18n dictionary accessed before the route resolved it.');
        return dict;
    });

    /** «148 كتاباً»: `n` (a catalog count by default) with its noun in the right form (`counts` in the dictionary). */
    count(key: CountKey, n: number = STATS[key]): string {
        return countText(n, this.t().counts[key]);
    }

    /** «آيفون وماك وويندوز», «iPhone, Mac and Windows»: a list joined the language's way. */
    list(items: string[]): string {
        return new Intl.ListFormat(this._lang(), { type: 'conjunction' }).format(items);
    }

    /** The list's joining words alone, for a list whose items are links: `parts[i]` comes before item `i`. */
    listJoiners(count: number): string[] {
        const marks = Array.from({ length: count }, (_, i) => `\uE000${i}\uE000`);
        const text = new Intl.ListFormat(this._lang(), { type: 'conjunction' }).format(marks);
        return text.split(/\uE000\d+\uE000/).slice(0, count);
    }

    /** «، » in Arabic-script languages, «, » in the others. */
    comma(): string {
        return ARABIC_SCRIPT.has(this._lang()) ? '، ' : ', ';
    }

    /** The address of the current page in another language. */
    pathIn(lang: Lang): string {
        return `/${lang}/${pagePath(this._page() === 'notFound' ? 'home' : this._page())}`;
    }

    /** Replaces `{books}`, `{mushafs}`… with the catalog counts and `{name}` with `values.name`. */
    fill(text: string, values: Record<string, string | number> = {}): string {
        return fill(text, this.t(), STATS, values);
    }

    /**
     * Loads `lang`, then swaps text, direction and the document head together. Called by the route resolvers;
     * `head` gives the title and description of a page whose text is not in the dictionary (a blog post, a book).
     */
    async use(lang: Lang, page: Page = 'home', head?: (dict: Dict) => HeadText): Promise<Dict> {
        const dict = await this.dict(lang);
        this._dict.set(dict);
        this._lang.set(lang);
        this._page.set(page);
        this.applyHead(lang, page, head?.(dict) ?? this.headText(dict, lang, page));
        return dict;
    }

    /** The dictionary of `lang`, loaded once; for a resolver that needs words before `use`. */
    async dict(lang: Lang): Promise<Dict> {
        let dict = this.cache.get(lang);
        if (!dict) {
            dict = await loadDict(lang);
            this.cache.set(lang, dict);
        }
        return dict;
    }

    private headText(dict: Dict, lang: Lang, page: Page): HeadText {
        if (page === 'privacy' || page === 'license') return { title: dict[page].metaTitle, description: dict[page].metaDescription };
        if (page === 'blog') return { title: dict.blog.metaTitle, description: dict.blog.metaDescription };
        if (page === 'notFound') return { title: dict.notFound.metaTitle, description: dict.notFound.text };
        return { title: dict.meta.title, description: fill(dict.meta.description, dict, STATS), ld: homeLd(dict, lang) };
    }

    private applyHead(lang: Lang, page: Page, { title, description, ld, image }: HeadText) {
        const html = this.document.documentElement;
        html.lang = lang;
        html.dir = RTL_LANGS.has(lang) ? 'rtl' : 'ltr';
        const path = pagePath(page);
        this.title.setTitle(title);
        this.meta.updateTag({ name: 'description', content: description });
        this.meta.updateTag({ property: 'og:title', content: title });
        this.meta.updateTag({ property: 'og:description', content: description });
        this.meta.updateTag({ property: 'og:locale', content: lang });
        this.meta.updateTag({ property: 'og:image', content: image ?? `${SITE_URL}/og.jpg` });
        if (image) {
            this.meta.removeTag('property="og:image:width"');
            this.meta.removeTag('property="og:image:height"');
        } else {
            this.meta.updateTag({ property: 'og:image:width', content: '1200' });
            this.meta.updateTag({ property: 'og:image:height', content: '630' });
        }

        const head = this.document.head;
        head.querySelector('link[data-script-font]')?.remove();
        const font = SCRIPT_FONTS[lang];
        if (font) {
            const el = this.document.createElement('link');
            el.rel = 'stylesheet';
            el.href = `https://fonts.googleapis.com/css2?family=${font}&display=swap`;
            el.setAttribute('data-script-font', '');
            head.appendChild(el);
        }
        head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang], script[type="application/ld+json"]').forEach((el) => el.remove());
        // The 404 page has no address of its own: no canonical, language links or og:url, and kept out of search.
        if (page === 'notFound') {
            this.meta.removeTag('property="og:url"');
            this.meta.updateTag({ name: 'robots', content: 'noindex' });
            return;
        }
        this.meta.removeTag('name="robots"');
        this.meta.updateTag({ property: 'og:url', content: `${SITE_URL}/${lang}/${path}` });
        const link = (attrs: Record<string, string>) => {
            const el = this.document.createElement('link');
            for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
            head.appendChild(el);
        };
        link({ rel: 'canonical', href: `${SITE_URL}/${lang}/${path}` });
        // Language links between the languages the site is built in (SITE_LANGS), once there are two.
        // Arabic is the default language: `/`, `/privacy` and `/license` canonicalise to their Arabic page, so an
        // x-default pointing at them would point at a non-canonical address, which search engines ignore.
        if (SITE_LOCALES.length > 1) {
            for (const l of SITE_LOCALES) link({ rel: 'alternate', hreflang: l.code, href: `${SITE_URL}/${l.code}/${path}` });
            link({ rel: 'alternate', hreflang: 'x-default', href: `${SITE_URL}/ar/${path}` });
        }

        if (ld) {
            const script = this.document.createElement('script');
            script.type = 'application/ld+json';
            // `<` escaped so catalog or post text can never close the script element.
            script.textContent = JSON.stringify(ld).replace(/</g, '\\u003c');
            head.appendChild(script);
        }
    }
}
