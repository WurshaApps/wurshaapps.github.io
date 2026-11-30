import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, viewChild } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { DEVICE_PLATFORMS, DeviceService, downloadUrl } from '../shared/download';
import { IconComponent, type IconName } from '../shared/icon.component';
import { LangPickerComponent } from '../shared/lang-picker.component';

/** The site's sections, in the header, the mobile menu and the footer. */
export const NAV: { key: 'mushafs' | 'library' | 'recitations' | 'athkar' | 'radio' | 'blog'; icon: IconName }[] = [
    { key: 'mushafs', icon: 'mushaf' },
    { key: 'library', icon: 'library' },
    { key: 'recitations', icon: 'listen' },
    { key: 'athkar', icon: 'athkar' },
    { key: 'radio', icon: 'radio' },
    { key: 'blog', icon: 'blog' },
];

/**
 * The sticky deep teal bar: the logo (home), the sections, and «تنزيل التطبيق». Below 900px the sections move into a
 * bottom sheet (a modal `<dialog>`: focus stays in it and Escape closes it).
 */
@Component({
    selector: 'app-header',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, RouterLinkActive, IconComponent, LangPickerComponent],
    template: `
        @let t = i18n.t();
        @let lang = i18n.lang();
        <header class="on-deep">
            <div class="wrap bar">
                <a class="logo" [routerLink]="['/', lang]">
                    <img src="wursha-logo.png" alt="" width="40" height="40" />
                    <span>{{ t.brand }}</span>
                </a>
                <nav class="links" [attr.aria-label]="t.nav.label">
                    <a [routerLink]="['/', lang]" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }" ariaCurrentWhenActive="page">{{ t.nav.home }}</a>
                    @for (item of nav; track item.key) {
                        <a [routerLink]="['/', lang, item.key]" routerLinkActive="on" ariaCurrentWhenActive="page">{{ t.nav[item.key] }}</a>
                    }
                </nav>
                <app-lang-picker class="langs" variant="menu" />
                <a class="btn btn--cream get" [routerLink]="['/', lang]" fragment="download">{{ t.nav.download }}</a>
                <button type="button" class="menu-button" [attr.aria-label]="t.nav.menu" aria-haspopup="dialog" (click)="open()">
                    <app-icon name="menu" [size]="26" [stroke]="2" />
                </button>
            </div>
        </header>

        <!-- A click on the backdrop closes the sheet; the keyboard closes it with Escape (native to a modal dialog). -->
        <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -->
        <dialog #menu class="sheet" [attr.aria-label]="t.nav.menu" (click)="backdrop($event)">
            <div class="sheet-head">
                <h2>{{ t.nav.menu }}</h2>
                <button type="button" class="close" [attr.aria-label]="t.nav.close" (click)="close()">
                    <app-icon name="close" [size]="20" [stroke]="2" />
                </button>
            </div>
            <nav [attr.aria-label]="t.nav.label">
                <a [routerLink]="['/', lang]" (click)="close()">
                    <span class="ic"><img src="wursha-logo.png" alt="" width="24" height="24" /></span>{{ t.nav.home }}
                </a>
                @for (item of nav; track item.key) {
                    <a [routerLink]="['/', lang, item.key]" routerLinkActive="on" ariaCurrentWhenActive="page" (click)="close()">
                        <span class="ic"><app-icon [name]="item.icon" [size]="22" /></span>{{ t.nav[item.key] }}
                    </a>
                }
            </nav>
            <div class="sheet-langs">
                <h3>{{ t.nav.language }}</h3>
                <app-lang-picker (click)="close()" />
            </div>
            <div class="sheet-foot">
                @if (deviceLink(); as d) {
                    <a class="btn btn--brand" [href]="d.url" rel="noopener">{{ d.title }}</a>
                } @else {
                    <a class="btn btn--brand" [routerLink]="['/', lang]" fragment="download" (click)="close()">{{ t.nav.download }}</a>
                }
                <a class="more" [routerLink]="['/', lang]" fragment="download" (click)="close()">{{ more() }}</a>
            </div>
        </dialog>
    `,
    styles: `
        :host { position: sticky; top: 0; z-index: 20; display: block; }
        header { border-bottom: 1px solid rgb(246 241 228 / 0.12); }
        .bar { display: flex; align-items: center; gap: 24px; height: var(--header); }
        .logo { display: flex; align-items: center; gap: 12px; color: var(--cream); font-size: 26px; font-weight: 700; text-decoration: none; }
        .logo:hover { color: #fff; }
        .logo img { width: 40px; height: 40px; border-radius: 10px; }
        .links { display: flex; flex: 1; gap: 2px; }
        .links a { display: flex; align-items: center; min-height: 44px; padding: 0 14px; border-radius: 999px; color: var(--cream-muted); font-size: 20px; font-weight: 500; text-decoration: none; white-space: nowrap; }
        .links a:hover { color: var(--cream); }
        .links a.on { background: rgb(246 241 228 / 0.1); color: var(--cream); }
        .get { min-height: 44px; padding: 0 22px; white-space: nowrap; }
        .menu-button { display: none; place-items: center; width: 44px; height: 44px; margin-inline-start: auto; border: 0; border-radius: 999px; background: rgb(246 241 228 / 0.1); color: var(--cream); cursor: pointer; }

        @media (max-width: 1080px) {
            .links a { padding: 0 10px; font-size: 19px; }
        }
        @media (max-width: 960px) {
            .links, .get, .langs { display: none; }
            .menu-button { display: grid; }
            .logo { font-size: 24px; }
        }

        .sheet { position: fixed; inset: auto 0 0; width: 100%; max-width: 560px; max-height: calc(100dvh - 40px); margin: 0 auto; padding: 0 0 env(safe-area-inset-bottom, 0px); border: 0; border-radius: 22px 22px 0 0; background: var(--surface); color: var(--ink); box-shadow: 0 -8px 24px rgb(13 72 74 / 0.14); overflow: auto; }
        .sheet::backdrop { background: rgb(6 20 21 / 0.45); }
        .sheet-head { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px 8px 12px; }
        .sheet-head h2 { font-size: 26px; }
        .close { display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 999px; background: var(--surface-2); color: var(--ink); cursor: pointer; }
        .sheet nav { display: flex; flex-direction: column; padding: 0 8px 12px; }
        .sheet nav a { display: flex; align-items: center; gap: 14px; min-height: 56px; padding: 0 12px; border-radius: 12px; color: var(--ink); font-size: 22px; font-weight: 600; text-decoration: none; }
        .sheet nav a:hover, .sheet nav a.on { background: var(--bg); }
        .ic { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 10px; background: var(--brand-soft); color: var(--on-brand-soft); }
        .ic img { border-radius: 6px; }
        .sheet-langs { display: flex; flex-direction: column; gap: 10px; padding: 4px 20px 18px; }
        .sheet-langs h3 { color: var(--muted); font-size: 17px; font-weight: 600; }
        .sheet-foot { display: flex; flex-direction: column; gap: 6px; padding: 20px 20px 28px; background: var(--bg); }
        .sheet-foot .btn { min-height: 56px; font-size: 21px; }
        .more { display: flex; align-items: center; justify-content: center; min-height: 44px; font-size: 18px; text-align: center; }
    `,
})
export class HeaderComponent {
    readonly i18n = inject(I18nService);
    private readonly device = inject(DeviceService);
    readonly nav = NAV;
    private readonly menu = viewChild.required<ElementRef<HTMLDialogElement>>('menu');

    /** The sheet's primary button once the device is known: «تنزيل لأندرويد», straight to the store. */
    readonly deviceLink = computed(() => {
        const platform = this.device.platform();
        const url = platform && downloadUrl(platform, this.i18n.lang());
        return platform && url ? { url, title: this.i18n.t().hero.download[platform].title } : null;
    });

    /** «ومتوفر لآيفون وماك…»: the platforms other than the visitor's, as under the hero's button. */
    readonly more = computed(() => {
        const t = this.i18n.t();
        const platform = this.device.platform();
        const names = DEVICE_PLATFORMS.filter((p) => p !== platform).map((p) => t.download.platforms[p]);
        return this.i18n.fill(t.hero.more, { platforms: this.i18n.list(names) });
    });

    open() {
        this.menu().nativeElement.showModal();
    }
    close() {
        this.menu().nativeElement.close();
    }
    /** A click on the backdrop lands on the dialog element itself. */
    backdrop(event: MouseEvent) {
        if (event.target === this.menu().nativeElement) this.close();
    }

}
