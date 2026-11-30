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
 * both (localize.recitations joins them). Each card lists the reciter's riwayat, each with the styles of its recordings
 * (مرتل، المصحف المجود…), the first `shown` of them until «+ N» opens the rest. Filters by riwaya and search. The site lists them; listening is in the app.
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
                        <ul class="reciters">
                            @for (r of g.items; track r.key) {
                                <li class="card">
                                    <div class="who">
                                        <span class="initial" aria-hidden="true">{{ g.letter }}</span>
                                        <span class="name">
                                            <b>{{ r.name }}</b>
                                            <span class="muted">{{ i18n.count('riwayat', r.riwayat.length) }}</span>
                                        </span>
                                    </div>
                                    <ul class="riwayat">
                                        @for (w of r.riwayat; track w.name; let i = $index) {
                                            @if (i < shown || open().has(r.key)) {
                                                <li>
                                                    <span class="riwaya">{{ w.name }}</span>
                                                    @if (w.styles.length) {
                                                        <span class="styles">
                                                            @for (s of w.styles; track s) {
                                                                <span class="style">{{ s }}</span>
                                                            }
                                                        </span>
                                                    }
                                                </li>
                                            }
                                        }
                                    </ul>
                                    @if (r.riwayat.length > shown && !open().has(r.key)) {
                                        <button type="button" class="more" (click)="expand(r.key)">+ {{ i18n.count('riwayat', r.riwayat.length - shown) }}</button>
                                    }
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
        .reciters { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: start; gap: 14px; margin: 0; padding: 0; list-style: none; }
        .reciters > li { display: flex; flex-direction: column; min-width: 0; padding: 16px 18px; }
        .who { display: flex; align-items: center; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--line); }
        .name { display: flex; flex-direction: column; min-width: 0; }
        .name b { font-size: 21px; line-height: 1.25; }
        .name .muted { font-size: 15px; line-height: 1.3; }
        .riwayat { display: flex; flex-direction: column; margin: 0; padding: 0; list-style: none; }
        .riwayat li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 10px; padding-block: 9px; }
        .riwayat li + li { border-top: 1px dashed var(--line); }
        .riwaya { font-size: 17px; font-weight: 600; line-height: 1.3; }
        .styles { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 4px; margin-inline-start: auto; }
        .style { padding: 1px 10px; border-radius: 999px; background: var(--brand-soft); color: var(--on-brand-soft); font-size: 14px; line-height: 1.6; white-space: nowrap; }
        .more { align-self: flex-start; margin-top: 6px; padding: 4px 14px; border: 1px solid var(--line); border-radius: 999px; background: transparent; color: var(--brand); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
        .more:hover { background: var(--brand-soft); }
        @media (max-width: 960px) { .reciters { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 620px) {
            section { grid-template-columns: minmax(0, 1fr); gap: 8px; }
            h2 { padding-top: 0; font-size: 30px; }
            .reciters { grid-template-columns: minmax(0, 1fr); }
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

    /** How many riwayat a card shows before «+ N». */
    readonly shown = 4;
    /** The cards opened with «+ N». */
    readonly open = signal(new Set<string>());

    /** Each reciter with their riwayat (chips) and search text. */
    readonly reciters = computed(() =>
        this.page().catalog.reciters.map((r) => ({
            ...r,
            names: r.riwayat.map((w) => w.name),
            search: fold(`${r.name} ${r.riwayat.map((w) => `${w.name} ${w.styles.join(' ')}`).join(' ')}`),
        })),
    );

    readonly top = computed(() => topRiwayat(this.reciters().map((r) => r.names)));

    readonly groups = computed(() => {
        const q = fold(this.query());
        const top = this.top().map((r) => r.name);
        const groups = new Map<string, ReturnType<typeof this.reciters>>();
        for (const r of this.reciters()) {
            if (q && !r.search.includes(q)) continue;
            if (!matchesRiwaya(r.names, this.riwaya(), top)) continue;
            const letter = initial(r.name);
            const chosen = this.riwaya();
            // The chosen riwaya first, so «+ N» doesn't hide it.
            const card = chosen && chosen !== OTHER ? { ...r, riwayat: [...r.riwayat].sort((a, b) => Number(b.name === chosen) - Number(a.name === chosen)) } : r;
            groups.set(letter, [...(groups.get(letter) ?? []), card]);
        }
        return [...groups].map(([letter, items]) => ({ letter, items }));
    });

    expand(key: string) {
        this.open.update((keys) => new Set(keys).add(key));
    }

    toggleRiwaya(riwaya: RiwayaFilter) {
        this.riwaya.set(this.riwaya() === riwaya ? null : riwaya);
    }
}
