import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { GetAppComponent } from '../shared/get-app.component';
import { LayoutComponent } from '../shared/layout.component';
import { POSTS, formatDate, postText } from './posts';

/** The blog, `/<lang>/blog/`: one announcement per app release, newest first (`content/blog.json`). */
@Component({
    selector: 'app-blog',
    imports: [RouterLink, LayoutComponent, GetAppComponent],
    template: `
        @let t = i18n.t();
        <app-layout>
        <div class="wrap blog">
            <h1>{{ t.blog.title }}</h1>
            <p class="lede">{{ t.blog.subtitle }}</p>
            <app-get-app class="cta" [label]="t.download.title" />
            <ol>
                @for (item of items(); track item.post.slug) {
                    @let link = ['/', i18n.lang(), 'blog', item.post.slug];
                    <li>
                        <p class="meta">
                            {{ t.downloads.version }} {{ item.post.version }} ·
                            <time [attr.datetime]="item.post.date">{{ item.date }}</time>
                        </p>
                        <div [attr.lang]="item.lang" [attr.dir]="item.dir">
                            <h2><a [routerLink]="link">{{ item.text.title }}</a></h2>
                            <p class="summary">{{ item.text.summary }}</p>
                        </div>
                        <a class="more" [routerLink]="link" aria-hidden="true" tabindex="-1">{{ t.blog.readMore }}</a>
                    </li>
                }
            </ol>
        </div>
        </app-layout>
    `,
    styles: `
        .blog { max-width: 820px; padding-block: 56px 0; }
        h1 { font-size: clamp(42px, 6vw, 56px); }
        .lede { margin-top: 8px; color: var(--ink-muted); font-size: 21px; }
        .cta { width: fit-content; margin-top: 24px; }
        ol { display: grid; gap: 0; margin: 40px 0 0; padding: 0; list-style: none; }
        li { padding: 28px 0; border-top: 1px solid var(--line); }
        .meta { color: var(--ink-muted); font-size: 17px; }
        h2 { margin: 6px 0 10px; font-size: clamp(26px, 3vw, 32px); }
        h2 a { color: var(--ink); text-decoration: none; }
        h2 a:hover { color: var(--brand); text-decoration: underline; }
        .summary { color: var(--ink-muted); }
        .more { display: inline-block; margin-top: 12px; font-weight: 600; font-size: 18px; }
    `,
})
export class BlogComponent {
    readonly i18n = inject(I18nService);
    readonly items = computed(() => {
        const lang = this.i18n.lang();
        return POSTS.map((post) => {
            const shown = postText(post, lang);
            return {
                post,
                text: shown.text,
                // Only marked when the text is not in the page language (English on a Turkish page, say).
                lang: shown.lang === lang ? null : shown.lang,
                dir: shown.lang === lang ? null : 'ltr',
                date: formatDate(post.date, lang),
            };
        });
    });
}
