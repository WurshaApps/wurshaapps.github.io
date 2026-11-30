import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { LayoutComponent } from '../shared/layout.component';

/** `404.html`: GitHub Pages shows it for any unknown address, in the language of the address (Arabic by default). */
@Component({
    selector: 'app-not-found',
    imports: [LayoutComponent, RouterLink],
    template: `
        @let t = i18n.t().notFound;
        <app-layout>
            <div class="wrap not-found">
                <h1>{{ t.title }}</h1>
                <p class="muted">{{ t.text }}</p>
                <a class="btn btn--brand" [routerLink]="['/', i18n.lang()]">{{ t.home }}</a>
            </div>
        </app-layout>
    `,
    styles: `
        .not-found { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; min-height: 50vh; padding-block: 72px; text-align: center; }
        h1 { font-size: clamp(38px, 5vw, 50px); }
        .muted { font-size: 21px; }
    `,
})
export class NotFoundComponent {
    protected readonly i18n = inject(I18nService);
}
