import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { POSTS } from '../blog/posts';
import { I18nService } from '../i18n/i18n.service';
import { APPS, badge, shotSet, storeUrl } from '../shared/catalog';
import { HlComponent } from '../shared/hl.component';

/**
 * The main app leads: its icon and name are the page's headline (`editions.list.madina.name`), `hero.title`
 * is the tagline under it. Everything is centred over the two-page spread, which rises from the bottom
 * of the section and fades out.
 */
@Component({
    selector: 'app-hero',
    imports: [HlComponent, RouterLink],
    template: `
        @let t = i18n.t().hero;
        <section id="top" class="dark">
            <div class="wrap intro">
                <a class="news" [routerLink]="['/', i18n.lang(), 'blog', latest.slug]">
                    <span class="badge">{{ t.news.label }}</span>
                    <span class="text">{{ t.news.text }}</span>
                    <span class="arrow" aria-hidden="true">{{ i18n.dir() === 'rtl' ? '←' : '→' }}</span>
                </a>
                <div class="icon">
                    <img [src]="'editions/' + main.id + '-icon.webp'" alt="" width="128" height="128" fetchpriority="high" />
                </div>
                <h1>{{ i18n.t().editions.list[main.id].name }}</h1>
                <p class="tagline"><app-hl [text]="t.title" /></p>
                <div class="divider" aria-hidden="true"><i></i></div>
                <p class="sub">{{ t.subtitle }}</p>
                <div class="stores">
                    @for (p of storePlatforms; track p) {
                        @if (storeUrl(main, p, i18n.lang()); as url) {
                            <a [href]="url" rel="noopener">
                                <img [src]="badge(p, i18n.lang())" [alt]="i18n.t().downloads.links[p]" height="56" />
                            </a>
                        }
                    }
                    <!-- Mac, Windows and Linux: the main app's installers, drawn to match the store badges (as on its editions row). -->
                    @let d = i18n.t().downloads;
                    @if (main.urls.mac; as url) {
                        <a class="desktop" [href]="url" rel="noopener">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5V15H4zM6 6v7h12V6zM2 16.5h20v.5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" /></svg>
                            <span><small>{{ d.links.mac }}</small>{{ d.columns.mac }}</span>
                        </a>
                    }
                    @if (main.urls.windows; as url) {
                        <a class="desktop" [href]="url" rel="noopener" [title]="d.winNote">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.6 10.4 4.6v6.9H3zM11.4 4.4 21 3v8.5h-9.6zM3 12.5h7.4v6.9L3 18.4zM11.4 12.5H21V21l-9.6-1.4z" /></svg>
                            <span><small>{{ d.links.windows }}</small>{{ d.columns.windows }}</span>
                        </a>
                    }
                    <!-- Linux: Flathub once listed, then the .deb for Ubuntu (Wursha_QuranHolder specs/linux-desktop.md §6.2). -->
                    @if (main.urls.flathub; as url) {
                        <a class="desktop" [href]="url" rel="noopener">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7V6a5 5 0 0 1 10 0v1h3l-1 14H5L4 7zm2 0h6V6a3 3 0 0 0-6 0z" /></svg>
                            <span><small>{{ d.links.flathub }}</small>{{ d.columns.linux }}</span>
                        </a>
                    }
                    @if (main.urls.linux; as url) {
                        <a class="desktop" [href]="url" rel="noopener">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 3 6.5v11L12 22l9-4.5v-11zm0 2.2 6.6 3.3L12 10.8 5.4 7.5zM5 9.1l6 3v7.6l-6-3zm8 10.6v-7.6l6-3v7.6z" /></svg>
                            <span><small>{{ d.links.linux }}</small>{{ d.columns.ubuntu }}</span>
                        </a>
                    }
                </div>
                <p class="platforms">{{ t.platforms }}</p>
                <a class="btn btn--ghost choose" [routerLink]="[]" fragment="editions">{{ t.ctaSecondary }}</a>
            </div>
            <div class="wrap stage">
                <img
                    class="spread"
                    [src]="'shots/' + set() + '/spread.webp'"
                    [attr.srcset]="'shots/' + set() + '/spread-800.webp 800w, shots/' + set() + '/spread.webp 1400w'"
                    sizes="(max-width: 1000px) 92vw, 940px"
                    [alt]="t.imageAlt"
                    width="1400"
                    height="1114"
                    fetchpriority="high" />
            </div>
        </section>
    `,
    styles: `
        section { position: relative; overflow: hidden; padding-top: clamp(40px, 6vw, 80px); background: var(--dark-panel); color: #fff; }
        /* A soft gold glow behind the icon and name. */
        section::before { content: ''; position: absolute; inset-inline: 0; top: 0; height: 640px; background: radial-gradient(42% 60% at 50% 22%, rgb(217 174 95 / 0.16), transparent 70%); pointer-events: none; }
        .intro { position: relative; display: flex; flex-direction: column; align-items: center; text-align: center; }

        .news { display: inline-flex; align-items: center; gap: 10px; max-width: 100%; margin-bottom: clamp(32px, 4vw, 48px); padding-block: 6px; padding-inline: 6px 16px; border-radius: 20px; background: rgb(255 255 255 / 0.08); box-shadow: inset 0 0 0 1px rgb(217 174 95 / 0.55); color: #fff; font-size: 15px; line-height: 1.45; text-align: start; text-decoration: none; transition: background 0.15s; }
        .news:hover { background: rgb(255 255 255 / 0.14); }
        .badge { flex: none; padding: 3px 12px; border-radius: 999px; background: var(--gold); color: #1b1407; font-weight: 700; font-size: 13.5px; }
        .text { min-width: 0; }
        .arrow { flex: none; color: var(--gold); font-weight: 700; }

        .icon { padding: 6px; border-radius: 34px; background: linear-gradient(145deg, rgb(217 174 95 / 0.9), rgb(217 174 95 / 0.25)); box-shadow: 0 18px 48px rgb(0 0 0 / 0.4); }
        .icon img { display: block; width: clamp(96px, 10vw, 128px); height: auto; aspect-ratio: 1; border-radius: 28px; }

        h1 { margin-top: 22px; font-size: clamp(48px, 7.4vw, 92px); line-height: 1.1; }
        .tagline { max-width: 30ch; margin-top: 14px; font-size: clamp(24px, 3vw, 36px); font-weight: 600; line-height: var(--heading-leading); text-wrap: balance; }

        .divider { display: flex; align-items: center; gap: 10px; margin-top: 24px; color: var(--gold); }
        .divider::before, .divider::after { content: ''; width: 56px; height: 1px; background: currentColor; opacity: 0.7; }
        .divider i { width: 8px; height: 8px; background: currentColor; transform: rotate(45deg); }

        .sub { max-width: 52ch; margin-top: 22px; color: var(--on-dark-soft); font-size: 1.12em; }
        /* Official store badges, shown as given: same height, no recolouring. */
        .stores { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; margin-top: 34px; }
        .stores a { display: block; border-radius: 10px; transition: transform 0.15s, filter 0.15s; }
        .stores a:hover { transform: translateY(-2px); filter: drop-shadow(0 8px 18px rgb(0 0 0 / 0.35)); }
        .stores img { display: block; width: auto; height: 56px; }
        .stores .desktop { display: flex; align-items: center; gap: 10px; height: 56px; padding-inline: 14px 18px; border: 1px solid #a6a6a6; border-radius: 10px; background: #000; color: #fff; text-decoration: none; }
        .desktop svg { flex: none; width: 30px; height: 30px; fill: currentColor; }
        .desktop span { display: flex; flex-direction: column; font-size: 22px; font-weight: 600; line-height: 1.05; white-space: nowrap; text-align: start; }
        .desktop small { font-size: 12px; font-weight: 400; letter-spacing: 0.02em; }
        .platforms { margin-top: 18px; color: var(--on-dark-soft); font-size: 14px; }
        .choose { margin-top: 26px; }

        /* The spread rises from the bottom edge and fades into it. */
        .stage { position: relative; display: flex; justify-content: center; margin-top: clamp(40px, 6vw, 72px); height: clamp(220px, 40vw, 460px); overflow: hidden; -webkit-mask-image: linear-gradient(#000 55%, transparent); mask-image: linear-gradient(#000 55%, transparent); }
        .spread { width: min(100%, 940px); height: auto; align-self: flex-start; border-radius: 8px 8px 0 0; box-shadow: 0 -10px 60px rgb(0 0 0 / 0.35); }

        @media (max-width: 560px) {
            .news { font-size: 14px; }
            .stores img, .stores .desktop { height: 48px; }
            .desktop span { font-size: 19px; }
        }
        @media (prefers-reduced-motion: reduce) { .news, .stores a { transition: none; } }
    `,
})
export class HeroComponent {
    readonly i18n = inject(I18nService);
    readonly set = computed(() => shotSet(this.i18n.dir()));
    /** The announcement (`hero.news`) links to the newest post. */
    readonly latest = POSTS[0];
    readonly main = APPS[0];
    readonly storePlatforms = ['ios', 'android'] as const;
    readonly storeUrl = storeUrl;
    readonly badge = badge;
}
