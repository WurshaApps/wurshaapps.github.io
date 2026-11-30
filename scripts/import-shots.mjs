#!/usr/bin/env node
// Builds the site's screenshots from capture runs of the wursha-store-screenshots skill (headless Chrome, madina, one
// run per site language). The captures are clean app screens; the site draws the device, its status bar, depth and
// reflection in CSS (src/app/shared/device.component.ts), so nothing is baked into the images.
//   public/shots/<lang>/<scene>.webp   an iPhone capture (430x870 pt at 3x, below the status bar), 600 wide
//   public/shots/ar/spread.webp        the iPad landscape two-page spread, toolbar cut off (+ spread-800.webp); the
//                                      Mushaf pages alone, so one for every language
//   src/app/shared/shot-colors.ts      each screen's top colour (from the Arabic set), for the status bar above it
// Capture first (skill scripts, quran-api on port 3000, the build served on $PORT), for each site language:
//   node plan-2026.cjs --edition madina --target iphone --lang <lang> --scenes meaning,share,memorize,night,tracks,athkar,recite,radio,tv,tartil
//   (memorize is Arabic only: the plan drops it in the other languages)
//   node plan-2026.cjs --edition madina --target ipad --lang ar --scenes page-book   (seeded bookFacingPage/showBookWindow2 false)
// Usage: node scripts/import-shots.mjs <SHOTS_WORK>   Needs ImageMagick 7 (`magick`). Look at every screen first:
// a clipped label or an open tip in a capture is fixed in the plan, not here.
import { execFile, execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const work = process.argv[2];
if (!work) throw new Error('usage: import-shots.mjs <SHOTS_WORK>');
const magick = (...args) => execFileSync('magick', args, { encoding: 'utf8' }).trim();

const phones = join(work, 'cap/iphone/madina');
const jobs = readdirSync(phones)
    .filter((lang) => /^[a-z]{2}$/.test(lang))
    .flatMap((lang) => {
        mkdirSync(join(root, 'public/shots', lang), { recursive: true });
        return readdirSync(join(phones, lang))
            .filter((f) => /^\d+-[a-z]+\.png$/.test(f))
            .map((f) => ({ lang, src: join(phones, lang, f), scene: f.replace(/^\d+-|\.png$/g, '') }));
    });
const colors = {};
// One magick per screen, all cores at once (they are independent).
const limit = cpus().length;
let next = 0;
const run = (cmd, args) => new Promise((ok, fail) => execFile(cmd, args, (err, stdout) => (err ? fail(err) : ok(stdout.trim()))));
await Promise.all(
    Array.from({ length: limit }, async () => {
        while (next < jobs.length) {
            const { lang, src, scene } = jobs[next++];
            await run('magick', [src, '-resize', '600x', '-quality', '86', join(root, 'public/shots', lang, `${scene}.webp`)]);
            if (lang === 'ar')
                colors[scene] = '#' + (await run('magick', [src, '-crop', '1x1+645+4', '+repage', '-depth', '8', '-format', '%[hex:p{0,0}]', 'info:'])).slice(0, 6).toLowerCase();
        }
    }),
);
const out = join(root, 'public/shots/ar');
const pad = join(work, 'cap/ipad/madina/ar');
const spread = join(pad, readdirSync(pad).find((f) => f.endsWith('.png')));
// The iPad capture is 2752x2064; its bottom 96 px (32 pt) are the reading toolbar.
for (const [suffix, width] of [['', 1400], ['-800', 800]]) {
    magick(spread, '-crop', '2752x1966+0+0', '+repage', '-resize', `${width}x`, '-quality', '84', join(out, `spread${suffix}.webp`));
}
const sorted = Object.fromEntries(Object.entries(colors).sort());
writeFileSync(
    join(root, 'src/app/shared/shot-colors.ts'),
    `// Written by scripts/import-shots.mjs: the top colour of each screenshot, for the status bar drawn above it.\nexport const SHOT_COLORS: Record<string, string> = ${JSON.stringify(sorted, null, 4).replace(/"([a-z]+)":/g, '$1:').replace(/"/g, "'")};\n`,
);
console.log(`import-shots: ${jobs.length} screens + spread → public/shots/`);
