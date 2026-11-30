import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { FooterComponent } from '../sections/footer.component';
import { HeaderComponent } from '../sections/header.component';

/** `404.html`: GitHub Pages shows it for any unknown address, in the language of the address (Arabic by default). */
@Component({
    selector: 'app-not-found',
    imports: [HeaderComponent, FooterComponent, RouterLink],
    template: `
        @let t = i18n.t().notFound;
        <app-header />
        <main class="wrap section not-found">
            <h1>{{ t.title }}</h1>
            <p class="lede">{{ t.text }}</p>
            <a class="btn btn--primary" [routerLink]="['/', i18n.lang()]">{{ t.home }}</a>
        </main>
        <app-footer />
    `,
    styles: `
        .not-found {
            min-height: 50vh;
            text-align: center;
        }
        .lede {
            margin-inline: auto;
        }
    `,
})
export class NotFoundComponent {
    protected readonly i18n = inject(I18nService);
}
