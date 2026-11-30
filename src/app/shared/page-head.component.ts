import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import type { Crumb } from '../i18n/structured-data';
import { CrumbsComponent } from './crumbs.component';
import { GetAppComponent } from './get-app.component';

/**
 * The deep teal head of a catalog list page: breadcrumb, title, lede, the app's download button (`app-get-app`), then
 * whatever the page projects (its search field), and an optional link after the lede (`more`).
 */
@Component({
    selector: 'app-page-head',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CrumbsComponent, RouterLink, GetAppComponent],
    template: `
        <section class="on-deep lattice">
            <div class="wrap head">
                <app-crumbs [crumbs]="crumbs()" />
                <h1>{{ title() }}</h1>
                <p class="lede">
                    {{ lede() }}
                    @if (more(); as m) {
                        <a class="more" [routerLink]="m.link">{{ m.text }}&nbsp;{{ i18n.dir() === 'rtl' ? '←' : '→' }}</a>
                    }
                </p>
                <app-get-app class="cta" [label]="i18n.t().download.title" />
                <ng-content />
            </div>
        </section>
    `,
    styles: `
        .head { display: flex; flex-direction: column; gap: 12px; padding-block: 32px 40px; }
        h1 { font-size: clamp(42px, 6vw, 56px); line-height: 1.05; }
        .lede { max-width: 720px; color: var(--cream-muted); font-size: clamp(19px, 2.2vw, 22px); }
        .cta { align-self: flex-start; margin-block: 4px 8px; }
        .more { color: var(--cream); font-weight: 600; text-underline-offset: 0.25em; white-space: nowrap; }
        .more:hover { color: #fff; }
    `,
})
export class PageHeadComponent {
    readonly crumbs = input.required<Crumb[]>();
    readonly title = input.required<string>();
    readonly i18n = inject(I18nService);
    readonly lede = input.required<string>();
    /** A link after the lede: another page of the same catalog. */
    readonly more = input<{ text: string; link: unknown[] }>();
}
