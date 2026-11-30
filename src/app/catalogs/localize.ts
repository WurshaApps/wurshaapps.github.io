import type { Lang } from '../i18n/locales';
import type { Dict } from '../i18n/translations';
import type * as data from './data';
import { fold } from './data';

/**
 * The catalogs in one language, as the app shows them (app repo `localized()` in src/app/code/mushaf-layout.util.ts,
 * specs/tartil.md §2.2): a translated name falls back to English, then Arabic. Athkar chapter names have no English
 * step (`names[lang] ?? category`). Everything the app shows only in Arabic (book titles, authors, summaries, athkar
 * texts) stays Arabic; pages mark it `lang="ar"`.
 */
export const text = (t: data.Text, lang: Lang) => t[lang] ?? t.en ?? t.ar;
const opt = (t: data.Text | undefined, lang: Lang) => (t ? text(t, lang) : undefined);
/** Names sorted in the page's language. */
const byName = <T extends { name: string }>(list: T[], lang: Lang) => list.sort((a, b) => a.name.localeCompare(b.name, lang));

export function mushafs(raw: data.RawMushafsCatalog, lang: Lang, dict: Dict): data.MushafsCatalog {
    const t = dict.catalogs;
    return {
        updatedAt: raw.updatedAt,
        series: raw.series.map((s) => ({ key: s.key, title: s.title ? text(s.title, lang) : t.mushafs.other })),
        mushafs: raw.mushafs.map((m) => ({
            ...m,
            name: text(m.name, lang),
            shortName: text(m.shortName, lang),
            description: text(m.description, lang),
            riwaya: text(m.riwaya, lang),
            publisher: opt(m.publisher, lang),
            year: opt(m.year, lang),
            credits: m.credits?.map((c) => ({ role: t.mushaf.roles[c.role as keyof Dict['catalogs']['mushaf']['roles']] ?? '', name: text(c.name, lang) })),
        })),
    };
}

export function books(raw: data.RawBooksCatalog, lang: Lang, dict: Dict): data.BooksCatalog {
    const names = dict.catalogs.library.categories;
    return {
        release: raw.release,
        categories: raw.categories.map((key) => ({ key, ...names[key as keyof typeof names] })),
        books: raw.books.map((b) => ({
            ...b,
            source: b.source ? opt(raw.sources[b.source], lang) : undefined,
            tags: b.tags?.map((k) => opt(raw.tags[k], lang)).filter((n) => n !== undefined),
        })),
    };
}

export function tartil(raw: data.RawTartilCatalog, lang: Lang): data.TartilCatalog {
    return {
        release: raw.release,
        rewayas: Object.fromEntries(Object.entries(raw.rewayas).map(([id, n]) => [id, text(n, lang).replace(/\s+/g, ' ').trim()])),
        reciters: byName(
            raw.reciters.map((r) => ({ id: r.id, name: text(r.name, lang), moshafs: r.moshafs.map((m) => ({ ...m, name: text(m.name, lang) })) })),
            lang,
        ),
    };
}

const clean = (s: string) => s.replace(/\s+/g, ' ').replace(/\s*-\s*-\s*/g, ' - ').replace(/^[\s-]+|[\s-]+$/g, '').trim();

/**
 * Both reciter catalogs as one list: a verse-by-verse reciter matched to a Tartil reciter (`tartil`) joins their entry
 * under the Tartil name, the others get their own. Each reciter's recordings are grouped by riwaya, each with its
 * styles (مرتل، المصحف المجود…), without saying which catalog a recording is in:
 * - a Tartil recording's style is its name without the riwaya in front;
 * - a verse recording's style is its title, without a trailing «- سور كاملة»; one with no title adds only its riwaya.
 * A verse recording's riwaya takes the Tartil catalog's name for the same riwaya, so it is listed (and chipped) once.
 */
export function recitations(rawTartil: data.RawTartilCatalog, rawVerse: data.RawVerseRecitersCatalog, lang: Lang): data.RecitationsCatalog {
    const t = tartil(rawTartil, lang);
    const riwayaByArabic = new Map(Object.entries(rawTartil.rewayas).map(([id, n]) => [fold(n.ar), t.rewayas[id]]));
    const byTartil = new Map<number, Map<string, string[]>>();
    const entries: { key: string; name: string; riwayat: Map<string, string[]> }[] = [];
    const add = (riwayat: Map<string, string[]>, riwaya: string, style?: string) => {
        if (!riwaya) return;
        const styles = riwayat.get(riwaya) ?? [];
        if (style && !styles.some((s) => fold(s) === fold(style))) styles.push(style);
        riwayat.set(riwaya, styles);
    };
    for (const r of t.reciters) {
        const riwayat = new Map<string, string[]>();
        for (const m of r.moshafs) {
            const riwaya = t.rewayas[m.rewaya] ?? '';
            const name = m.name.replace(/\s+/g, ' ').replace(/^برواية /, '');
            add(riwayat, riwaya, clean(name.startsWith(riwaya) ? name.slice(riwaya.length) : name));
        }
        byTartil.set(r.id, riwayat);
        entries.push({ key: `t${r.id}`, name: r.name, riwayat });
    }
    rawVerse.reciters.forEach((r, i) => {
        let riwayat = r.tartil === undefined ? undefined : byTartil.get(r.tartil);
        if (!riwayat) entries.push({ key: `v${i}`, name: text(r.name, lang), riwayat: (riwayat = new Map()) });
        for (const x of r.recordings) {
            const riwaya = riwayaByArabic.get(fold(x.rewaya.ar)) ?? clean(text(x.rewaya, lang));
            let style = x.title ? text(x.title, lang) : undefined;
            if (style && x.title?.ar.endsWith('سور كاملة')) style = style.includes(' - ') ? style.slice(0, style.lastIndexOf(' - ')) : undefined;
            add(riwayat, riwaya, style ? clean(style) : undefined);
        }
    });
    const list = entries.map((e) => ({ key: e.key, name: e.name, riwayat: [...e.riwayat].map(([name, styles]) => ({ name, styles })) }));
    return { reciters: byName(list, lang) };
}

export function athkar(raw: data.RawAthkarCatalog, lang: Lang): data.AthkarCatalog {
    return { release: raw.release, categories: raw.categories.map((c) => ({ ...c, title: c.title[lang] ?? c.title.ar })) };
}

export function radio(raw: data.RawRadioCatalog, lang: Lang): data.RadioCatalog {
    return {
        release: raw.release,
        stations: raw.stations.map((s) => ({ ...s, name: text(s.name, lang) })),
        channels: raw.channels.map((c) => ({ ...c, name: text(c.name, lang), owner: text(c.owner, lang) })),
    };
}
