import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { I18nService } from '../i18n/i18n.service';
import { LayoutComponent } from '../shared/layout.component';
import { PageHeadComponent } from '../shared/page-head.component';
import { SearchFieldComponent } from '../shared/search-field.component';
import { fold, initial } from './data';
import { format } from './format';
import { RecitationTabsComponent } from './recitation-tabs.component';
import type { TartilPage } from './resolvers';
import { OTHER, matchesRiwaya, topRiwayat, type RiwayaFilter } from './riwaya-filter';

/**
 * `/ar/recitations/`: the reciters of whole surahs (Tartil), by first letter, with their recordings. The site lists
 * them; listening is in the app.
 */
@Component({
    selector: 'app-tartil',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [LayoutComponent, PageHeadComponent, SearchFieldComponent, RecitationTabsComponent],
    template: `
        @let t = i18n.t().catalogs;
        <app-layout>
            <app-page-head [crumbs]="page().crumbs" [title]="t.recitations.title" [lede]="i18n.fill(t.recitations.lede)">
                <app-recitation-tabs current="tartil" />
                <app-search-field [label]="t.recitations.searchHint" [(query)]="query" />
            </app-page-head>
            <div class="chip-bar">
                <div class="wrap" role="group" [attr.aria-label]="t.recitations.kind">
                    <button type="button" class="chip" [attr.aria-pressed]="riwaya() === null" (click)="riwaya.set(null)">
                        {{ t.all }} · {{ reciters().length }}
                    </button>
                    @for (r of top(); track r.name) {
                        <button type="button" class="chip" [attr.aria-pressed]="riwaya() === r.name" (click)="riwaya.set(r.name)">{{ r.name }} · {{ r.count }}</button>
                    }
                    <button type="button" class="chip" [attr.aria-pressed]="riwaya() === other" (click)="riwaya.set(other)">{{ t.recitations.otherRiwayat }}</button>
                </div>
            </div>
            <div class="wrap letters">
                @for (g of groups(); track g.letter) {
                    <section [attr.aria-label]="fmt(t.recitations.letter, { letter: g.letter })">
                        <h2 aria-hidden="true">{{ g.letter }}</h2>
                        <ul>
                            @for (r of g.items; track r.id) {
                                <li class="card">
                                    <span class="initial" aria-hidden="true">{{ g.letter }}</span>
                                    <span class="who">
                                        <b>{{ r.name }}</b>
                                        <span class="muted">{{ r.line }}</span>
                                    </span>
                                </li>
                            }
                        </ul>
                    </section>
                } @empty {
                    <p class="empty" role="status">{{ i18n.fill(t.noResults, { q: query() }) }}</p>
                }
            </div>
        </app-layout>
    `,
    styles: `
        .letters { display: flex; flex-direction: column; gap: 28px; padding-block: 36px 0; }
        section { display: grid; grid-template-columns: 56px minmax(0, 1fr); gap: 16px; align-items: start; }
        h2 { padding-top: 14px; color: var(--gold-ink); font-size: 36px; line-height: 1; }
        ul { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none; }
        li { display: flex; align-items: center; gap: 12px; min-width: 0; padding: 12px 14px; }
        .who { display: flex; flex: 1; flex-direction: column; min-width: 0; }
        .who b { font-size: 20px; line-height: 1.25; }
        .who .muted { overflow: hidden; font-size: 16px; line-height: 1.3; text-overflow: ellipsis; white-space: nowrap; }
        @media (max-width: 960px) { ul { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 620px) {
            section { grid-template-columns: minmax(0, 1fr); gap: 8px; }
            h2 { padding-top: 0; font-size: 30px; }
            ul { grid-template-columns: minmax(0, 1fr); }
        }
    `,
})
export class TartilComponent {
    readonly i18n = inject(I18nService);
    readonly page = input.required<TartilPage>();
    readonly query = signal('');
    readonly riwaya = signal<RiwayaFilter>(null);
    readonly other = OTHER;
    readonly fmt = format;

    /** Each reciter with the riwayat of their recordings and a line naming the first recording. */
    readonly reciters = computed(() => {
        const { reciters, rewayas } = this.page().catalog;
        const more = this.i18n.t().catalogs.recitations.more;
        return reciters.map((r) => ({
            id: r.id,
            name: r.name,
            riwayat: r.moshafs.map((m) => rewayas[m.rewaya] ?? '').filter(Boolean),
            line: r.moshafs.length > 1 ? `${r.moshafs[0].name}${this.i18n.comma()}${format(more, { n: r.moshafs.length - 1 })}` : (r.moshafs[0]?.name ?? ''),
            search: fold(`${r.name} ${r.moshafs.map((m) => `${m.name} ${rewayas[m.rewaya] ?? ''}`).join(' ')}`),
        }));
    });

    readonly top = computed(() => topRiwayat(this.reciters().map((r) => r.riwayat)));

    readonly groups = computed(() => {
        const q = fold(this.query());
        const top = this.top().map((r) => r.name);
        const groups = new Map<string, ReturnType<typeof this.reciters>>();
        for (const r of this.reciters()) {
            if (q && !r.search.includes(q)) continue;
            if (!matchesRiwaya(r.riwayat, this.riwaya(), top)) continue;
            const letter = initial(r.name);
            groups.set(letter, [...(groups.get(letter) ?? []), r]);
        }
        return [...groups].map(([letter, items]) => ({ letter, items }));
    });
}
