import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { GetAppComponent } from '../shared/get-app.component';
import { IconComponent } from '../shared/icon.component';
import { LayoutComponent } from '../shared/layout.component';
import { PageHeadComponent } from '../shared/page-head.component';
import type { RadioPage } from './resolvers';

/** Radio kinds in the order the app lists them. */
const KINDS = ['official', 'knowledge', 'qiraat', 'themed', 'athkar', 'translation'];

/** `/ar/radio/`: the TV channels and the radio stations by kind. The site lists them; they play in the app. */
@Component({
    selector: 'app-radio',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, LayoutComponent, PageHeadComponent, IconComponent, GetAppComponent],
    template: `
        @let t = i18n.t().catalogs.radio;
        <app-layout>
            <app-page-head [crumbs]="page().crumbs" [title]="t.title" [lede]="i18n.fill(t.lede)">
                <div class="cta"><app-get-app [label]="i18n.t().hero.cta" /></div>
            </app-page-head>
            <div class="chip-bar">
                <nav class="wrap" [attr.aria-label]="t.title">
                    <a class="chip" [routerLink]="[]" fragment="tv">{{ t.tv }} · {{ page().catalog.channels.length }}</a>
                    @for (g of groups(); track g.kind) {
                        <a class="chip" [routerLink]="[]" [fragment]="'k-' + g.kind">{{ g.title }} · {{ g.items.length }}</a>
                    }
                </nav>
            </div>
            <div class="wrap catalog">
                <section id="tv" aria-labelledby="h-tv">
                    <h2 class="sec" id="h-tv">{{ t.tv }} <small>{{ i18n.count('channels', page().catalog.channels.length) }}</small></h2>
                    <ul class="tv">
                        @for (c of page().catalog.channels; track c.id) {
                            <li class="card">
                                <span class="screen" aria-hidden="true"><app-icon name="tv" [size]="44" [stroke]="1.5" /></span>
                                <span class="body">
                                    <span class="live">● {{ t.live }}</span>
                                    <b>{{ c.name }}</b>
                                    <span class="muted">{{ line(t.tvKinds[c.kind], c.country) }}</span>
                                </span>
                            </li>
                        }
                    </ul>
                </section>
                @for (g of groups(); track g.kind) {
                    <section [id]="'k-' + g.kind" [attr.aria-labelledby]="'h-' + g.kind">
                        <h2 class="sec" [id]="'h-' + g.kind">{{ g.title }} <small>{{ i18n.count('stations', g.items.length) }}</small></h2>
                        <ul class="stations">
                            @for (s of g.items; track s.id) {
                                <li class="card">
                                    <span class="ic" aria-hidden="true"><app-icon name="radio" [size]="20" /></span>
                                    <span class="body">
                                        <b>{{ s.name }}</b>
                                        @if (s.country) {
                                            <span class="muted">{{ line(undefined, s.country) }}</span>
                                        }
                                    </span>
                                </li>
                            }
                        </ul>
                    </section>
                }
            </div>
        </app-layout>
    `,
    styles: `
        .cta { align-self: flex-start; margin-top: 8px; }
        ul { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
        .tv { grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; }
        .tv li { display: flex; flex-direction: column; overflow: hidden; }
        .screen { display: grid; place-items: center; aspect-ratio: 16 / 9; background: linear-gradient(135deg, var(--brand-deep), var(--brand)); color: var(--cream); }
        .tv .body { display: flex; flex-direction: column; gap: 2px; padding: 12px 14px; }
        .live { color: var(--live); font-size: 14px; font-weight: 700; }
        .tv b { font-size: 20px; line-height: 1.25; }
        .stations { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        .stations li { display: flex; align-items: center; gap: 12px; min-width: 0; padding: 10px 14px; }
        .ic { display: grid; place-items: center; flex-shrink: 0; width: 40px; height: 40px; border-radius: 999px; background: var(--brand-soft); color: var(--on-brand-soft); }
        .stations .body { display: flex; flex-direction: column; min-width: 0; }
        .stations b { font-size: 19px; line-height: 1.25; }
        .muted { font-size: 16px; }
        @media (max-width: 960px) { .stations { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 620px) { .stations { grid-template-columns: minmax(0, 1fr); } }
    `,
})
export class RadioComponent {
    readonly i18n = inject(I18nService);
    readonly page = input.required<RadioPage>();

    readonly groups = computed(() => {
        const kinds = this.i18n.t().catalogs.radio.kinds;
        const stations = this.page().catalog.stations;
        const order = [...KINDS, ...new Set(stations.map((s) => s.kind).filter((k) => !KINDS.includes(k)))];
        return order
            .map((kind) => ({ kind, title: kinds[kind] ?? kind, items: stations.filter((s) => s.kind === kind) }))
            .filter((g) => g.items.length);
    });

    line(kind: string | undefined, country?: string) {
        const countries = this.i18n.t().catalogs.radio.countries;
        return [kind, country ? (countries[country] ?? country) : undefined].filter(Boolean).join(' · ');
    }
}
