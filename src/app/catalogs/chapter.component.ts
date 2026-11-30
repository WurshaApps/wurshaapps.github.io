import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { countText } from '../i18n/translations';
import { CrumbsComponent } from '../shared/crumbs.component';
import { GetAppComponent } from '../shared/get-app.component';
import { LayoutComponent } from '../shared/layout.component';
import type { ChapterPage } from './resolvers';

/** `/ar/athkar/<id>/`: one chapter's athkar, each with how many times to say it and its source. */
@Component({
    selector: 'app-chapter',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, LayoutComponent, CrumbsComponent, GetAppComponent],
    template: `
        @let t = i18n.t().catalogs.athkar;
        @let c = page().chapter;
        @let lang = i18n.lang();
        <app-layout>
            <div class="on-deep"><div class="wrap crumb-band"><app-crumbs [crumbs]="page().crumbs" /></div></div>
            <div class="wrap chapter">
                <div class="title">
                    <h1>{{ c.title }}</h1>
                    <p class="muted">{{ i18n.count('athkar', c.items.length) }}</p>
                    <div class="card app">
                        <p>{{ t.inApp }}</p>
                        <app-get-app />
                    </div>
                </div>
                @for (item of c.items; track $index) {
                    <article class="card">
                        <div class="top">
                            <span class="muted">{{ $index + 1 }}</span>
                            <span class="tag">{{ times(item.count) }}</span>
                        </div>
                        <p class="text" lang="ar" dir="rtl">{{ item.text }}</p>
                        @if (item.note) {
                            <p class="muted note" lang="ar" dir="rtl">{{ item.note }}</p>
                        }
                    </article>
                }
                <nav class="pager" [attr.aria-label]="t.all">
                    @if (page().prev; as p) {
                        <a class="card prev" [routerLink]="['/', lang, 'athkar', p.id]" rel="prev">
                            <span class="muted">{{ t.prev }}</span>
                            <b>{{ p.title }}</b>
                        </a>
                    }
                    @if (page().next; as n) {
                        <a class="card next" [routerLink]="['/', lang, 'athkar', n.id]" rel="next">
                            <span class="muted">{{ t.next }}</span>
                            <b>{{ n.title }}</b>
                        </a>
                    }
                </nav>
            </div>
        </app-layout>
    `,
    styles: `
        .chapter { display: flex; flex-direction: column; gap: 18px; max-width: 860px; padding-block: 44px 0; }
        .title { display: flex; flex-direction: column; gap: 8px; margin-bottom: 10px; }
        h1 { font-size: clamp(38px, 5vw, 54px); line-height: 1.1; }
        .title > .muted { font-size: 21px; }
        .app { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; margin-top: 8px; padding: 16px 20px; }
        .app p { flex: 1 1 280px; font-size: 19px; }
        .app app-get-app { flex: 0 0 auto; }
        article { display: flex; flex-direction: column; gap: 14px; padding: clamp(18px, 3vw, 24px) clamp(18px, 3vw, 28px); }
        .top { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 17px; }
        .top .tag { font-weight: 700; }
        .text { font-size: clamp(22px, 2.6vw, 25px); line-height: 1.9; }
        .note { padding-top: 12px; border-top: 1px solid var(--line); font-size: 18px; line-height: 1.7; }
        .pager { display: flex; justify-content: space-between; gap: 12px; padding-top: 10px; }
        .pager a { display: flex; flex-direction: column; max-width: 48%; padding: 14px 20px; }
        .pager .next { margin-inline-start: auto; text-align: end; }
        .pager .muted { font-size: 16px; }
        .pager b { font-size: 22px; line-height: 1.3; }
    `,
})
export class ChapterComponent {
    readonly i18n = inject(I18nService);
    readonly page = input.required<ChapterPage>();
    times(n: number) {
        return countText(n, this.i18n.t().catalogs.athkar.times);
    }
}
