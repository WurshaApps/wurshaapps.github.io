import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';

/**
 * «تنزيل التطبيق»: a link to the home page's download section, where the visitor picks their device. The site does not
 * open the app at a book or a Mushaf: that needs deep links the apps don't have, so the fine print under the button
 * (`catalogs.getAppNote`) says where the link goes.
 */
@Component({
    selector: 'app-get-app',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink],
    template: `
        @let t = i18n.t().catalogs;
        <a class="btn btn--brand" [routerLink]="['/', i18n.lang()]" fragment="download">{{ label() ?? t.getApp }}</a>
        <p class="muted">{{ t.getAppNote }}</p>
    `,
    styles: `
        :host { display: flex; flex-direction: column; gap: 10px; }
        .btn { min-height: 56px; font-size: 21px; }
        p { max-width: 30ch; margin-inline: auto; font-size: 15px; line-height: 1.5; text-align: center; }
        :host-context(.on-deep) p { color: rgb(246 241 228 / 0.78); }
    `,
})
export class GetAppComponent {
    readonly i18n = inject(I18nService);
    readonly label = input<string>();
}
