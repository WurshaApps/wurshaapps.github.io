#!/usr/bin/env node
// Fetches the catalogs the apps read (data.wursha.com) and writes the site's copies to content/catalogs/: the
// Mushafs of the main app, the books, the Tartil and verse-by-verse reciters, the athkar, and the radio stations
// and TV channels. The catalog pages (/<lang>/mushafs/, /<lang>/library/, …) are prerendered from these files, one
// page per list and per item (specs/website-redesign.md §10).
//
// A name the catalog translates is kept as `{ ar, en, … }` (site languages only), and the site picks it with the
// app's own fallback (src/app/catalogs/localize.ts). Text the app shows only in Arabic (book titles, authors and
// summaries, athkar texts) stays a plain Arabic string. Labels the app takes from its interface strings (book
// categories, credit roles) are keys here and words in content/<lang>.json.
//
// Runs before every build (package.json "prebuild"). A catalog that can't be fetched or doesn't look right keeps
// its last committed copy, so a build never fails or loses pages because the data host is down. `--offline`
// skips the network and only rewrites stats.json from the committed copies.
import { existsSync, readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'content', 'catalogs');
const DATA = 'https://data.wursha.com';
const offline = process.argv.includes('--offline');
const SURAS = JSON.parse(readFileSync(join(ROOT, 'scripts', 'data', 'suras.json'), 'utf8'));

async function get(file) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 30_000);
    try {
        const res = await fetch(`${DATA}/${file}`, { signal: ctrl.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
    } finally {
        clearTimeout(timer);
    }
}

// content/<lang>.json languages (src/app/i18n/locales.ts LOCALES).
const SITE = ['ar', 'en', 'az', 'bn', 'de', 'fa', 'fr', 'hi', 'id', 'ms', 'ps', 'tr', 'ur', 'uz'];
/** A catalog name with its translations, `{ ar, en, … }`; `ar` is always there (the English one when it isn't). */
function tr(v) {
    if (v == null || v === '') return undefined;
    if (typeof v === 'string') return { ar: v.trim() };
    const o = Object.fromEntries(SITE.filter((l) => typeof v[l] === 'string' && v[l].trim()).map((l) => [l, v[l].trim()]));
    o.ar ??= o.en ?? Object.values(o)[0];
    return o.ar ? o : undefined;
}
/** Aya index (1-based, over the whole Quran) → «البقرة 2». */
function verseRef(index) {
    let n = index;
    for (const [name, count] of SURAS) {
        if (n <= count) return `${name} ${n}`;
        n -= count;
    }
    return '';
}
const strip = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)));

// Book categories in the Aya page's tab order (app repo SPEC.md §12.17a); their names are in content/<lang>.json
// (catalogs.library.categories).
const BOOK_CATEGORIES = ['tafseer', 'short', 'qeraat', 'quranSciences', 'translation'];

function books(src) {
    if (src.format !== 1 || !Array.isArray(src.books) || src.books.length < 50) throw new Error('unexpected books.json');
    const cats = new Set(BOOK_CATEGORIES);
    const list = src.books
        // `quranu` is the verse text itself (db "quran"), not a book of the store.
        .filter((b) => b.db !== 'quran' && cats.has(b.category) && b.art?.small)
        .map((b) => {
            const pack = Object.values(b.pack ?? {})[0];
            return strip({
                column: b.column,
                title: b.title,
                name: b.name && b.name !== b.title ? b.name : undefined,
                author: b.author,
                death: b.death && b.death !== '—' ? b.death : undefined,
                category: b.category,
                language: typeof b.language === 'string' ? b.language : undefined,
                summary: b.summary,
                // Keys of `sources` and `tags` below.
                source: src.sources?.[b.source]?.name ? b.source : undefined,
                tags: (b.tags ?? []).filter((t) => src.tags?.[t]?.name),
                coverage: b.coverage,
                sample: b.sample?.text ? { ref: verseRef(b.sample.aya), text: b.sample.text } : undefined,
                // The big cover everywhere, lists included (the small one is the app's thumbnail).
                coverFull: b.art.full ?? b.art.small,
                size: pack?.zipSize ?? pack?.size,
                rev: pack?.rev,
                updatedAt: b.updatedAt,
            });
        });
    const names = (keys, of) => Object.fromEntries([...new Set(keys)].map((k) => [k, tr(of[k].name)]));
    return {
        release: src.release,
        categories: BOOK_CATEGORIES,
        sources: names(list.flatMap((b) => b.source ?? []), src.sources ?? {}),
        tags: names(list.flatMap((b) => b.tags ?? []), src.tags ?? {}),
        books: list,
    };
}

// The series in the order the Mushafs page lists them.
const SERIES = ['madina', 'kfgqpc', 'shamarly', 'tajweed', 'libya', 'khairzad', 'nahas', 'other'];
const FEATURES = ['words', 'farsh', 'lines', 'info', 'hamsh', 'legend'];

function mushafs(src) {
    const main = src.editions?.Madina;
    if (!main?.allow?.length || !src.layouts) throw new Error('unexpected catalog.json');
    const keys = [main.defaultLayout, ...main.allow.filter((k) => k !== main.defaultLayout)].filter((k) => src.layouts[k]);
    const list = keys.map((key) => {
        const l = src.layouts[key];
        return strip({
            key,
            name: tr(l.name),
            shortName: tr(l.shortName),
            description: tr(l.description),
            riwaya: tr(l.riwaya?.name),
            riwayaKey: l.riwaya?.key,
            series: l.series,
            publisher: tr(l.publisher),
            // `role` is printed, published or prepared (catalogs.mushaf.roles).
            credits: (l.credits ?? [])
                .map((c) => ({ role: c.role, name: tr(src.publishers?.[c.publisher]?.name) }))
                .filter((c) => c.name),
            year: tr(l.year),
            pages: l.pages,
            lines: l.lines,
            features: FEATURES.filter((f) => l.capabilities?.[f]),
            legend: l.legendKind === 'tajweed' ? 'tajweed' : l.legendKind ? 'colors' : undefined,
            coverFull: l.cover,
            previews: l.previews ?? [],
            size: l.pack?.sizeBytes,
            version: l.pack?.version,
            updatedAt: l.updatedAt,
        });
    });
    const used = new Set(list.map((m) => m.series));
    const series = SERIES.filter((s) => used.has(s) && src.series?.[s]).map((s) => ({ key: s, title: tr(src.series[s].name) }));
    for (const m of list) if (!series.some((s) => s.key === m.series)) m.series = 'other';
    // Without a title, «other» takes catalogs.mushafs.other.
    if (list.some((m) => m.series === 'other') && !series.some((s) => s.key === 'other')) series.push({ key: 'other' });
    return { updatedAt: src.updatedAt, series, mushafs: list };
}

// Tartil names come from tartil-<lang>.json, one file per language the catalog lists (app repo specs/tartil.md §2.2).
async function tartil(core) {
    if (!Array.isArray(core.reciters) || !Array.isArray(core.languages)) throw new Error('unexpected tartil.json');
    const langs = core.languages.filter((l) => SITE.includes(l));
    const files = await Promise.all(langs.map((l) => get(`tartil-${l}.json`)));
    const byLang = new Map(langs.map((l, i) => [l, files[i]]));
    const ar = byLang.get('ar');
    if (!Array.isArray(ar?.reciters)) throw new Error('unexpected tartil-ar.json');
    /** `{ ar, en, … }` of one name, read from each language's file with `pick`. */
    const names = (pick) => tr(Object.fromEntries(langs.map((l) => [l, pick(byLang.get(l))]).filter(([, v]) => v)));
    const reciterIn = (file, id) => file.reciters?.find((r) => r.id === id);
    const reciters = core.reciters
        .map((r) => {
            // A reciter the Arabic file doesn't name isn't shown, as before.
            if (!reciterIn(ar, r.id)?.name) return null;
            const moshafs = r.moshaf
                .map((m) => ({
                    name: names((f) => reciterIn(f, r.id)?.moshaf?.find((x) => x.id === m.id)?.name),
                    rewaya: m.rewaya_id,
                    surahs: m.surah_total,
                }))
                .filter((m) => m.name?.ar);
            return moshafs.length ? { id: r.id, name: names((f) => reciterIn(f, r.id)?.name), moshafs } : null;
        })
        .filter(Boolean);
    const ids = new Set((ar.rewayas ?? []).map((r) => r.id));
    const rewayas = Object.fromEntries([...ids].map((id) => [id, names((f) => f.rewayas?.find((x) => x.id === id)?.name)]));
    return { release: core.release, rewayas, reciters };
}

function verseReciters(src) {
    if (!Array.isArray(src.reciters)) throw new Error('unexpected verse-reciters.json');
    const groups = new Map();
    for (const r of src.reciters) {
        if (r.withdrawn || r.disabled) continue;
        const name = tr(r.name);
        if (!groups.has(name.ar)) groups.set(name.ar, { name, recordings: [] });
        groups.get(name.ar).recordings.push(
            strip({
                title: tr(r.title),
                // A recording of whole surahs with no title of its own: «سور كاملة» (catalogs.recitations.wholeSurahs).
                whole: !r.title && r.surahs ? true : undefined,
                rewaya: tr(src.rewayas?.[r.rewaya]) ?? { ar: r.rewaya.replace(/\./g, ' ') },
            }),
        );
    }
    return { release: src.release, reciters: [...groups.values()] };
}

function athkar(src) {
    if (!Array.isArray(src.categories) || src.categories.length < 50) throw new Error('unexpected athkar.json');
    return {
        release: src.release,
        categories: src.categories.map((c) => ({
            id: c.id,
            // The app shows `names[lang]`, else the Arabic: no English step (localize.ts).
            title: tr({ ...c.names, ar: c.category }),
            items: c.items.map((i) => strip({ text: i.text.trim(), note: i.footnote?.trim(), count: i.count })),
        })),
    };
}

function radio(stations, tv) {
    if (!Array.isArray(stations.stations) || !Array.isArray(tv.channels)) throw new Error('unexpected radio.json / tv.json');
    return {
        release: stations.release,
        stations: stations.stations.filter((s) => !s.withdrawn).map((s) => strip({ id: s.id, name: tr(s.names), kind: s.kind, country: s.country })),
        channels: tv.channels.filter((c) => !c.withdrawn).map((c) => strip({ id: c.id, name: tr(c.names), owner: tr(c.owner), kind: c.kind, country: c.country })),
    };
}

const JOBS = [
    { out: 'mushafs', files: ['catalog.json'], make: mushafs },
    { out: 'books', files: ['books.json'], make: books },
    { out: 'tartil', files: ['tartil.json'], make: tartil },
    { out: 'reciters', files: ['verse-reciters.json'], make: verseReciters },
    { out: 'athkar', files: ['athkar.json'], make: athkar },
    { out: 'radio', files: ['radio.json', 'tv.json'], make: radio },
];

const data = {};
let kept = 0;
for (const job of JOBS) {
    const target = join(OUT, `${job.out}.json`);
    if (!offline) {
        try {
            const result = await job.make(...(await Promise.all(job.files.map(get))));
            await writeFile(target, JSON.stringify(result) + '\n');
        } catch (err) {
            if (!existsSync(target)) throw new Error(`${job.out}: ${err.message}, and there is no committed copy`);
            console.warn(`catalogs: ${job.files.join(' + ')}: ${err.message}; keeping the committed ${job.out}.json`);
            kept++;
        }
    }
    data[job.out] = JSON.parse(readFileSync(target, 'utf8'));
}

// The verse-by-verse reciters who also have Tartil recordings, under one entry on /recitations/: each verse reciter
// gets the Tartil reciter's id (`tartil`) when the Arabic names match, exactly or with the shorter name's words all in
// the longer one, same first and last word («محمود الحصري» = «محمود خليل الحصري»). «الشيخ» and «عبد ال…» spacing
// don't count. Done on every build, the committed copies included.
const foldName = (t) =>
    t
        .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/عبد\s+ال/g, 'عبدال')
        .replace(/^(ال)?شيخ\s+/, '')
        .replace(/\s+/g, ' ')
        .trim();
{
    const tartilNames = data.tartil.reciters.map((r) => ({ id: r.id, words: foldName(r.name.ar).split(' ') }));
    for (const r of data.reciters.reciters) {
        const a = foldName(r.name.ar).split(' ');
        let found = tartilNames.filter((x) => x.words.join(' ') === a.join(' '));
        if (!found.length && a.length >= 2)
            found = tartilNames.filter((x) => x.words[0] === a[0] && x.words.at(-1) === a.at(-1) && a.every((w) => x.words.includes(w)));
        if (found.length === 1) r.tartil = found[0].id;
        else delete r.tartil;
    }
    await writeFile(join(OUT, 'reciters.json'), JSON.stringify(data.reciters) + '\n');
}

// Counts the home page shows («أقسام التطبيق»), so its numbers always match the catalog pages.
const stats = {
    mushafs: data.mushafs.mushafs.length,
    riwayat: new Set(data.mushafs.mushafs.map((m) => m.riwayaKey)).size,
    books: data.books.books.length,
    // Every reciter of the recitations page once: the Tartil reciters and the verse reciters matched to none of them.
    reciters: data.tartil.reciters.length + data.reciters.reciters.filter((r) => r.tartil === undefined).length,
    tartilReciters: data.tartil.reciters.length,
    tartilRecordings: data.tartil.reciters.reduce((n, r) => n + r.moshafs.length, 0),
    verseReciters: data.reciters.reciters.length,
    verseRecordings: data.reciters.reciters.reduce((n, r) => n + r.recordings.length, 0),
    athkarChapters: data.athkar.categories.length,
    athkar: data.athkar.categories.reduce((n, c) => n + c.items.length, 0),
    stations: data.radio.stations.length,
    channels: data.radio.channels.length,
};
await writeFile(join(OUT, 'stats.json'), JSON.stringify(stats, null, 4) + '\n');
console.log(`catalogs: ${Object.entries(stats).map(([k, v]) => `${k} ${v}`).join(', ')}${kept ? ` (${kept} kept from the committed copy)` : ''}`);
