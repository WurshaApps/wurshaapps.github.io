/**
 * The site's copies of the apps' catalogs (`content/catalogs/*.json`, written by `scripts/fetch-catalogs.mjs` before
 * every build). Each is imported on demand, so a catalog's chunk only loads on its own pages.
 */

export interface Book {
    column: string;
    title: string;
    /** The full name, when it differs from the title. */
    name?: string;
    author: string;
    death?: string;
    category: string;
    language?: string;
    summary: string;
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

export interface VerseRecitersCatalog {
    release: string;
    reciters: { name: string; recordings: { title?: string; rewaya: string }[] }[];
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

export const loadBooks = async () => (await import('@content/catalogs/books.json')).default as BooksCatalog;
export const loadMushafs = async () => (await import('@content/catalogs/mushafs.json')).default as MushafsCatalog;
export const loadTartil = async () => (await import('@content/catalogs/tartil.json')).default as TartilCatalog;
export const loadVerseReciters = async () => (await import('@content/catalogs/reciters.json')).default as VerseRecitersCatalog;
export const loadAthkar = async () => (await import('@content/catalogs/athkar.json')).default as AthkarCatalog;
export const loadRadio = async () => (await import('@content/catalogs/radio.json')).default as RadioCatalog;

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
