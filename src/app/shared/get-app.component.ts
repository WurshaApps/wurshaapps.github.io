import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { IconComponent } from './icon.component';

/**
 * The download button of every page but the home page: «تنزيل حامل القرآن» (or «اقرأه في حامل القرآن» on Mushaf, book
 * and chapter pages) over «مجاناً لجميع الأجهزة» (`hero.download.any.sub`), a link to the home page's download section,
 * where the visitor picks their device. The site does not open the app at a book or a Mushaf: that needs deep links
 * the apps don't have. Drawn like the hero's button (icon, two lines, shadow, lift on hover, a passing sheen): cream on
 * the deep teal heads (`.on-deep`), teal on paper.
 */
@Component({
    selector: 'app-get-app',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, IconComponent],
    template: `
        @let t = i18n.t();
        <a class="cta" [routerLink]="['/', i18n.lang()]" fragment="download">
            <app-icon name="download" [size]="26" [stroke]="2" />
            <span class="label">
                <b>{{ label() ?? t.catalogs.getApp }}</b>
                <small>{{ t.hero.download.any.sub }}</small>
            </span>
        </a>
    `,
    styles: `
        :host { display: flex; flex-direction: column; }
        .cta {
            position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px;
            padding-block: 8px; padding-inline: 24px 28px; border-radius: 999px;
            background: var(--brand); color: var(--on-brand); text-decoration: none;
            box-shadow: 0 8px 22px rgb(13 72 74 / 0.28);
            transition: transform 0.25s, box-shadow 0.25s, background-color 0.25s;
        }
        .cta:hover { background: var(--on-brand-soft); color: var(--on-brand); transform: translateY(-2px); box-shadow: 0 14px 30px rgb(13 72 74 / 0.34); }
        .cta::after {
            content: ''; position: absolute; inset: 0; pointer-events: none;
            background: linear-gradient(100deg, transparent 35%, rgb(255 255 255 / 0.35) 50%, transparent 65%) no-repeat;
            background-size: 200% 100%; animation: sheen 3.2s ease-in-out 1.4s infinite;
        }
        .label { display: flex; flex-direction: column; min-width: 0; line-height: 1.15; }
        .label b { font-size: 22px; }
        .label small { opacity: 0.78; font-size: 15px; }
        :host-context(.on-deep) .cta { background: var(--cream); color: var(--brand-deep); box-shadow: 0 8px 24px rgb(0 0 0 / 0.25); }
        :host-context(.on-deep) .cta:hover { background: #fff; color: var(--brand-deep); box-shadow: 0 14px 32px rgb(0 0 0 / 0.32); }
        :host-context(.on-deep) .cta::after { background-image: linear-gradient(100deg, transparent 35%, rgb(255 255 255 / 0.7) 50%, transparent 65%); }
        :host-context(.on-deep) .label small { opacity: 1; color: var(--ink-muted); }
    `,
})
export class GetAppComponent {
    readonly i18n = inject(I18nService);
    readonly label = input<string>();
}
