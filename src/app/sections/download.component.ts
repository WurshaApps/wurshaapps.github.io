import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RevealDirective } from '../shared/motion';
import { I18nService } from '../i18n/i18n.service';
import type { EditionId } from '../i18n/translations';
import { APPS, storeUrl } from '../shared/catalog';
import { DEVICE_PLATFORMS, PLATFORM_ICONS, downloadUrl, type DevicePlatform } from '../shared/download';
import { IconComponent } from '../shared/icon.component';

/** The store or file under each platform's name. */
const STORE_LINES: Record<DevicePlatform, (t: ReturnType<I18nService['t']>) => string> = {
    ios: (t) => t.downloads.links.ios,
    android: (t) => t.downloads.links.android,
    mac: (t) => t.download.notes.mac,
    windows: (t) => t.download.notes.windows,
    linux: (t) => t.download.notes.linux,
};

/**
 * «تنزيل حامل القرآن»: the main app for every platform, then the specialized editions in one line (the front page
 * is about the main app only; specs/website-redesign.md §2). On wider screens a QR code of wursha.com/madina (which
 * opens Google Play or the App Store by device; public/madina/) sits beside the heading, for scanning with a phone.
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
                </div>
                <figure class="qr">
                    <img src="qr/madina.svg" alt="wursha.com/madina" width="104" height="104" loading="lazy" />
                    <figcaption>{{ t.download.qr }}</figcaption>
                </figure>
            </div>
            <div class="grid">
                @for (p of platforms; track p; let i = $index) {
                    @if (url(p); as href) {
                        <a class="card target" [appReveal]="i" [href]="href" rel="noopener">
                            <span class="ic"><app-icon [name]="icons[p]" [size]="30" /></span>
                            <b>{{ t.download.platforms[p] }}</b>
                            <span class="muted">{{ lines[p](t) }}</span>
                        </a>
                    }
                }
            </div>
            <!-- One line: whitespace between the parts would show as spaces around the links. -->
            <p class="editions">@for (part of editionParts(); track $index) {@if (part.href) {<a [href]="part.href" rel="noopener">{{ part.text }}</a>} @else {{{ part.text }}}}</p>
        </section>
    `,
    styles: `
        .block { display: flex; flex-direction: column; gap: 28px; padding-block: 64px 24px; }
        .head { display: flex; align-items: center; gap: 20px; }
        .head img { flex-shrink: 0; width: 80px; height: 80px; border-radius: 20px; box-shadow: 0 8px 20px rgb(13 72 74 / 0.25); }
        .qr { display: flex; flex-shrink: 0; align-items: center; gap: 14px; max-width: 300px; margin: 0 0 0 0; margin-inline-start: auto; padding: 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--shadow-card); }
        .qr img { flex-shrink: 0; width: 104px; height: 104px; padding: 8px; border-radius: 10px; background: #fff; }
        .qr figcaption { color: var(--ink-muted); font-size: 16px; line-height: 1.4; }
        .grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px; }
        .target { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; min-height: 150px; padding: 22px 18px; text-align: center; }
        .ic { display: grid; place-items: center; width: 56px; height: 56px; border-radius: 14px; background: var(--brand-soft); color: var(--on-brand-soft); }
        .target b { font-size: 22px; line-height: 1.2; }
        .target .muted { font-size: 16px; line-height: 1.3; }
        .editions { padding-top: 20px; border-top: 1px solid var(--line); color: var(--ink-muted); font-size: 18px; }
        @media (max-width: 960px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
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

    url(p: DevicePlatform) {
        return downloadUrl(p, this.i18n.lang());
    }

    /**
     * `download.editions` with `{apps}` replaced by the editions' names, each linked to its store: App Store on Apple
     * devices once known, Google Play otherwise (every edition is on both).
     */
    readonly editionParts = computed(() => {
        const t = this.i18n.t();
        const lang = this.i18n.lang();
        const [before, after] = t.download.editions.split('{apps}');
        const apps = APPS.slice(1);
        const parts: { text: string; href?: string }[] = [{ text: before }];
        const joiners = this.i18n.listJoiners(apps.length);
        apps.forEach((app, i) => {
            if (joiners[i]) parts.push({ text: joiners[i] });
            parts.push({ text: t.editions.list[app.id as EditionId].name, href: storeUrl(app, 'android', lang) ?? storeUrl(app, 'ios', lang) });
        });
        parts.push({ text: after ?? '' });
        return parts;
    });
}
