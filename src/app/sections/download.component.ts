import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RevealDirective } from '../shared/motion';
import { I18nService } from '../i18n/i18n.service';
import type { EditionId } from '../i18n/translations';
import { APPS, APP_VERSION } from '../shared/catalog';
import { DEVICE_PLATFORMS, MAIN_APP, PLATFORM_ICONS, altDownloadUrl, downloadUrl, type DevicePlatform } from '../shared/download';
import { IconComponent } from '../shared/icon.component';

/** The store or file under each platform's name; Windows names the Microsoft Store when its card opens it. */
const STORE_LINES: Record<DevicePlatform, (t: ReturnType<I18nService['t']>) => string> = {
    ios: (t) => t.downloads.links.ios,
    android: (t) => t.downloads.links.android,
    mac: (t) => t.download.notes.mac,
    windows: (t) => (MAIN_APP.urls.msstore ? t.downloads.links.msstore : t.download.notes.windows),
    linux: (t) => t.download.notes.linux,
};

/**
 * «تنزيل حامل القرآن»: the main app for every platform, then the specialized editions in one line (the front page
 * is about the main app only; specs/website-redesign.md §2), each a card with its icon. On wider screens a QR code of wursha.com/madina (which
 * opens Google Play or the App Store by device; public/madina/) sits beside the heading, for scanning with a phone.
 * The main app's version (`content/apps.json`) is a small label under the subtitle. A platform whose card opens a
 * store and that also has a file (Windows: Microsoft Store and the Setup.exe) offers the file as a small link under it.
 */
@Component({
    selector: 'app-download',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [IconComponent, RevealDirective],
    template: `
        @let t = i18n.t();
        <section id="download" class="wrap block" aria-labelledby="download-title">
            <div class="head">
                <img src="editions/madina-icon.webp" alt="" width="80" height="80" loading="lazy" />
                <div class="section-head" appReveal>
                    <h2 id="download-title">{{ t.download.title }}</h2>
                    <p>{{ t.download.subtitle }}</p>
                    <p class="version">{{ t.downloads.version }} <bdi dir="ltr">{{ version }}</bdi></p>
                </div>
                <figure class="qr">
                    <img src="qr/madina.svg" alt="wursha.com/madina" width="104" height="104" loading="lazy" />
                    <figcaption>{{ t.download.qr }}</figcaption>
                </figure>
            </div>
            <div class="grid">
                @for (p of platforms; track p; let i = $index) {
                    @if (url(p); as href) {
                        <div class="cell" [appReveal]="i">
                            <a class="card target" [href]="href" rel="noopener">
                                <span class="ic"><app-icon [name]="icons[p]" [size]="30" /></span>
                                <b>{{ t.download.platforms[p] }}</b>
                                <span class="muted">{{ lines[p](t) }}</span>
                            </a>
                            @if (altUrl(p); as alt) {
                                <a class="alt" [href]="alt" rel="noopener">{{ p === 'windows' ? t.downloads.links.windows : t.downloads.links.linux }}</a>
                            }
                        </div>
                    }
                }
            </div>
            <div class="editions">
                <p>{{ editionsText().lead }}</p>
                <ul>
                    @for (app of editionApps; track app.id) {
                        <li>
                            <a class="card edition" [href]="'/' + app.release">
                                <img [src]="'editions/' + app.id + '-icon.webp'" alt="" width="52" height="52" loading="lazy" />
                                <b>{{ t.editions.list[app.id].name }}</b>
                            </a>
                        </li>
                    }
                </ul>
                @if (editionsText().tail) {
                    <p class="muted">{{ editionsText().tail }}</p>
                }
            </div>
        </section>
    `,
    styles: `
        .block { display: flex; flex-direction: column; gap: 28px; padding-block: 64px 24px; }
        .head { display: flex; align-items: center; gap: 20px; }
        .head img { flex-shrink: 0; width: 80px; height: 80px; border-radius: 20px; box-shadow: 0 8px 20px rgb(13 72 74 / 0.25); }
        .version { align-self: flex-start; margin-top: 4px; padding: 2px 12px; border-radius: 999px; background: var(--brand-soft); color: var(--on-brand-soft); font-size: 16px; font-weight: 700; }
        .qr { display: flex; flex-shrink: 0; align-items: center; gap: 14px; max-width: 300px; margin: 0 0 0 0; margin-inline-start: auto; padding: 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--shadow-card); }
        .qr img { flex-shrink: 0; width: 104px; height: 104px; padding: 8px; border-radius: 10px; background: #fff; }
        .qr figcaption { color: var(--ink-muted); font-size: 16px; line-height: 1.4; }
        .grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px; }
        .cell { display: flex; flex-direction: column; gap: 8px; }
        .alt { align-self: center; padding: 2px 8px; color: var(--ink-muted); font-size: 16px; text-decoration: underline; text-underline-offset: 3px; }
        .alt:hover { color: var(--ink); }
        .target { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; min-height: 150px; padding: 22px 18px; text-align: center; }
        .ic { display: grid; place-items: center; width: 56px; height: 56px; border-radius: 14px; background: var(--brand-soft); color: var(--on-brand-soft); }
        .target b { font-size: 22px; line-height: 1.2; }
        .target .muted { font-size: 16px; line-height: 1.3; }
        .editions { display: flex; flex-direction: column; gap: 14px; padding-top: 24px; border-top: 1px solid var(--line); color: var(--ink-muted); font-size: 18px; }
        .editions > p:first-child { max-width: 72ch; color: var(--ink); }
        .editions ul { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none; }
        .edition { display: flex; align-items: center; gap: 12px; height: 100%; padding: 12px 14px; }
        .edition img { flex-shrink: 0; width: 52px; height: 52px; border-radius: 13px; box-shadow: 0 4px 10px rgb(13 72 74 / 0.18); }
        .edition b { font-size: 18px; line-height: 1.3; }
        @media (max-width: 960px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } .editions ul { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        /* Phones open the store from the cards; there is nothing to scan with. */
        @media (max-width: 760px) { .qr { display: none; } }
        @media (max-width: 560px) {
            .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
            .head img { width: 64px; height: 64px; border-radius: 16px; }
        }
    `,
})
export class DownloadComponent {
    readonly i18n = inject(I18nService);
    readonly platforms = DEVICE_PLATFORMS;
    readonly icons = PLATFORM_ICONS;
    readonly lines = STORE_LINES;
    /** «الإصدار 39.1.0» under the subtitle: the main app's newest release. */
    readonly version = APP_VERSION;

    url(p: DevicePlatform) {
        return downloadUrl(p, this.i18n.lang());
    }

    altUrl(p: DevicePlatform) {
        return altDownloadUrl(p, this.i18n.lang());
    }

    /** The specialized editions, each linked to its short link (`/tjwid`…, public/<release>/), which opens its store. */
    readonly editionApps = APPS.slice(1).map((app) => ({ id: app.id as EditionId, release: app.release }));

    /** `download.editions` around `{apps}`: the line before the edition cards, and the one after (without its stop). */
    readonly editionsText = computed(() => {
        const [lead, tail = ''] = this.i18n.t().download.editions.split('{apps}');
        return { lead: lead.trim(), tail: tail.replace(/^[\s.।۔]+/, '').trim() };
    });
}
