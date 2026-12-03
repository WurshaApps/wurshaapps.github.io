import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { getLocale } from '../i18n/locales';
import { LayoutComponent } from '../shared/layout.component';
import { GetAppComponent } from '../shared/get-app.component';
import { findPost, formatDate, postText } from './posts';

/**
 * One release announcement, `/<lang>/blog/<slug>/`. Posts are written in English and Arabic; other
 * languages show the English text under `blog.langNote`, with a link to the Arabic one.
 */
@Component({
    selector: 'app-post',
    imports: [RouterLink, LayoutComponent, GetAppComponent],
    template: `
        @let t = i18n.t();
        @let p = view();
        <app-layout>
        <div class="wrap post">
            <p class="back">
                <a [routerLink]="['/', i18n.lang(), 'blog']">{{ t.blog.all }}</a>
            </p>
            <p class="meta">
                {{ t.downloads.version }} {{ p.post.version }}
                @if (!p.text.author) {
                    · <time [attr.datetime]="p.post.date">{{ p.date }}</time>
                }
            </p>
            @if (p.fallback) {
                <p class="note">
                    {{ t.blog.langNote }}
                    <a [routerLink]="['/', 'ar', 'blog', p.post.slug]" hreflang="ar" lang="ar" dir="rtl">{{ arabic }}</a>
                </p>
            }
            <article [attr.lang]="p.fallback ? p.lang : null" [attr.dir]="p.fallback ? 'ltr' : null">
                <h1>{{ p.text.title }}</h1>
                @if (p.text.author; as author) {
                    <div class="byline">
                        <span class="avatar" aria-hidden="true">{{ author.name.charAt(0) }}</span>
                        <span class="who">
                            <span class="name">{{ author.name }}</span>
                            <span class="sub">
                                @if (author.role) {
                                    {{ author.role }} ·
                                }
                                <time [attr.datetime]="p.post.date">{{ p.date }}</time>
                            </span>
                        </span>
                    </div>
                }
                <p class="summary">{{ p.text.summary }}</p>
                @if (p.text.image; as image) {
                    <img class="shot" [src]="image.src" [alt]="image.alt" width="1080" height="1350" />
                }
                @for (section of p.text.sections; track $index) {
                    <section>
                        <h2>{{ section.title }}</h2>
                        @if (section.intro) {
                            <p>{{ section.intro }}</p>
                        }
                        @if (section.items.length) {
                            <ul>
                                @for (item of section.items; track $index) {
                                    <li>{{ item }}</li>
                                }
                            </ul>
                        }
                        @if (section.image; as image) {
                            <img class="shot" [src]="image.src" [alt]="image.alt" width="1080" height="1350" loading="lazy" />
                        }
                    </section>
                }
            </article>
            <app-get-app class="cta" [label]="t.download.title" />
        </div>
        </app-layout>
    `,
    styles: `
        .post { max-width: 820px; padding-block: 40px 0; }
        .back { margin-bottom: 28px; font-size: 18px; }
                .meta { margin-bottom: 8px; color: var(--ink-muted); font-size: 17px; }
        .note { margin: 0 0 20px; }
                h1 { margin-bottom: 12px; font-size: clamp(36px, 5vw, 48px); }
        .byline { display: flex; align-items: center; gap: 12px; margin: 4px 0 20px; }
        .avatar { display: grid; place-items: center; flex: none; width: 44px; height: 44px; border-radius: 50%; background: var(--brand); color: var(--on-brand); font-size: 22px; font-weight: 700; }
        .who { display: grid; line-height: 1.3; }
        .name { font-size: 19px; font-weight: 700; }
        .sub { color: var(--ink-muted); font-size: 16px; }
        .summary { font-size: 22px; }
        section { margin-top: 36px; }
        h2 { margin-bottom: 12px; font-size: 28px; }
        section p { margin: 0 0 12px; }
        ul { display: grid; gap: 8px; margin: 0 0 12px; padding-inline-start: 22px; }
        .shot { display: block; width: min(100%, 420px); height: auto; margin: 20px auto 0; border-radius: 20px; box-shadow: 0 12px 32px rgb(7 60 70 / 0.18); }
        .cta { align-self: flex-start; width: fit-content; margin-top: 48px; }
    `,
})
export class PostComponent {
    readonly i18n = inject(I18nService);
    readonly arabic = getLocale('ar').name;
    // The route only matches known slugs (app.routes.ts), and stays mounted when moving between posts.
    private readonly params = toSignal(inject(ActivatedRoute).paramMap, { requireSync: true });
    readonly view = computed(() => {
        const post = findPost(this.params().get('slug'))!;
        const lang = this.i18n.lang();
        const shown = postText(post, lang);
        return { post, ...shown, fallback: shown.lang !== lang, date: formatDate(post.date, lang) };
    });
}
