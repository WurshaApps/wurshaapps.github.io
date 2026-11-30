import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { POSTS } from '../blog/posts';
import { I18nService } from '../i18n/i18n.service';
import { DEVICE_PLATFORMS, DeviceService, PLATFORM_ICONS, downloadUrl } from '../shared/download';
import { HlComponent } from '../shared/hl.component';
import { IconComponent } from '../shared/icon.component';

/**
 * The main app's name is the page's headline, `hero.title` the line under it. One primary button: the visitor's
 * store once the device is known (`DeviceService`), the download section before; the other platforms are one line
 * under it. The Mushaf spread rises from the bottom edge, with the tafsir screen on a phone over its corner.
 */
@Component({
    selector: 'app-hero',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [HlComponent, RouterLink, IconComponent],
    template: `
        @let t = i18n.t().hero;
        @let lang = i18n.lang();
        <section id="top" class="on-deep lattice">
            <div class="wrap grid">
                <div class="text">
                    <a class="news" [routerLink]="['/', lang, 'blog', latest.slug]">
                        <span class="badge">{{ t.news.label }}</span>
                        <span>{{ t.news.text }}</span>
                    </a>
                    <h1>{{ i18n.t().editions.list.madina.name }}</h1>
                    <p class="tagline"><app-hl [text]="t.title" /></p>
                    <div class="rule" aria-hidden="true"><i></i><b></b><i></i></div>
                    <p class="sub">{{ i18n.fill(t.subtitle) }}</p>
                    <div class="actions">
                        @let d = primary();
                        @if (d.url) {
                            <a class="primary" [href]="d.url" rel="noopener">
                                <app-icon [name]="d.icon" [size]="26" />
                                <span class="label"><b>{{ d.title }}</b><small>{{ d.sub }}</small></span>
                            </a>
                        } @else {
                            <a class="primary" [routerLink]="[]" fragment="download">
                                <app-icon name="download" [size]="26" [stroke]="2" />
                                <span class="label"><b>{{ d.title }}</b><small>{{ d.sub }}</small></span>
                            </a>
                        }
                        <a class="more" [routerLink]="[]" fragment="download">{{ more() }}</a>
                    </div>
                </div>
                <div class="art">
                    <div class="page">
                        <img
                            src="shots/ar/spread.webp"
                            srcset="shots/ar/spread-800.webp 800w, shots/ar/spread.webp 1400w"
                            sizes="(max-width: 900px) 92vw, 680px"
                            [alt]="t.imageAlt"
                            width="1400"
                            height="1114"
                            fetchpriority="high" />
                    </div>
                    <div class="phone">
                        <img src="shots/ar/meaning.webp" [alt]="t.phoneAlt" width="560" height="1139" loading="lazy" />
                    </div>
                </div>
            </div>
        </section>
    `,
    styles: `
        section { overflow: hidden; }
        .grid { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 48px; align-items: end; padding-top: clamp(40px, 6vw, 72px); }
        .text { display: flex; flex-direction: column; gap: 20px; padding-bottom: clamp(40px, 6vw, 88px); }
        .news { align-self: flex-start; display: flex; align-items: center; gap: 10px; max-width: 100%; padding-block: 6px; padding-inline: 8px 16px; border-radius: 999px; background: rgb(246 241 228 / 0.1); color: var(--cream); font-size: 17px; line-height: 1.35; text-decoration: none; }
        .news:hover { background: rgb(246 241 228 / 0.16); color: var(--cream); }
        .badge { flex: none; padding: 2px 12px; border-radius: 999px; background: var(--gold); color: var(--on-gold); font-weight: 700; }
        h1 { font-size: clamp(56px, 8vw, 84px); line-height: 1; }
        .tagline { font-size: clamp(26px, 3vw, 34px); font-weight: 600; line-height: 1.25; text-wrap: balance; }
        .rule { display: flex; align-items: center; gap: 10px; }
        .rule i { width: 72px; height: 1px; background: linear-gradient(to left, var(--gold), transparent); }
        .rule i:last-child { background: linear-gradient(to right, var(--gold), transparent); }
        .rule b { width: 7px; height: 7px; background: var(--gold); transform: rotate(45deg); }
        .sub { max-width: 460px; color: var(--cream-muted); font-size: clamp(19px, 2vw, 22px); line-height: 1.6; }
        .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 20px; margin-top: 8px; }
        .primary { display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 8px 28px; border-radius: 999px; background: var(--cream); color: var(--brand-deep); text-decoration: none; box-shadow: 0 8px 24px rgb(0 0 0 / 0.25); }
        .primary:hover { background: #fff; color: var(--brand-deep); }
        .label { display: flex; flex-direction: column; line-height: 1.15; }
        .label b { font-size: 22px; }
        .label small { color: var(--ink-muted); font-size: 15px; }
        .more { display: flex; align-items: center; min-height: 44px; color: var(--cream); font-size: 19px; text-underline-offset: 6px; }
        .more:hover { color: #fff; }

        .art { position: relative; min-width: 0; padding-top: 16px; }
        .page { padding: 14px 14px 0; border-radius: 18px 18px 0 0; background: #fbf8ef; box-shadow: 0 -20px 60px rgb(0 0 0 / 0.35); }
        .page img { width: 100%; border-radius: 6px 6px 0 0; }
        .phone { position: absolute; inset-inline-end: -36px; bottom: 32px; width: clamp(120px, 14vw, 168px); padding: 6px; border-radius: 28px; background: #0a1f20; box-shadow: 0 24px 48px rgb(0 0 0 / 0.45); }
        .phone img { width: 100%; border-radius: 22px; }

        @media (max-width: 900px) {
            .grid { grid-template-columns: minmax(0, 1fr); gap: 8px; }
            .text { padding-bottom: 24px; }
            .phone { inset-inline-end: 8px; bottom: 16px; }
        }
    `,
})
export class HeroComponent {
    readonly i18n = inject(I18nService);
    private readonly device = inject(DeviceService);
    /** The announcement (`hero.news`) links to the newest post. */
    readonly latest = POSTS[0];

    readonly primary = computed(() => {
        const t = this.i18n.t().hero.download;
        const platform = this.device.platform();
        const url = platform ? downloadUrl(platform, this.i18n.lang()) : undefined;
        return platform && url ? { ...t[platform], url, icon: PLATFORM_ICONS[platform] } : { ...t.any, url: undefined, icon: PLATFORM_ICONS.ios };
    });

    /** «ومتوفر لأندرويد وماك وويندوز ولينكس»: every platform but the visitor's. */
    readonly more = computed(() => {
        const t = this.i18n.t();
        const platform = this.device.platform();
        const names = DEVICE_PLATFORMS.filter((p) => p !== platform).map((p) => t.download.platforms[p]);
        return this.i18n.fill(t.hero.more, { platforms: names.join(' و') });
    });
}
