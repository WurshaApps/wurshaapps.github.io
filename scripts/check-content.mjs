#!/usr/bin/env node
// Checks the site languages' content/<lang>.json against content/ar.json, the source of the copy: same keys, non-empty
// strings, balanced *highlight* marks, and only known `{placeholders}`. The site languages are SITE_LANGS in
// src/app/i18n/locales.ts.
// Runs before `ng build` (package.json "prebuild").
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'content');
const master = JSON.parse(readFileSync(join(dir, 'ar.json'), 'utf8'));
const locales = readFileSync(join(root, 'src', 'app', 'i18n', 'locales.ts'), 'utf8');
const SITE_LANGS = [...(locales.match(/SITE_LANGS: readonly Lang\[\] = \[([^\]]*)\]/)?.[1] ?? '').matchAll(/'([a-z]{2})'/g)].map((m) => m[1]);
if (!SITE_LANGS.includes('ar')) throw new Error('check-content: SITE_LANGS not found in locales.ts');
// Lists whose length may differ by language (a feature tab's points, a policy section's items).
const FREE_LENGTH = /^(features\.tabs\.\d+\.points|(privacy|license)\.sections(\.\d+\.(paragraphs|items))?)$/;
// Optional per language: a feature tab's note.
const OPTIONAL = new Set(['note']);
// `{name}` placeholders: the catalog counts (`counts` keys) and the values the components pass.
const VALUES = new Set(['n', 'q', 'name', 'riwaya', 'source', 'tab', 'category', 'title', 'count', 'platforms', 'apps', 'letter']);
const COUNTS = new Set(Object.keys(master.counts));

function compare(ref, val, path, errors) {
    const at = path.join('.');
    if (Array.isArray(ref)) {
        if (!Array.isArray(val)) return errors.push(`${at}: expected a list`);
        if (!FREE_LENGTH.test(at) && val.length !== ref.length) errors.push(`${at}: ${val.length} items, ar has ${ref.length}`);
        val.forEach((v, i) => compare(ref[Math.min(i, ref.length - 1)], v, [...path, i], errors));
    } else if (ref && typeof ref === 'object') {
        if (!val || typeof val !== 'object' || Array.isArray(val)) return errors.push(`${at}: expected an object`);
        for (const k of Object.keys(ref)) if (!(k in val) && !OPTIONAL.has(k)) errors.push(`${at ? at + '.' : ''}${k}: missing`);
        for (const k of Object.keys(val)) {
            if (!(k in ref)) {
                if (!OPTIONAL.has(k)) errors.push(`${at ? at + '.' : ''}${k}: not in ar.json`);
            } else compare(ref[k], val[k], [...path, k], errors);
        }
    } else if (typeof ref === 'string') {
        if (typeof val !== 'string') return errors.push(`${at}: expected text`);
        if (!val.trim() && at !== '$schema') errors.push(`${at}: empty`);
        if ((val.match(/\*/g) ?? []).length % 2) errors.push(`${at}: unbalanced *highlight* marks`);
        for (const [, key] of val.matchAll(/\{(\w+)\}/g)) if (!COUNTS.has(key) && !VALUES.has(key)) errors.push(`${at}: unknown {${key}}`);
    }
}

let failed = false;
// `node scripts/check-content.mjs fr de` checks those files instead (a translation before it joins SITE_LANGS).
const ARGS = process.argv.slice(2).filter((a) => /^[a-z]{2}$/.test(a));
for (const lang of ARGS.length ? ARGS : SITE_LANGS) {
    const data = JSON.parse(readFileSync(join(dir, `${lang}.json`), 'utf8'));
    const errors = [];
    compare(master, data, [], errors);
    if (errors.length) {
        failed = true;
        console.error(`${lang}.json\n  ${errors.join('\n  ')}`);
    }
}
// blog.json: unique slugs, newest first, English and Arabic text for every post, no empty text, images in public/.
const LANGS = readdirSync(dir).filter((f) => /^[a-z]{2}\.json$/.test(f)).map((f) => f.slice(0, 2));
const blog = JSON.parse(readFileSync(join(dir, 'blog.json'), 'utf8'));
const errors = [];
const slugs = new Set();
blog.posts.forEach((post, i) => {
    const at = `posts.${i} (${post.slug})`;
    if (!/^[a-z0-9-]+$/.test(post.slug ?? '')) errors.push(`${at}: slug must be lowercase letters, digits and dashes`);
    if (slugs.has(post.slug)) errors.push(`${at}: slug used twice`);
    slugs.add(post.slug);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(post.date ?? '')) errors.push(`${at}: date must be YYYY-MM-DD`);
    if (i > 0 && post.date > blog.posts[i - 1].date) errors.push(`${at}: newer than the post above it (newest first)`);
    for (const lang of ['en', 'ar']) if (!post.text?.[lang]) errors.push(`${at}: no ${lang} text`);
    for (const [lang, text] of Object.entries(post.text ?? {})) {
        if (!LANGS.includes(lang)) errors.push(`${at}.text.${lang}: not a site language`);
        const empty = [text.title, text.summary, ...(text.sections ?? []).flatMap((s) => [s.title, s.intro ?? 'x', ...s.items])]
            .some((s) => typeof s !== 'string' || !s.trim());
        if (empty || !text.sections?.length) errors.push(`${at}.text.${lang}: missing or empty text`);
        for (const image of [text.image, ...(text.sections ?? []).map((s) => s.image)].filter(Boolean)) {
            if (!image.alt?.trim()) errors.push(`${at}.text.${lang}: image ${image.src} has no alt text`);
            if (!existsSync(join(dir, '..', 'public', image.src ?? ''))) errors.push(`${at}.text.${lang}: no public/${image.src}`);
        }
    }
});
if (errors.length) {
    failed = true;
    console.error(`blog.json\n  ${errors.join('\n  ')}`);
}

if (failed) process.exit(1);
console.log(`content: ${(ARGS.length ? ARGS : SITE_LANGS).join(', ')} match ar.json, blog.json is complete`);
