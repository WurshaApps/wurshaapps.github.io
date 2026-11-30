import { LangPickerComponent } from '../shared/lang-picker.component';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { DEVICE_PLATFORMS, downloadUrl } from '../shared/download';
import { NAV } from './header.component';

@Component({
    selector: 'app-footer',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, LangPickerComponent],
    template: `
        @let t = i18n.t();
        @let lang = i18n.lang();
        <footer class="on-deep">
            <div class="wrap inner">
                <div class="cols">
                    <div class="brand">
                        <p class="name"><img src="wursha-logo.png" alt="" width="44" height="44" loading="lazy" />{{ t.brand }}</p>
                        <p class="about">{{ t.footer.about }}</p>
                    </div>
                    <nav [attr.aria-labelledby]="'f-download'">
                        <h2 id="f-download">{{ t.footer.columns.download }}</h2>
                        @for (p of platforms; track p) {
                            @if (url(p); as href) {
                                <a [href]="href" rel="noopener">{{ t.download.platforms[p] }}</a>
                            }
                        }
                    </nav>
                    <nav [attr.aria-labelledby]="'f-sections'">
                        <h2 id="f-sections">{{ t.footer.columns.sections }}</h2>
                        @for (item of nav; track item.key) {
                            @if (item.key !== 'blog') {
                                <a [routerLink]="['/', lang, item.key]">{{ t.nav[item.key] }}</a>
                            }
                        }
                    </nav>
                    <nav [attr.aria-labelledby]="'f-about'">
                        <h2 id="f-about">{{ t.footer.columns.about }}</h2>
                        <a [routerLink]="['/', lang, 'blog']">{{ t.nav.blog }}</a>
                        <a [routerLink]="['/', lang, 'privacy']">{{ t.footer.privacy }}</a>
                        <a [routerLink]="['/', lang, 'license']">{{ t.footer.license }}</a>
                    </nav>
                </div>
                <nav class="langs" [attr.aria-label]="t.nav.language">
                    <app-lang-picker />
                </nav>
                <p class="rights">
                    <span>{{ t.footer.rights }}</span>
                    <span>{{ t.download.subtitle }}</span>
                </p>
            </div>
        </footer>
    `,
    styles: `
        footer { margin-top: 72px; }
        .inner { display: flex; flex-direction: column; gap: 40px; padding-block: 56px calc(32px + env(safe-area-inset-bottom, 0px)); }
        .cols { display: grid; grid-template-columns: minmax(0, 1.4fr) repeat(3, minmax(0, 1fr)); gap: 32px; }
        .langs { margin-inline: -12px; padding-top: 24px; border-top: 1px solid rgb(246 241 228 / 0.12); }
        .brand { display: flex; flex-direction: column; gap: 12px; }
        .name { display: flex; align-items: center; gap: 12px; font-size: 28px; font-weight: 700; }
        .name img { width: 44px; height: 44px; border-radius: 11px; }
        .about { max-width: 320px; color: var(--cream-muted); font-size: 18px; }
        nav { display: flex; flex-direction: column; }
        h2 { margin-bottom: 6px; color: var(--cream-muted); font-size: 18px; font-weight: 600; }
        nav a { display: flex; align-items: center; min-height: 44px; color: var(--cream); font-size: 19px; text-decoration: none; }
        nav a:hover { color: #fff; text-decoration: underline; text-underline-offset: 5px; }
        .rights { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 16px; padding-top: 20px; border-top: 1px solid rgb(246 241 228 / 0.15); color: var(--cream-muted); font-size: 16px; }
        @media (max-width: 860px) {
            .cols { grid-template-columns: repeat(2, minmax(0, 1fr)); }
            .brand { grid-column: 1 / -1; }
        }
        @media (max-width: 420px) {
            .cols { grid-template-columns: minmax(0, 1fr); }
        }
    `,
})
export class FooterComponent {
    readonly i18n = inject(I18nService);
    readonly nav = NAV;
    readonly platforms = DEVICE_PLATFORMS;
    url(p: (typeof DEVICE_PLATFORMS)[number]) {
        return downloadUrl(p, this.i18n.lang());
    }
}
