import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { LayoutComponent } from '../shared/layout.component';
import { PageHeadComponent } from '../shared/page-head.component';
import { SearchFieldComponent } from '../shared/search-field.component';
import { fold, type Book } from './data';
import { hijri } from './format';
import type { LibraryPage } from './resolvers';

/**
 * `/ar/library/`: every book of the library with its cover, by category. The chips show one category, the field
 * searches titles and authors; the prerendered page lists every book.
 */
@Component({
    selector: 'app-library-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, LayoutComponent, PageHeadComponent, SearchFieldComponent],
    template: `
        @let t = i18n.t().catalogs;
        @let lang = i18n.lang();
        <app-layout>
            <app-page-head [crumbs]="page().crumbs" [title]="t.library.title" [lede]="i18n.fill(t.library.lede)">
                <app-search-field [label]="t.library.searchHint" [(query)]="query" />
            </app-page-head>
            <div class="chip-bar">
                <div class="wrap" role="group" [attr.aria-label]="t.library.title">
                    <button type="button" class="chip" [attr.aria-pressed]="category() === null" (click)="category.set(null)">
                        {{ t.all }} · {{ page().catalog.books.length }}
                    </button>
                    @for (c of page().catalog.categories; track c.key) {
                        <button type="button" class="chip" [attr.aria-pressed]="category() === c.key" (click)="category.set(c.key)">
                            {{ c.title }} · {{ counts()[c.key] }}
                        </button>
                    }
                </div>
            </div>
            <div class="wrap catalog">
                @for (g of groups(); track g.key) {
                    <section [id]="'c-' + g.key" [attr.aria-labelledby]="'h-' + g.key">
                        <h2 class="sec" [id]="'h-' + g.key">{{ g.title }} <small>{{ i18n.count('books', g.books.length) }}</small></h2>
                        <div class="tiles">
                            @for (b of g.books; track b.column) {
                                <a class="tile" [routerLink]="['/', lang, 'library', b.column]">
                                    <img class="cover" [src]="b.coverFull" alt="" width="300" height="400" loading="lazy" />
                                    <b><bdi lang="ar">{{ b.title }}</bdi></b>
                                    <span><bdi lang="ar">{{ b.author }}</bdi>@if (b.death) { · {{ t.book.died }} <bdi>{{ death(b.death) }}</bdi>}</span>
                                </a>
                            }
                        </div>
                    </section>
                } @empty {
                    <p class="empty" role="status">{{ i18n.fill(t.noResults, { q: query() }) }}</p>
                }
            </div>
        </app-layout>
    `,
})
export class LibraryPageComponent {
    readonly i18n = inject(I18nService);

    death(years: string) {
        return hijri(years, this.i18n.t().catalogs.book, this.i18n.comma());
    }
    readonly page = input.required<LibraryPage>();
    readonly query = signal('');
    readonly category = signal<string | null>(null);

    readonly counts = computed(() => {
        const counts: Record<string, number> = {};
        for (const b of this.page().catalog.books) counts[b.category] = (counts[b.category] ?? 0) + 1;
        return counts;
    });

    readonly groups = computed(() => {
        const { categories, books } = this.page().catalog;
        const q = fold(this.query());
        const match = (b: Book) => !q || fold(`${b.title} ${b.name ?? ''} ${b.author} ${(b.tags ?? []).join(' ')}`).includes(q);
        return categories
            .filter((c) => this.category() === null || this.category() === c.key)
            .map((c) => ({ ...c, books: books.filter((b) => b.category === c.key && match(b)) }))
            .filter((g) => g.books.length);
    });
}
