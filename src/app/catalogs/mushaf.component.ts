import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatDate } from '../blog/posts';
import { I18nService } from '../i18n/i18n.service';
import { CrumbsComponent } from '../shared/crumbs.component';
import { GetAppComponent } from '../shared/get-app.component';
import { IconComponent } from '../shared/icon.component';
import { LayoutComponent } from '../shared/layout.component';
import { fileSize, format, previewPage } from './format';
import type { MushafPage } from './resolvers';

/** `/ar/mushafs/<key>/`: one Mushaf as the app's store shows it: cover, facts, sample pages, features, credits. */
@Component({
    selector: 'app-mushaf',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, LayoutComponent, CrumbsComponent, GetAppComponent, IconComponent],
    template: `
        @let t = i18n.t().catalogs;
        @let m = page().mushaf;
        @let lang = i18n.lang();
        <app-layout>
            <div class="on-deep"><div class="wrap crumb-band"><app-crumbs [crumbs]="page().crumbs" /></div></div>
            <div class="wrap detail">
                <div class="detail-aside">
                    <img class="cover" [src]="m.coverFull" [alt]="fmt(t.mushaf.coverAlt, { name: m.name })" width="600" height="800" />
                    <app-get-app />
                </div>
                <div class="detail-main">
                    <div class="detail-title">
                        <span class="tag tag--gold">{{ fmt(t.mushaf.riwaya, { riwaya: m.riwaya }) }}</span>
                        <h1>{{ m.name }}</h1>
                        <p class="muted lede">{{ m.description }}</p>
                    </div>
                    <div class="card facts">
                        <div><strong>{{ m.pages }}</strong><span>{{ t.mushaf.facts.pages }}</span></div>
                        <div><strong>{{ m.lines }}</strong><span>{{ t.mushaf.facts.lines }}</span></div>
                        @if (m.size) {
                            <div><strong>{{ size(m.size) }}</strong><span>{{ t.mushaf.facts.size }}</span></div>
                        }
                        @if (m.version) {
                            <div><strong>{{ m.version }}</strong><span>{{ t.mushaf.facts.version }}</span></div>
                        }
                    </div>
                    @if (previews().length) {
                        <section>
                            <h2>{{ t.mushaf.previews }}</h2>
                            <div class="previews">
                                @for (p of previews(); track p.src) {
                                    <figure>
                                        <img [src]="p.src" [alt]="p.alt" width="600" height="900" loading="lazy" />
                                        @if (p.n) {
                                            <figcaption class="muted">{{ fmt(t.mushaf.page, { n: p.n }) }}</figcaption>
                                        }
                                    </figure>
                                }
                            </div>
                        </section>
                    }
                    @if (features().length) {
                        <section>
                            <h2>{{ t.mushaf.features }}</h2>
                            <ul class="card features">
                                @for (f of features(); track f.title) {
                                    <li>
                                        <span class="ok"><app-icon name="check" [size]="16" [stroke]="2.4" /></span>
                                        <span><b>{{ f.title }}</b><span class="muted">{{ f.text }}</span></span>
                                    </li>
                                }
                            </ul>
                        </section>
                    }
                    @if (m.credits?.length) {
                        <section>
                            <h2>{{ t.mushaf.credits }}</h2>
                            <div class="card credits">
                                @for (c of m.credits; track $index) {
                                    <div><span class="muted">{{ c.role }}</span><b>{{ c.name }}</b></div>
                                }
                            </div>
                        </section>
                    }
                    <dl class="card info">
                        <dt>{{ t.mushaf.info.riwaya }}</dt>
                        <dd>{{ m.riwaya }}</dd>
                        @if (m.publisher) {
                            <dt>{{ t.mushaf.info.publisher }}</dt>
                            <dd>{{ m.publisher }}</dd>
                        }
                        @if (m.year) {
                            <dt>{{ t.mushaf.info.year }}</dt>
                            <dd>{{ m.year }}</dd>
                        }
                        @if (m.updatedAt) {
                            <dt>{{ t.mushaf.info.updated }}</dt>
                            <dd><time [attr.datetime]="m.updatedAt">{{ date(m.updatedAt) }}</time></dd>
                        }
                    </dl>
                </div>
            </div>
            @for (r of related(); track r.title) {
                <section class="wrap related" [attr.aria-label]="r.title">
                    <h2 class="sec">{{ r.title }}</h2>
                    <div class="tiles">
                        @for (o of r.items; track o.key) {
                            <a class="tile" [routerLink]="['/', lang, 'mushafs', o.key]">
                                <img class="cover" [src]="o.coverFull" alt="" width="300" height="400" loading="lazy" />
                                <b>{{ o.shortName }}</b>
                                <span>{{ o.riwaya }}</span>
                            </a>
                        }
                    </div>
                </section>
            }
        </app-layout>
    `,
    styles: `
        .lede { font-size: 21px; }
        .previews { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
        figure { display: flex; flex-direction: column; gap: 8px; margin: 0; }
        figure img { width: 100%; border-radius: 6px; background: #fbf8ef; box-shadow: var(--shadow-card); }
        figcaption { font-size: 16px; text-align: center; }
        .features { margin: 0; padding: 6px 22px; list-style: none; }
        .features li { display: flex; gap: 12px; align-items: flex-start; padding: 12px 0; }
        .features li + li { border-top: 1px solid var(--line); }
        .features b { display: block; font-size: 20px; }
        .features .muted { display: block; font-size: 17px; }
        .ok { display: grid; place-items: center; flex-shrink: 0; width: 28px; height: 28px; margin-top: 2px; border-radius: 999px; background: var(--brand-soft); color: var(--on-brand-soft); }
        .credits { display: flex; flex-direction: column; padding: 6px 22px; }
        .credits > div { display: flex; flex-direction: column; padding: 12px 0; }
        .credits > div + div { border-top: 1px solid var(--line); }
        .credits .muted { font-size: 17px; }
        .credits b { font-size: 21px; }
        .related { display: flex; flex-direction: column; gap: 24px; padding-top: 64px; }
        @media (max-width: 560px) { .previews { gap: 10px; } }
    `,
})
export class MushafComponent {
    readonly i18n = inject(I18nService);
    readonly page = input.required<MushafPage>();
    readonly fmt = format;

    readonly previews = computed(() => {
        const m = this.page().mushaf;
        const t = this.i18n.t().catalogs.mushaf;
        return (m.previews ?? []).map((src) => {
            const n = previewPage(src);
            return { src, n, alt: format(t.previewAlt, { n: n ?? '', name: m.name }) };
        });
    });

    /** The features this Mushaf has, its legend (Tajweed colours or the riwaya's differences) included. */
    readonly features = computed(() => {
        const m = this.page().mushaf;
        const names = this.i18n.t().catalogs.mushaf.featureNames;
        const keys = (m.features ?? []).filter((f) => f !== 'legend') as (keyof typeof names)[];
        if (m.legend) keys.push(m.legend);
        return keys.map((k) => names[k]);
    });

    readonly related = computed(() => {
        const p = this.page();
        const t = this.i18n.t().catalogs.mushaf;
        return [
            { title: t.related, items: p.sameRiwaya },
            { title: p.series ? `${t.series}: ${p.series.title}` : t.series, items: p.sameSeries },
        ].filter((r) => r.items.length);
    });

    size(bytes: number) {
        return fileSize(bytes, this.i18n.t().catalogs.book);
    }
    date(d: string) {
        return formatDate(d, this.i18n.lang());
    }
}
