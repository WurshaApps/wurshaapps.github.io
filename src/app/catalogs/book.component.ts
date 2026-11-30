import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { CrumbsComponent } from '../shared/crumbs.component';
import { GetAppComponent } from '../shared/get-app.component';
import { LayoutComponent } from '../shared/layout.component';
import { fileSize, format, hijri, languageName } from './format';
import type { BookPage } from './resolvers';

/** `/ar/library/<column>/`: one book as the app's library shows it: cover, author, facts, a sample, the summary. */
@Component({
    selector: 'app-book',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, LayoutComponent, CrumbsComponent, GetAppComponent],
    template: `
        @let t = i18n.t().catalogs;
        @let b = page().book;
        @let lang = i18n.lang();
        <app-layout>
            <div class="on-deep"><div class="wrap crumb-band"><app-crumbs [crumbs]="page().crumbs" /></div></div>
            <div class="wrap detail">
                <div class="detail-aside">
                    <img class="cover" [src]="b.coverFull" [alt]="fmt(t.book.coverAlt, { title: b.title })" width="600" height="800" />
                    <app-get-app />
                </div>
                <div class="detail-main">
                    <div class="detail-title">
                        <span class="tag">{{ page().category.title }}</span>
                        <h1><bdi lang="ar">{{ b.title }}</bdi></h1>
                        @if (b.name) {
                            <p class="name">{{ b.name }}</p>
                        }
                        <p class="muted by"><bdi lang="ar">{{ b.author }}</bdi>@if (b.death) { · {{ t.book.died }} <bdi>{{ death(b.death) }}</bdi>}</p>
                    </div>
                    <div class="card facts">
                        @if (b.size) {
                            <div><strong>{{ size(b.size) }}</strong><span>{{ t.book.facts.download }}</span></div>
                        }
                        @if (b.coverage !== undefined) {
                            <div><strong>{{ coverage() }}</strong><span>{{ t.book.facts.coverage }}</span></div>
                        }
                        <div><strong>{{ language() }}</strong><span>{{ t.book.facts.language }}</span></div>
                        @if (b.rev) {
                            <div><strong>{{ b.rev }}</strong><span>{{ t.book.facts.rev }}</span></div>
                        }
                    </div>
                    @if (b.sample; as s) {
                        <section>
                            <h2>{{ t.book.sample }}</h2>
                            <figure class="card sample">
                                <figcaption lang="ar">{{ s.ref }}</figcaption>
                                <p [attr.lang]="b.language ?? 'ar'" [attr.dir]="rtl() ? 'rtl' : 'ltr'">{{ s.text }}</p>
                            </figure>
                        </section>
                    }
                    <section class="about">
                        <h2>{{ t.book.about }}</h2>
                        <p class="summary" lang="ar" dir="rtl">{{ b.summary }}</p>
                        @if (b.source) {
                            <p class="muted source">{{ fmt(t.book.source, { source: b.source }) }}</p>
                        }
                    </section>
                    @if (b.tags?.length) {
                        <section>
                            <h2>{{ t.book.tags }}</h2>
                            <ul class="tags">
                                @for (tag of b.tags; track tag) {
                                    <li class="chip">{{ tag }}</li>
                                }
                            </ul>
                        </section>
                    }
                    <section>
                        <h2>{{ t.book.where }}</h2>
                        <p class="where">{{ fmt(t.book.whereText, { tab: page().category.tab }) }}</p>
                    </section>
                </div>
            </div>
            @if (page().related.length) {
                <section class="wrap related" aria-labelledby="h-related">
                    <h2 class="sec" id="h-related">{{ fmt(t.book.related, { category: page().category.title }) }}</h2>
                    <div class="tiles">
                        @for (o of page().related; track o.column) {
                            <a class="tile" [routerLink]="['/', lang, 'library', o.column]">
                                <img class="cover" [src]="o.coverFull" alt="" width="300" height="400" loading="lazy" />
                                <b><bdi lang="ar">{{ o.title }}</bdi></b>
                                <span><bdi lang="ar">{{ o.author }}</bdi></span>
                            </a>
                        }
                    </div>
                </section>
            }
        </app-layout>
    `,
    styles: `
        .name { font-size: 24px; }
        .by { font-size: 21px; }
        .sample { display: flex; flex-direction: column; gap: 10px; margin: 0; padding: 22px 26px; border-inline-start: 4px solid var(--gold); }
        figcaption { color: var(--gold-ink); font-size: 17px; font-weight: 700; }
        .sample p { font-size: 23px; line-height: 1.75; }
        .about { max-width: 760px; }
        .summary { font-size: 21px; line-height: 1.75; }
        .source { font-size: 17px; overflow-wrap: anywhere; }
        .tags { display: flex; flex-wrap: wrap; gap: 10px; margin: 0; padding: 0; list-style: none; }
        .tags .chip { cursor: default; }
        .where { font-size: 20px; }
        .related { display: flex; flex-direction: column; gap: 24px; padding-top: 64px; }
    `,
})
export class BookComponent {
    readonly i18n = inject(I18nService);
    readonly page = input.required<BookPage>();
    readonly fmt = format;

    death(years: string) {
        return hijri(years, this.i18n.t().catalogs.book, this.i18n.comma());
    }

    readonly coverage = computed(() => {
        const c = this.page().book.coverage ?? 1;
        return c >= 0.995 ? this.i18n.t().catalogs.book.facts.full : `${Math.round(c * 100)}%`;
    });
    readonly language = computed(() => {
        const code = this.page().book.language;
        return code ? languageName(code, this.i18n.lang()) : this.i18n.t().catalogs.book.facts.arabic;
    });
    readonly rtl = computed(() => ['ar', 'fa', 'ur', 'ps'].includes(this.page().book.language ?? 'ar'));

    size(bytes: number) {
        return fileSize(bytes, this.i18n.t().catalogs.book);
    }
}
