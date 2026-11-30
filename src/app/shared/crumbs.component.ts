import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import type { Crumb } from '../i18n/structured-data';
import { sitePath } from './site-path';

/** A catalog page's breadcrumb, the same steps as its `BreadcrumbList` JSON-LD; the last step is the page itself. */
@Component({
    selector: 'app-crumbs',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink],
    template: `
        <nav class="crumbs" [attr.aria-label]="i18n.t().catalogs.breadcrumb">
            <ol>
                @for (c of crumbs(); track c.path; let last = $last) {
                    <li>
                        @if (last) {
                            <span aria-current="page">{{ c.name }}</span>
                        } @else {
                            <a [routerLink]="link(c.path)">{{ c.name }}</a>
                            <span class="sep" aria-hidden="true">‹</span>
                        }
                    </li>
                }
            </ol>
        </nav>
    `,
    styles: `
        ol { display: flex; flex-wrap: wrap; gap: 4px 8px; margin: 0; padding: 0; list-style: none; font-size: 17px; color: var(--cream-muted); }
        li { display: flex; gap: 8px; align-items: center; min-width: 0; }
        a { display: inline-flex; align-items: center; min-height: 32px; color: var(--cream-muted); }
        a:hover { color: var(--cream); }
        [aria-current] { color: var(--cream); overflow-wrap: anywhere; }
    `,
})
export class CrumbsComponent {
    readonly i18n = inject(I18nService);
    readonly crumbs = input.required<Crumb[]>();
    link(path: string) {
        return sitePath(this.i18n.lang(), path);
    }
}
