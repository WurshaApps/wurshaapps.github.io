/** Numbers and names on the catalog pages: Western digits (0–9) in every language. */
import type { Dict } from '../i18n/translations';

/** «168 ك.ب» or «73 م.ب»: a download size in the units the apps show. */
export function fileSize(bytes: number, t: Dict['catalogs']['book']): string {
    if (bytes < 1_000_000) return t.kb.replace('{n}', String(Math.max(1, Math.round(bytes / 1000))));
    const mb = bytes / 1_000_000;
    return t.mb.replace('{n}', mb < 10 ? mb.toFixed(1) : String(Math.round(mb)));
}

/** «الإنجليزية», «English»: a language code's name in the page's language. */
export function languageName(code: string, lang: string): string {
    try {
        return new Intl.DisplayNames([lang], { type: 'language' }).of(code) ?? code;
    } catch {
        return code;
    }
}

/** «774 هـ، 911 هـ» (the catalog's death years) in the page's words: «774 AH, 911 AH». */
export function hijri(years: string, t: Dict['catalogs']['book'], comma: string): string {
    return years
        .split('،')
        .map((y) => t.hijri.replace('{n}', y.replace('هـ', '').trim()))
        .join(comma);
}

/** The page number of a Mushaf preview image (`madina-p293.webp` → 293). */
export function previewPage(url: string): number | undefined {
    const m = /-p(\d+)\.\w+$/.exec(url);
    return m ? Number(m[1]) : undefined;
}

/** `{n}` and `{name}` style placeholders. */
export function format(text: string, values: Record<string, string | number>): string {
    return text.replace(/\{(\w+)\}/g, (all, key: string) => (key in values ? String(values[key]) : all));
}
