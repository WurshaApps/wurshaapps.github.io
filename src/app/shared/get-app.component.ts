import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';

/**
 * «تنزيل حامل القرآن» (or «اقرأه في حامل القرآن» on Mushaf, book and chapter pages): a link to the home page's download section, where the visitor picks their device. The site does not
 * open the app at a book or a Mushaf: that needs deep links the apps don't have.
 */
@Component({
    selector: 'app-get-app',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink],
    template: `
        @let t = i18n.t().catalogs;
        <a class="btn btn--brand" [routerLink]="['/', i18n.lang()]" fragment="download">{{ label() ?? t.getApp }}</a>
    `,
    styles: `
        :host { display: flex; flex-direction: column; }
        .btn { min-height: 56px; font-size: 21px; }
    `,
})
export class GetAppComponent {
    readonly i18n = inject(I18nService);
    readonly label = input<string>();
}
