import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { POSTS } from '../blog/posts';
import { I18nService } from '../i18n/i18n.service';
import { DEVICE_PLATFORMS, DeviceService, PLATFORM_ICONS, downloadUrl } from '../shared/download';
import { HlComponent } from '../shared/hl.component';
import { DeviceComponent } from '../shared/device.component';
import { IconComponent } from '../shared/icon.component';
import { TiltDirective } from '../shared/motion';

/**
 * The main app's name is the page's headline, `hero.title` the line under it, then the subtitle and the gold
 * «مجاني وبدون إعلانات» badge (`hero.free`). One primary button: the visitor's
 * store once the device is known (`DeviceService`), the download section before; the other platforms are one line
 * under it. The Mushaf spread floats as an open book in 3D, with the tafsir screen on a phone turned towards it;
 * both follow the pointer (`appTilt`) and enter with a short animation.
 */
@Component({
    selector: 'app-hero',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [HlComponent, RouterLink, IconComponent, DeviceComponent, TiltDirective],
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
                    <p class="free"><app-icon name="check" [size]="20" [stroke]="2.5" />{{ t.free }}</p>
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
                <div class="art" appTilt>
                    <span class="glow" aria-hidden="true"></span>
                    <div class="book">
                        <div class="spread">
                            <img
                                src="shots/ar/spread.webp"
                                srcset="shots/ar/spread-800.webp 800w, shots/ar/spread.webp 1400w"
                                sizes="(max-width: 900px) 92vw, 680px"
                                [alt]="t.imageAlt"
                                width="1400"
                                height="1000"
                                fetchpriority="high" />
                            <span class="fold" aria-hidden="true"></span>
                            <span class="shine" aria-hidden="true"></span>
                        </div>
                        <div class="spread-reflection" aria-hidden="true"><img src="shots/ar/spread-800.webp" alt="" width="800" height="572" /></div>
                    </div>
                    <app-device class="phone" [src]="'shots/' + lang + '/meaning.webp'" shot="meaning" [alt]="t.phoneAlt" [reflect]="false" />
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
        .free { align-self: flex-start; display: flex; align-items: center; gap: 8px; padding-block: 6px; padding-inline: 12px 16px; border: 1px solid rgb(223 161 49 / 0.55); border-radius: 999px; background: rgb(223 161 49 / 0.12); color: var(--gold-bright); font-size: 19px; font-weight: 700; line-height: 1.3; }
        .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 20px; margin-top: 8px; }
        .primary { display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 8px 28px; border-radius: 999px; background: var(--cream); color: var(--brand-deep); text-decoration: none; box-shadow: 0 8px 24px rgb(0 0 0 / 0.25); }
        .primary:hover { background: #fff; color: var(--brand-deep); }
        .label { display: flex; flex-direction: column; line-height: 1.15; }
        .label b { font-size: 22px; }
        .label small { color: var(--ink-muted); font-size: 15px; }
        .more { display: flex; align-items: center; min-height: 44px; color: var(--cream); font-size: 19px; text-underline-offset: 6px; }
        .more:hover { color: #fff; }

        /* Entrance: the text lines rise one after another, the book settles onto its tilt, the phone slides in. */
        .text > * { animation: rise 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
        .text > :nth-child(2) { animation-delay: 0.08s; }
        .text > :nth-child(3) { animation-delay: 0.16s; }
        .text > :nth-child(4) { animation-delay: 0.22s; }
        .text > :nth-child(5) { animation-delay: 0.28s; }
        .text > :nth-child(6) { animation-delay: 0.32s; }
        .text > :nth-child(7) { animation-delay: 0.38s; }
        .primary { position: relative; overflow: hidden; transition: transform 0.25s, box-shadow 0.25s; }
        .primary:hover { transform: translateY(-2px); box-shadow: 0 14px 32px rgb(0 0 0 / 0.32); }
        .primary::after { content: ''; position: absolute; inset: 0; background: linear-gradient(100deg, transparent 35%, rgb(255 255 255 / 0.7) 50%, transparent 65%) no-repeat; background-size: 200% 100%; animation: sheen 3.2s ease-in-out 1.4s infinite; pointer-events: none; }

        .art { --tilt-x: 0; --tilt-y: 0; position: relative; min-width: 0; padding-block: 24px 72px; perspective: 1600px; }
        .glow { position: absolute; inset: 0 -10% 10%; background: radial-gradient(closest-side, rgb(223 161 49 / 0.32), rgb(31 122 124 / 0.18) 55%, transparent); filter: blur(20px); pointer-events: none; }
        .book { position: relative; transform-style: preserve-3d; transform: rotateX(calc(16deg - var(--tilt-y) * 6deg)) rotateY(calc(-12deg + var(--tilt-x) * 8deg)) rotateZ(1.5deg); transition: transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1); animation: book-in 1.2s cubic-bezier(0.2, 0.7, 0.2, 1) 0.15s both; }
        .spread { position: relative; padding: 10px; border-radius: 10px; background: linear-gradient(180deg, #fffdf6, #efe7d2); box-shadow: 0 1px 0 rgb(255 255 255 / 0.6) inset, 0 30px 60px -12px rgb(0 0 0 / 0.55), 0 60px 90px -30px rgb(0 0 0 / 0.5), 0 0 0 1px rgb(0 0 0 / 0.1); }
        .spread img { width: 100%; border-radius: 4px; }
        /* The gutter where the two pages meet, and light across the paper. */
        .fold { position: absolute; top: 10px; bottom: 10px; left: 50%; width: 9%; transform: translateX(-50%); background: linear-gradient(90deg, transparent, rgb(60 40 10 / 0.16) 45%, rgb(60 40 10 / 0.26) 50%, rgb(60 40 10 / 0.16) 55%, transparent); pointer-events: none; }
        .shine { position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(115deg, transparent 35%, rgb(255 255 255 / 0.28) 47%, transparent 58%); background-size: 260% 100%; background-position: calc(70% - var(--tilt-x) * 30%) 0; mix-blend-mode: soft-light; transition: background-position 0.7s cubic-bezier(0.2, 0.7, 0.2, 1); pointer-events: none; }
        .spread-reflection { position: absolute; top: 100%; left: 10px; right: 10px; height: 38%; margin-top: 6px; overflow: hidden; opacity: 0.18; transform: scaleY(-1); transform-origin: top; -webkit-mask-image: linear-gradient(to top, #000, transparent 80%); mask-image: linear-gradient(to top, #000, transparent 80%); filter: blur(1.5px); }
        .spread-reflection img { width: 100%; transform: translateY(calc(-100% + 100cqh)); }
        .spread-reflection { container-type: size; }
        .phone { position: absolute; inset-inline-end: -8px; bottom: 28px; width: clamp(130px, 15vw, 190px); --ry: 22deg; --rx: 4deg; --rz: -3deg; animation: phone-in 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) 0.45s both, float 6s ease-in-out 1.6s infinite; }
        @keyframes book-in { from { opacity: 0; transform: rotateX(40deg) rotateY(-20deg) translateY(60px) scale(0.92); } }
        @keyframes phone-in { from { opacity: 0; translate: -40px 60px; } }

        @media (max-width: 900px) {
            .grid { grid-template-columns: minmax(0, 1fr); gap: 8px; }
            .text { padding-bottom: 24px; }
            .art { padding-block: 8px 48px; }
            .phone { inset-inline-end: 4px; bottom: 4px; width: 30vw; }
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
        return this.i18n.fill(t.hero.more, { platforms: this.i18n.list(names) });
    });
}
