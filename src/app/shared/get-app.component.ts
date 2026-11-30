import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { DeviceService, downloadUrl, type DevicePlatform } from './download';

/**
 * «اقرأه في حامل القرآن»: the app's download on the visitor's device, or the home page's download section until the
 * device is known. The site does not open the app at a book or a Mushaf: that needs deep links the apps don't have, so
 * the fine print under the button (`catalogs.getAppNote`) says where the link goes on this device.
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
        <p class="muted">{{ t.getAppNote[target()] }}</p>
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
    private readonly device = inject(DeviceService);
    readonly label = input<string>();
    readonly url = computed(() => {
        const platform = this.device.platform();
        return platform ? downloadUrl(platform, this.i18n.lang()) : undefined;
    });
    /** Where the link goes: the download section (`any`), a store, an installer, or Flathub. */
    readonly target = computed((): DevicePlatform | 'any' | 'flathub' => {
        const platform = this.device.platform();
        if (!platform || !this.url()) return 'any';
        return platform === 'linux' && this.url()!.includes('flathub.org') ? 'flathub' : platform;
    });
}
