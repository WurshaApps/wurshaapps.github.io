import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { PageHeadComponent } from '../shared/page-head.component';
import { LayoutComponent } from '../shared/layout.component';
import type { MushafsPage } from './resolvers';

/** `/ar/mushafs/`: every Mushaf of the main app, grouped by series, each with its cover. */
@Component({
    selector: 'app-mushafs',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, LayoutComponent, PageHeadComponent],
    template: `
        @let t = i18n.t().catalogs;
        @let lang = i18n.lang();
        <app-layout>
            <app-page-head [crumbs]="page().crumbs" [title]="t.mushafs.title" [lede]="i18n.fill(t.mushafs.lede)" />
            <div class="chip-bar">
                <nav class="wrap" [attr.aria-label]="t.mushafs.title">
                    @for (g of groups(); track g.key) {
                        <a class="chip" [routerLink]="[]" [fragment]="'s-' + g.key">{{ g.title }} · {{ g.items.length }}</a>
                    }
                </nav>
            </div>
            <div class="wrap catalog">
                @for (g of groups(); track g.key) {
                    <section [id]="'s-' + g.key" [attr.aria-labelledby]="'h-' + g.key">
                        <h2 class="sec" [id]="'h-' + g.key">{{ g.title }} <small>{{ i18n.count('mushafs', g.items.length) }}</small></h2>
                        <div class="tiles">
                            @for (m of g.items; track m.key) {
                                <a class="tile" [routerLink]="['/', lang, 'mushafs', m.key]">
                                    <img class="cover" [src]="m.coverFull" alt="" width="300" height="400" loading="lazy" />
                                    <b>{{ m.shortName }}</b>
                                    <span>{{ m.riwaya }}</span>
                                </a>
                            }
                        </div>
                    </section>
                }
            </div>
        </app-layout>
    `,
})
export class MushafsComponent {
    readonly i18n = inject(I18nService);
    readonly page = input.required<MushafsPage>();
    readonly groups = computed(() => {
        const { series, mushafs } = this.page().catalog;
        return series.map((s) => ({ ...s, items: mushafs.filter((m) => m.series === s.key) })).filter((g) => g.items.length);
    });
}
