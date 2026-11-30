import type { Lang } from '../i18n/locales';

/**
 * The site's copies of the apps' catalogs (`content/catalogs/*.json`, written by `scripts/fetch-catalogs.mjs` before
 * every build). Each is imported on demand, so a catalog's chunk only loads on its own pages.
 *
 * The files keep every translation the catalog has (`Text`); `localize.ts` turns one into the page's language with the
 * app's own fallbacks. The types below without `Raw` are what the pages show: plain strings in one language.
 */

/** A name with the catalog's translations; `ar` is always there. */
export type Text = { ar: string } & Partial<Record<Lang, string>>;

export interface Book {
    column: string;
    title: string;
    /** The full name, when it differs from the title. */
    name?: string;
    author: string;
    death?: string;
    category: string;
    /** A language code; none for Arabic. */
    language?: string;
    summary: string;
    /** The source's name (in the raw file, its key). */
    source?: string;
    tags?: string[];
    coverage?: number;
    sample?: { ref: string; text: string };
    /** The big cover, used in the lists and on the item's page. */
    coverFull: string;
    size?: number;
    rev?: number;
    updatedAt?: string;
}
export interface BookCategory {
    key: string;
    title: string;
    /** The Aya page's tab that shows the category's books. */
    tab: string;
}
export interface BooksCatalog {
    release: string;
    categories: BookCategory[];
    books: Book[];
}

export type MushafFeature = 'words' | 'farsh' | 'lines' | 'info' | 'hamsh' | 'legend';
export interface Mushaf {
    key: string;
    name: string;
    shortName: string;
    description: string;
    riwaya: string;
    riwayaKey: string;
    series: string;
    publisher?: string;
    credits?: { role: string; name: string }[];
    year?: string;
    pages: number;
    lines: number;
    features?: MushafFeature[];
    legend?: 'tajweed' | 'colors';
    /** The big cover, used in the lists and on the item's page. */
    coverFull: string;
    previews?: string[];
    size?: number;
    version?: number;
    updatedAt?: string;
}
export interface MushafsCatalog {
    updatedAt: string;
    series: { key: string; title: string }[];
    mushafs: Mushaf[];
}

export interface TartilCatalog {
    release: string;
    rewayas: Record<string, string>;
    reciters: { id: number; name: string; moshafs: { name: string; rewaya: number; surahs: number }[] }[];
}

/** /recitations/: every reciter of either catalog once, with their whole-surah (Tartil) and verse-by-verse recordings. */
export interface Reciter {
    key: string;
    name: string;
    /** Each riwaya the reciter recorded, with the styles of those recordings (مرتل، المصحف المجود…; may be empty). */
    riwayat: { name: string; styles: string[] }[];
}
export interface RecitationsCatalog {
    reciters: Reciter[];
}

export interface AthkarChapter {
    id: number;
    title: string;
    items: { text: string; note?: string; count: number }[];
}
export interface AthkarCatalog {
    release: string;
    categories: AthkarChapter[];
}

export interface RadioCatalog {
    release: string;
    stations: { id: string; name: string; kind: string; country?: string }[];
    channels: { id: string; name: string; owner: string; kind: string; country?: string }[];
}

// The files as written by fetch-catalogs.mjs.
type Localized<T, K extends keyof T> = Omit<T, K> & { [P in K]: undefined extends T[P] ? Text | undefined : Text };
export interface RawBooksCatalog {
    release: string;
    /** Category keys in the Aya page's tab order; their names are `catalogs.library.categories` in the dictionary. */
    categories: string[];
    sources: Record<string, Text>;
    tags: Record<string, Text>;
    /** `source` and `tags` are keys of `sources` and `tags`; `language` a language code. */
    books: Book[];
}
export interface RawMushafsCatalog {
    updatedAt: string;
    /** `other` has no title: `catalogs.mushafs.other`. */
    series: { key: string; title?: Text }[];
    /** `credits[].role`: printed, published or prepared (`catalogs.mushaf.roles`). */
    mushafs: (Omit<Localized<Mushaf, 'name' | 'shortName' | 'description' | 'riwaya' | 'publisher' | 'year'>, 'credits'> & {
        credits?: { role: string; name: Text }[];
    })[];
}
export interface RawTartilCatalog {
    release: string;
    rewayas: Record<string, Text>;
    reciters: { id: number; name: Text; moshafs: { name: Text; rewaya: number; surahs: number }[] }[];
}
export interface RawVerseRecitersCatalog {
    release: string;
    /**
     * `tartil`: the same reciter's id in the Tartil catalog, when they have recordings there too (fetch-catalogs.mjs).
     * `whole`: a recording of whole surahs with no title of its own.
     */
    reciters: { name: Text; tartil?: number; recordings: { title?: Text; whole?: true; rewaya: Text }[] }[];
}
export interface RawAthkarCatalog {
    release: string;
    categories: (Omit<AthkarChapter, 'title'> & { title: Text })[];
}
export interface RawRadioCatalog {
    release: string;
    stations: (Omit<RadioCatalog['stations'][number], 'name'> & { name: Text })[];
    channels: (Omit<RadioCatalog['channels'][number], 'name' | 'owner'> & { name: Text; owner: Text })[];
}

export const loadBooks = async () => (await import('@content/catalogs/books.json')).default as unknown as RawBooksCatalog;
export const loadMushafs = async () => (await import('@content/catalogs/mushafs.json')).default as unknown as RawMushafsCatalog;
export const loadTartil = async () => (await import('@content/catalogs/tartil.json')).default as unknown as RawTartilCatalog;
export const loadVerseReciters = async () => (await import('@content/catalogs/reciters.json')).default as unknown as RawVerseRecitersCatalog;
export const loadAthkar = async () => (await import('@content/catalogs/athkar.json')).default as unknown as RawAthkarCatalog;
export const loadRadio = async () => (await import('@content/catalogs/radio.json')).default as unknown as RawRadioCatalog;

/** Arabic letters folded for search: hamza forms, alif maqsura, ta marbuta, diacritics and tatweel. */
export function fold(text: string): string {
    return text
        .replace(/[ً-ٰٟـ]/g, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/ؤ/g, 'و')
        .replace(/ئ/g, 'ي')
        .toLowerCase()
        .trim();
}

/** The first letter a list is grouped by (hamza forms of alif as alif). */
export function initial(name: string): string {
    const c = name.trim()[0] ?? '';
    return /[أإآٱ]/.test(c) ? 'ا' : c;
}
