import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { I18nService } from '../i18n/i18n.service';
import { IconComponent } from '../shared/icon.component';
import { LayoutComponent } from '../shared/layout.component';
import { PageHeadComponent } from '../shared/page-head.component';
import { SearchFieldComponent } from '../shared/search-field.component';
import { fold, initial } from './data';
import { RecitationTabsComponent } from './recitation-tabs.component';
import type { VerseRecitersPage } from './resolvers';
import { OTHER, matchesRiwaya, topRiwayat, type RiwayaFilter } from './riwaya-filter';

/** `/ar/recitations/verse/`: the verse-by-verse reciters, each with their recordings (title and riwaya). */
@Component({
    selector: 'app-verse-reciters',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [LayoutComponent, PageHeadComponent, SearchFieldComponent, RecitationTabsComponent, IconComponent],
    template: `
        @let t = i18n.t().catalogs;
        <app-layout>
            <app-page-head [crumbs]="page().crumbs" [title]="t.recitations.title" [lede]="i18n.fill(t.recitations.verseLede)">
                <app-recitation-tabs current="verse" />
                <app-search-field [label]="t.recitations.searchHint" [(query)]="query" />
            </app-page-head>
            <div class="chip-bar">
                <div class="wrap" role="group" [attr.aria-label]="t.recitations.kind">
                    <button type="button" class="chip" [attr.aria-pressed]="riwaya() === null" (click)="riwaya.set(null)">
                        {{ t.all }} · {{ page().catalog.reciters.length }}
                    </button>
                    @for (r of top(); track r.name) {
                        <button type="button" class="chip" [attr.aria-pressed]="riwaya() === r.name" (click)="riwaya.set(r.name)">{{ r.name }} · {{ r.count }}</button>
                    }
                    <button type="button" class="chip" [attr.aria-pressed]="riwaya() === other" (click)="riwaya.set(other)">{{ t.recitations.otherRiwayat }}</button>
                </div>
            </div>
            <div class="wrap">
                <div class="masonry">
                    @for (r of shown(); track r.name) {
                        <article class="card">
                            <div class="head">
                                <span class="initial" aria-hidden="true">{{ r.letter }}</span>
                                <h2>{{ r.name }}</h2>
                            </div>
                            <ul>
                                @for (rec of r.recordings; track $index) {
                                    <li>
                                        <span class="ic"><app-icon name="listen" [size]="18" [stroke]="1.8" /></span>
                                        <span class="rec">
                                            <span>{{ rec.title ?? t.recitations.verseByVerse }}</span>
                                            <span class="muted">{{ rec.rewaya }}</span>
                                        </span>
                                    </li>
                                }
                            </ul>
                        </article>
                    }
                </div>
                @if (!shown().length) {
                    <p class="empty" role="status">{{ i18n.fill(t.noResults, { q: query() }) }}</p>
                }
            </div>
        </app-layout>
    `,
    styles: `
        .masonry { padding-top: 36px; columns: 3 300px; column-gap: 14px; }
        article { display: flex; flex-direction: column; gap: 8px; margin-bottom: 14px; padding: 14px 18px 8px; break-inside: avoid; }
        .head { display: flex; align-items: center; gap: 12px; }
        h2 { font-size: 21px; line-height: 1.25; }
        ul { margin: 0; padding: 0; list-style: none; }
        li { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-top: 1px solid var(--line); }
        .ic { display: grid; place-items: center; flex-shrink: 0; width: 36px; height: 36px; border-radius: 999px; background: var(--brand-soft); color: var(--on-brand-soft); }
        .rec { display: flex; flex: 1; flex-direction: column; min-width: 0; font-size: 18px; line-height: 1.3; }
        .rec .muted { font-size: 16px; }
    `,
})
export class VerseRecitersComponent {
    readonly i18n = inject(I18nService);
    readonly page = input.required<VerseRecitersPage>();
    readonly query = signal('');
    readonly riwaya = signal<RiwayaFilter>(null);
    readonly other = OTHER;

    readonly top = computed(() => topRiwayat(this.page().catalog.reciters.map((r) => r.recordings.map((x) => x.rewaya))));

    readonly shown = computed(() => {
        const q = fold(this.query());
        const top = this.top().map((r) => r.name);
        return this.page()
            .catalog.reciters.filter((r) => matchesRiwaya(r.recordings.map((x) => x.rewaya), this.riwaya(), top))
            .filter((r) => !q || fold(`${r.name} ${r.recordings.map((x) => `${x.title ?? ''} ${x.rewaya}`).join(' ')}`).includes(q))
            .map((r) => ({ ...r, letter: initial(r.name) }));
    });
}
