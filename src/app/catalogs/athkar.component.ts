import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { LayoutComponent } from '../shared/layout.component';
import { PageHeadComponent } from '../shared/page-head.component';
import { SearchFieldComponent } from '../shared/search-field.component';
import { fold } from './data';
import type { AthkarPage } from './resolvers';

/** The chapters of the day and night that lead the page, by title. */
const DAILY = ['أذكار الصباح', 'أذكار المساء', 'أذكار النوم', 'أذكار الاستيقاظ من النوم', 'الأذكار بعد السلام من الصلاة', 'دعاء دخول المسجد'];

/** `/ar/athkar/`: the athkar chapters, the daily ones first, then all of them; the field searches titles and texts. */
@Component({
    selector: 'app-athkar',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, LayoutComponent, PageHeadComponent, SearchFieldComponent],
    template: `
        @let t = i18n.t().catalogs.athkar;
        @let lang = i18n.lang();
        <app-layout>
            <app-page-head [crumbs]="page().crumbs" [title]="t.title" [lede]="i18n.fill(t.lede)">
                <app-search-field [label]="t.searchHint" [(query)]="query" />
            </app-page-head>
            <div class="wrap catalog">
                @if (!query()) {
                    <section aria-labelledby="h-daily">
                        <h2 class="sec" id="h-daily">{{ t.daily }}</h2>
                        <div class="daily">
                            @for (c of daily(); track c.id) {
                                <a class="card" [routerLink]="['/', lang, 'athkar', c.id]">
                                    <b>{{ c.title }}</b>
                                    <span class="muted">{{ i18n.count('athkar', c.items.length) }}</span>
                                </a>
                            }
                        </div>
                    </section>
                }
                <section aria-labelledby="h-all">
                    <h2 class="sec" id="h-all">{{ t.all }} <small>{{ i18n.count('athkarChapters', shown().length) }}</small></h2>
                    @if (shown().length) {
                        <ol class="card list">
                            @for (c of shown(); track c.id) {
                                <li>
                                    <a [routerLink]="['/', lang, 'athkar', c.id]">
                                        <span class="n muted">{{ c.n }}</span>
                                        <span class="title">{{ c.title }}</span>
                                        <span class="muted">{{ c.items.length }}</span>
                                    </a>
                                </li>
                            }
                        </ol>
                    } @else {
                        <p class="empty" role="status">{{ i18n.fill(i18n.t().catalogs.noResults, { q: query() }) }}</p>
                    }
                </section>
            </div>
        </app-layout>
    `,
    styles: `
        .daily { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
        .daily a { display: flex; flex-direction: column; gap: 6px; padding: 22px; border-top: 4px solid var(--brand); }
        .daily b { font-size: 26px; line-height: 1.2; }
        .daily .muted { font-size: 18px; }
        .list { margin: 0; padding: 10px 18px; list-style: none; columns: 3 280px; column-gap: 28px; }
        .list li { break-inside: avoid; border-bottom: 1px solid var(--line); }
        .list a { display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 6px 12px; border-radius: 10px; color: var(--ink); text-decoration: none; }
        .list a:hover { background: var(--bg); }
        .n { flex-shrink: 0; width: 36px; font-size: 17px; text-align: center; }
        .title { flex: 1; font-size: 19px; line-height: 1.3; }
        .list .muted:last-child { font-size: 16px; }
        @media (max-width: 860px) { .daily { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 480px) { .daily { grid-template-columns: minmax(0, 1fr); } }
    `,
})
export class AthkarComponent {
    readonly i18n = inject(I18nService);
    readonly page = input.required<AthkarPage>();
    readonly query = signal('');

    readonly daily = computed(() => {
        const cats = this.page().catalog.categories;
        return DAILY.map((title) => cats.find((c) => c.title === title)).filter((c) => c !== undefined);
    });

    /** Every chapter with its number in the list; a search keeps the chapters whose title or texts contain it. */
    readonly shown = computed(() => {
        const q = fold(this.query());
        return this.page()
            .catalog.categories.map((c, i) => ({ ...c, n: i + 1 }))
            .filter((c) => !q || fold(c.title).includes(q) || c.items.some((i) => fold(i.text).includes(q)));
    });
}
