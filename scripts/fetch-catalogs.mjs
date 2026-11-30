#!/usr/bin/env node
// Fetches the catalogs the apps read (data.wursha.com) and writes the site's Arabic copies to content/catalogs/:
// the Mushafs of the main app, the books, the Tartil and verse-by-verse reciters, the athkar, and the radio
// stations and TV channels. The catalog pages (/ar/mushafs/, /ar/library/, …) are prerendered from these files,
// one page per list and per item (specs/website-redesign.md §10).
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

const ar = (v) => (typeof v === 'string' ? v : (v?.ar ?? v?.en ?? ''));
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

// Book categories in the Aya page's tab order (app repo SPEC.md §12.17a), with the tab's name.
const BOOK_CATEGORIES = [
    { key: 'tafseer', title: 'التفاسير', tab: 'تفاسير' },
    { key: 'short', title: 'المختصرات', tab: 'مختصرات' },
    { key: 'qeraat', title: 'القراءات', tab: 'قراءات' },
    { key: 'quranSciences', title: 'علوم القرآن', tab: 'علوم القرآن' },
    { key: 'translation', title: 'ترجمات المعاني', tab: 'ترجمات' },
];

function books(src) {
    if (src.format !== 1 || !Array.isArray(src.books) || src.books.length < 50) throw new Error('unexpected books.json');
    const cats = new Set(BOOK_CATEGORIES.map((c) => c.key));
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
                language: b.language ? ar(b.language.name ?? b.language) : undefined,
                summary: b.summary,
                source: b.source ? ar(src.sources?.[b.source]?.name) : undefined,
                tags: (b.tags ?? []).map((t) => ar(src.tags?.[t]?.name)).filter(Boolean),
                coverage: b.coverage,
                sample: b.sample?.text ? { ref: verseRef(b.sample.aya), text: b.sample.text } : undefined,
                cover: b.art.small,
                coverFull: b.art.full ?? b.art.small,
                size: pack?.zipSize ?? pack?.size,
                rev: pack?.rev,
                updatedAt: b.updatedAt,
            });
        });
    return { release: src.release, categories: BOOK_CATEGORIES, books: list };
}

// The series in the order the Mushafs page lists them.
const SERIES = ['madina', 'kfgqpc', 'shamarly', 'tajweed', 'libya', 'khairzad', 'nahas', 'other'];
const FEATURES = ['words', 'farsh', 'lines', 'info', 'hamsh', 'legend'];
const ROLES = { printed: 'طباعة', published: 'نشر', prepared: 'المصحف من إعداد' };
// The site doesn't name «خير زاد» (specs/website-redesign.md W22): its series is named after the Mushafs' author, and the
// name is dropped from the Mushafs' names and descriptions.
const SERIES_TITLES = { khairzad: 'مصاحف الشيخ علي بن عبدالمنعم صالح' };
const noKhairZad = (text) => text?.replace(/\s*\(خير زاد\)/g, '').replace(/مصحف خير زاد /g, 'مصحف ').replace(/\s*(من )?«?خير زاد»?/g, '');

function mushafs(src) {
    const main = src.editions?.Madina;
    if (!main?.allow?.length || !src.layouts) throw new Error('unexpected catalog.json');
    const keys = [main.defaultLayout, ...main.allow.filter((k) => k !== main.defaultLayout)].filter((k) => src.layouts[k]);
    const list = keys.map((key) => {
        const l = src.layouts[key];
        return strip({
            key,
            name: noKhairZad(ar(l.name)),
            shortName: noKhairZad(ar(l.shortName)),
            description: noKhairZad(ar(l.description)),
            riwaya: ar(l.riwaya?.name),
            riwayaKey: l.riwaya?.key,
            series: l.series,
            publisher: l.publisher ? ar(l.publisher) : undefined,
            credits: (l.credits ?? [])
                .map((c) => ({ role: ROLES[c.role] ?? '', name: ar(src.publishers?.[c.publisher]?.name) }))
                .filter((c) => c.name),
            year: l.year ? ar(l.year) : undefined,
            pages: l.pages,
            lines: l.lines,
            features: FEATURES.filter((f) => l.capabilities?.[f]),
            legend: l.legendKind === 'tajweed' ? 'tajweed' : l.legendKind ? 'colors' : undefined,
            cover: l.coverSmall ?? l.cover,
            coverFull: l.cover,
            previews: l.previews ?? [],
            size: l.pack?.sizeBytes,
            version: l.pack?.version,
            updatedAt: l.updatedAt,
        });
    });
    const used = new Set(list.map((m) => m.series));
    const series = SERIES.filter((s) => used.has(s) && src.series?.[s]).map((s) => ({ key: s, title: SERIES_TITLES[s] ?? ar(src.series[s].name) }));
    for (const m of list) if (!series.some((s) => s.key === m.series)) m.series = 'other';
    if (list.some((m) => m.series === 'other') && !series.some((s) => s.key === 'other')) series.push({ key: 'other', title: 'مصاحف أخرى' });
    return { updatedAt: src.updatedAt, series, mushafs: list };
}

function tartil(core, names) {
    if (!Array.isArray(core.reciters) || !Array.isArray(names.reciters)) throw new Error('unexpected tartil.json');
    const nameOf = new Map(names.reciters.map((r) => [r.id, r]));
    const reciters = core.reciters
        .map((r) => {
            const n = nameOf.get(r.id);
            if (!n?.name) return null;
            const moshafName = new Map((n.moshaf ?? []).map((m) => [m.id, m.name]));
            const moshafs = r.moshaf
                .map((m) => ({ name: moshafName.get(m.id), rewaya: m.rewaya_id, surahs: m.surah_total }))
                .filter((m) => m.name);
            return moshafs.length ? { id: r.id, name: n.name.trim(), moshafs } : null;
        })
        .filter(Boolean)
        .sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    const rewayas = Object.fromEntries((names.rewayas ?? []).map((r) => [r.id, r.name]));
    return { release: core.release, rewayas, reciters };
}

function verseReciters(src) {
    if (!Array.isArray(src.reciters)) throw new Error('unexpected verse-reciters.json');
    const groups = new Map();
    for (const r of src.reciters) {
        if (r.withdrawn || r.disabled) continue;
        const name = ar(r.name);
        if (!groups.has(name)) groups.set(name, []);
        groups.get(name).push(
            strip({ title: r.title ? ar(r.title) : r.surahs ? 'سور كاملة' : undefined, rewaya: ar(src.rewayas?.[r.rewaya]) || r.rewaya.replace(/\./g, ' ') }),
        );
    }
    return { release: src.release, reciters: [...groups].map(([name, recordings]) => ({ name, recordings })) };
}

function athkar(src) {
    if (!Array.isArray(src.categories) || src.categories.length < 50) throw new Error('unexpected athkar.json');
    return {
        release: src.release,
        categories: src.categories.map((c) => ({
            id: c.id,
            title: c.category.trim(),
            items: c.items.map((i) => strip({ text: i.text.trim(), note: i.footnote?.trim(), count: i.count })),
        })),
    };
}

function radio(stations, tv) {
    if (!Array.isArray(stations.stations) || !Array.isArray(tv.channels)) throw new Error('unexpected radio.json / tv.json');
    return {
        release: stations.release,
        stations: stations.stations.filter((s) => !s.withdrawn).map((s) => strip({ id: s.id, name: ar(s.names), kind: s.kind, country: s.country })),
        channels: tv.channels.filter((c) => !c.withdrawn).map((c) => strip({ id: c.id, name: ar(c.names), owner: ar(c.owner), kind: c.kind, country: c.country })),
    };
}

const JOBS = [
    { out: 'mushafs', files: ['catalog.json'], make: mushafs },
    { out: 'books', files: ['books.json'], make: books },
    { out: 'tartil', files: ['tartil.json', 'tartil-ar.json'], make: tartil },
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
            const result = job.make(...(await Promise.all(job.files.map(get))));
            await writeFile(target, JSON.stringify(result) + '\n');
        } catch (err) {
            if (!existsSync(target)) throw new Error(`${job.out}: ${err.message}, and there is no committed copy`);
            console.warn(`catalogs: ${job.files.join(' + ')}: ${err.message}; keeping the committed ${job.out}.json`);
            kept++;
        }
    }
    data[job.out] = JSON.parse(readFileSync(target, 'utf8'));
}

// Counts the home page shows («أقسام التطبيق»), so its numbers always match the catalog pages.
const stats = {
    mushafs: data.mushafs.mushafs.length,
    riwayat: new Set(data.mushafs.mushafs.map((m) => m.riwayaKey)).size,
    books: data.books.books.length,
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
