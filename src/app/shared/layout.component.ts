import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { FooterComponent } from '../sections/footer.component';
import { HeaderComponent } from '../sections/header.component';

/** Every page's frame: the skip link, the sticky header, the page's `<main>`, the footer. */
@Component({
    selector: 'app-layout',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, HeaderComponent, FooterComponent],
    template: `
        <a class="skip-link" [routerLink]="[]" fragment="main">{{ i18n.t().nav.skip }}</a>
        <app-header />
        <main id="main" tabindex="-1"><ng-content /></main>
        <app-footer />
    `,
    styles: `
        :host { display: flex; flex-direction: column; min-height: 100dvh; }
        main { flex: 1; outline: none; }
    `,
})
export class LayoutComponent {
    readonly i18n = inject(I18nService);
}
