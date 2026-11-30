import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { I18nService } from '../i18n/i18n.service';
import { LayoutComponent } from '../shared/layout.component';
import { PageHeadComponent } from '../shared/page-head.component';
import { SearchFieldComponent } from '../shared/search-field.component';
import { fold, initial } from './data';
import { format } from './format';
import type { RecitationsPage } from './resolvers';
import { OTHER, matchesRiwaya, topRiwayat, type RiwayaFilter } from './riwaya-filter';

type Kind = 'tartil' | 'verse' | null;

/**
 * `/<lang>/recitations/`: every reciter of the app once, by first letter: whole surahs (Tartil), verse by verse, or
 * both (localize.recitations joins them). Each card names the first recording and tags the kinds. Filters by kind,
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
                <div class="wrap">
                    <div class="group" role="group" [attr.aria-label]="t.recitations.kind">
                        <button type="button" class="chip" [attr.aria-pressed]="kind() === null && riwaya() === null" (click)="kind.set(null); riwaya.set(null)">
                            {{ t.all }} · {{ reciters().length }}
                        </button>
                        <button type="button" class="chip" [attr.aria-pressed]="kind() === 'tartil'" (click)="toggleKind('tartil')">{{ t.recitations.tartil }} · {{ counts().tartil }}</button>
                        <button type="button" class="chip" [attr.aria-pressed]="kind() === 'verse'" (click)="toggleKind('verse')">{{ t.recitations.verse }} · {{ counts().verse }}</button>
                    </div>
                    <span class="sep" aria-hidden="true"></span>
                    <div class="group" role="group" [attr.aria-label]="t.mushaf.info.riwaya">
                        @for (r of top(); track r.name) {
                            <button type="button" class="chip" [attr.aria-pressed]="riwaya() === r.name" (click)="toggleRiwaya(r.name)">{{ r.name }} · {{ r.count }}</button>
                        }
                        <button type="button" class="chip" [attr.aria-pressed]="riwaya() === other" (click)="toggleRiwaya(other)">{{ t.recitations.otherRiwayat }}</button>
                    </div>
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
                                        <span class="muted">{{ r.line }}</span>
                                        <span class="kinds">
                                            @if (r.whole) {
                                                <span class="tag">{{ t.recitations.tartil }}</span>
                                            }
                                            @if (r.verse) {
                                                <span class="tag tag--gold">{{ t.recitations.verse }}</span>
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
        .group { display: contents; }
        .sep { flex: none; align-self: center; width: 1px; height: 24px; margin-inline: 4px; background: var(--line); }
        .letters { display: flex; flex-direction: column; gap: 28px; padding-block: 36px 0; }
        section { display: grid; grid-template-columns: 56px minmax(0, 1fr); gap: 16px; align-items: start; }
        h2 { padding-top: 14px; color: var(--gold-ink); font-size: 36px; line-height: 1; }
        ul { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none; }
        li { display: flex; align-items: center; gap: 12px; min-width: 0; padding: 12px 14px; }
        .who { display: flex; flex: 1; flex-direction: column; min-width: 0; }
        .who b { font-size: 20px; line-height: 1.25; }
        .who .muted { overflow: hidden; font-size: 16px; line-height: 1.3; text-overflow: ellipsis; white-space: nowrap; }
        .kinds { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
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
    readonly kind = signal<Kind>(null);
    readonly riwaya = signal<RiwayaFilter>(null);
    readonly other = OTHER;
    readonly fmt = format;

    /** Each reciter with the riwayat of their recordings and a line naming the first recording. */
    readonly reciters = computed(() => {
        const more = this.i18n.t().catalogs.recitations.more;
        return this.page().catalog.reciters.map((r) => {
            const labels = [...r.whole.map((m) => m.name), ...r.verse.map((x) => (x.title ? `${x.rewaya} - ${x.title}` : x.rewaya))].filter(Boolean);
            return {
                key: r.key,
                name: r.name,
                whole: r.whole.length > 0,
                verse: r.verse.length > 0,
                riwayat: [...r.whole, ...r.verse].map((x) => x.rewaya).filter(Boolean),
                line: labels.length > 1 ? `${labels[0]}${this.i18n.comma()}${format(more, { n: labels.length - 1 })}` : (labels[0] ?? ''),
                search: fold(`${r.name} ${labels.join(' ')}`),
            };
        });
    });

    readonly counts = computed(() => ({
        tartil: this.reciters().filter((r) => r.whole).length,
        verse: this.reciters().filter((r) => r.verse).length,
    }));

    /** The reciters of the chosen kind; the riwaya chips count these. */
    private readonly ofKind = computed(() => {
        const kind = this.kind();
        return kind === null ? this.reciters() : this.reciters().filter((r) => (kind === 'tartil' ? r.whole : r.verse));
    });

    readonly top = computed(() => topRiwayat(this.ofKind().map((r) => r.riwayat)));

    readonly groups = computed(() => {
        const q = fold(this.query());
        const top = this.top().map((r) => r.name);
        const groups = new Map<string, ReturnType<typeof this.reciters>>();
        for (const r of this.ofKind()) {
            if (q && !r.search.includes(q)) continue;
            if (!matchesRiwaya(r.riwayat, this.riwaya(), top)) continue;
            const letter = initial(r.name);
            groups.set(letter, [...(groups.get(letter) ?? []), r]);
        }
        return [...groups].map(([letter, items]) => ({ letter, items }));
    });

    toggleKind(kind: Kind) {
        this.kind.set(this.kind() === kind ? null : kind);
    }

    toggleRiwaya(riwaya: RiwayaFilter) {
        this.riwaya.set(this.riwaya() === riwaya ? null : riwaya);
    }
}
