import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { I18nService } from '../i18n/i18n.service';
import { LayoutComponent } from '../shared/layout.component';
import { PageHeadComponent } from '../shared/page-head.component';
import { SearchFieldComponent } from '../shared/search-field.component';
import { fold, initial } from './data';
import { format } from './format';
import type { RecitationsPage } from './resolvers';
import { OTHER, matchesRiwaya, topRiwayat, type RiwayaFilter } from './riwaya-filter';

/**
 * `/<lang>/recitations/`: every reciter of the app once, by first letter: whole surahs (Tartil), verse by verse, or
 * both (localize.recitations joins them), each with every recording: its riwaya and style (مرتل، مجود، معلم…). Filters by
 * riwaya and search. The site lists them; listening is in the app.
 */
@Component({
    selector: 'app-recitations',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [LayoutComponent, PageHeadComponent, SearchFieldComponent],
    template: `
        @let t = i18n.t().catalogs;
        <app-layout>
            <app-page-head [crumbs]="page().crumbs" [title]="t.recitations.title" [lede]="i18n.fill(t.recitations.lede)">
                <app-search-field [label]="t.recitations.searchHint" [(query)]="query" />
            </app-page-head>
            <div class="chip-bar">
                <div class="wrap" role="group" [attr.aria-label]="t.mushaf.info.riwaya">
                    <button type="button" class="chip" [attr.aria-pressed]="riwaya() === null" (click)="riwaya.set(null)">{{ t.all }} · {{ reciters().length }}</button>
                    @for (r of top(); track r.name) {
                        <button type="button" class="chip" [attr.aria-pressed]="riwaya() === r.name" (click)="toggleRiwaya(r.name)">{{ r.name }} · {{ r.count }}</button>
                    }
                    <button type="button" class="chip" [attr.aria-pressed]="riwaya() === other" (click)="toggleRiwaya(other)">{{ t.recitations.otherRiwayat }}</button>
                </div>
            </div>
            <div class="wrap letters">
                @for (g of groups(); track g.letter) {
                    <section [attr.aria-label]="fmt(t.recitations.letter, { letter: g.letter })">
                        <h2 aria-hidden="true">{{ g.letter }}</h2>
                        <ul>
                            @for (r of g.items; track r.key) {
                                <li class="card">
                                    <span class="initial" aria-hidden="true">{{ g.letter }}</span>
                                    <span class="who">
                                        <b>{{ r.name }}</b>
                                        <span class="recordings muted">
                                            @for (w of r.recordings; track w) {
                                                <span>{{ w }}</span>
                                            }
                                        </span>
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
        .recordings { display: flex; flex-direction: column; font-size: 16px; line-height: 1.35; }
        @media (max-width: 960px) { ul { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 620px) {
            section { grid-template-columns: minmax(0, 1fr); gap: 8px; }
            h2 { padding-top: 0; font-size: 30px; }
            ul { grid-template-columns: minmax(0, 1fr); }
        }
    `,
})
export class RecitationsComponent {
    readonly i18n = inject(I18nService);
    readonly page = input.required<RecitationsPage>();
    readonly query = signal('');
    readonly riwaya = signal<RiwayaFilter>(null);
    readonly other = OTHER;
    readonly fmt = format;

    /**
     * Each reciter with their riwayat (for the chips) and their recordings, Tartil first, each once: «riwaya - style».
     * A verse recording with no title is left out when another recording already names its riwaya.
     */
    readonly reciters = computed(() =>
        this.page().catalog.reciters.map((r) => {
            const named = [...r.whole.map((m) => m.name), ...r.verse.filter((x) => x.title).map((x) => `${x.rewaya} - ${x.title}`)];
            const bare = r.verse.filter((x) => !x.title && !named.some((n) => n.startsWith(x.rewaya))).map((x) => x.rewaya);
            const recordings = [...new Set([...named, ...bare].filter(Boolean))];
            return {
                key: r.key,
                name: r.name,
                riwayat: [...new Set([...r.whole, ...r.verse].map((x) => x.rewaya).filter(Boolean))],
                recordings,
                search: fold(`${r.name} ${recordings.join(' ')}`),
            };
        }),
    );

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

    toggleRiwaya(riwaya: RiwayaFilter) {
        this.riwaya.set(this.riwaya() === riwaya ? null : riwaya);
    }
}
