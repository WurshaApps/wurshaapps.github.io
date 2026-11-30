import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { DeviceService, downloadUrl } from './download';

/**
 * «اقرأه في حامل القرآن»: the app's download on the visitor's device, or the home page's download section until the
 * device is known. The site does not open the app at a book or a Mushaf: that needs deep links the apps don't have.
 */
@Component({
    selector: 'app-get-app',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink],
    template: `
        @let t = i18n.t().catalogs;
        @if (url(); as href) {
            <a class="btn btn--brand" [href]="href" rel="noopener">{{ label() ?? t.getApp }}</a>
        } @else {
            <a class="btn btn--brand" [routerLink]="['/', i18n.lang()]" fragment="download">{{ label() ?? t.getApp }}</a>
        }
        @if (note()) {
            <p class="muted">{{ t.getAppNote }}</p>
        }
    `,
    styles: `
        :host { display: flex; flex-direction: column; gap: 10px; }
        .btn { min-height: 56px; font-size: 21px; }
        p { font-size: 16px; text-align: center; }
    `,
})
export class GetAppComponent {
    readonly i18n = inject(I18nService);
    private readonly device = inject(DeviceService);
    readonly label = input<string>();
    readonly note = input(true);
    readonly url = computed(() => {
        const platform = this.device.platform();
        return platform ? downloadUrl(platform, this.i18n.lang()) : undefined;
    });
}
