import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { Crumb } from '../i18n/structured-data';
import { CrumbsComponent } from './crumbs.component';

/**
 * The deep teal head of a catalog list page: breadcrumb, title, lede, then whatever the page projects (its search
 * field, its tabs).
 */
@Component({
    selector: 'app-page-head',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CrumbsComponent],
    template: `
        <section class="on-deep lattice">
            <div class="wrap head">
                <app-crumbs [crumbs]="crumbs()" />
                <h1>{{ title() }}</h1>
                <p class="lede">{{ lede() }}</p>
                <ng-content />
            </div>
        </section>
    `,
    styles: `
        .head { display: flex; flex-direction: column; gap: 12px; padding-block: 32px 40px; }
        h1 { font-size: clamp(42px, 6vw, 56px); line-height: 1.05; }
        .lede { max-width: 720px; color: var(--cream-muted); font-size: clamp(19px, 2.2vw, 22px); }
    `,
})
export class PageHeadComponent {
    readonly crumbs = input.required<Crumb[]>();
    readonly title = input.required<string>();
    readonly lede = input.required<string>();
}
