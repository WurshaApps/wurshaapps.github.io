import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';

/** The two kinds of recitation, as two links styled as a segmented control: whole surahs, verse by verse. */
@Component({
    selector: 'app-recitation-tabs',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink],
    template: `
        @let t = i18n.t().catalogs.recitations;
        <nav class="seg" [attr.aria-label]="t.kind">
            <a [routerLink]="['/', i18n.lang(), 'recitations']" [attr.aria-current]="current() === 'tartil' ? 'page' : null">{{ t.tartil }}</a>
            <a [routerLink]="['/', i18n.lang(), 'recitations', 'verse']" [attr.aria-current]="current() === 'verse' ? 'page' : null">{{ t.verse }}</a>
        </nav>
    `,
    styles: `
        :host { align-self: flex-start; max-width: 100%; }
        .seg { display: flex; gap: 4px; margin-top: 8px; padding: 4px; border-radius: 999px; background: rgb(246 241 228 / 0.12); }
        a { display: flex; align-items: center; min-height: 44px; padding: 0 22px; border-radius: 999px; color: var(--cream); font-size: 20px; font-weight: 600; text-decoration: none; }
        a:hover { background: rgb(246 241 228 / 0.08); color: var(--cream); }
        a[aria-current] { background: var(--cream); color: var(--brand-deep); }
    `,
})
export class RecitationTabsComponent {
    readonly i18n = inject(I18nService);
    readonly current = input.required<'tartil' | 'verse'>();
}
