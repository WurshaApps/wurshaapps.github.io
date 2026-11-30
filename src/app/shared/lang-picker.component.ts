import { ChangeDetectionStrategy, Component, ElementRef, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService, LANG_KEY } from '../i18n/i18n.service';
import { SITE_LOCALES, type Lang } from '../i18n/locales';
import { IconComponent } from './icon.component';

/**
 * The site's languages, each linking to the current page in that language; a choice is saved (`LANG_KEY`) so `/` opens
 * in it next time (index.html). `menu`: a globe button with a drop-down list (the header). `list`: every language as a
 * row of links (the mobile menu and the footer). Each name is written in its own language and script.
 */
@Component({
    selector: 'app-lang-picker',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, IconComponent],
    host: {
        '[class]': 'variant()',
        '(document:click)': 'outside($event)',
        '(document:keydown.escape)': 'escape()',
    },
    template: `
        @let t = i18n.t();
        @if (variant() === 'menu') {
            <button
                type="button"
                class="toggle"
                [attr.aria-expanded]="open()"
                aria-controls="lang-menu"
                [attr.aria-label]="t.nav.language + ': ' + current().name"
                (click)="open.set(!open())">
                <app-icon name="globe" [size]="20" [stroke]="1.8" />
                <span class="code">{{ current().code }}</span>
            </button>
            @if (open()) {
                <ul id="lang-menu" class="menu" [attr.aria-label]="t.nav.language">
                    @for (l of locales; track l.code) {
                        <li>
                            <a
                                [routerLink]="i18n.pathIn(l.code)"
                                [attr.hreflang]="l.code"
                                [attr.lang]="l.code"
                                [attr.dir]="l.dir"
                                [attr.aria-current]="l.code === i18n.lang() ? 'true' : null"
                                (click)="choose(l.code)">
                                {{ l.name }}
                            </a>
                        </li>
                    }
                </ul>
            }
        } @else {
            <ul class="row" [attr.aria-label]="t.nav.language">
                @for (l of locales; track l.code) {
                    <li>
                        <a
                            [routerLink]="i18n.pathIn(l.code)"
                            [attr.hreflang]="l.code"
                            [attr.lang]="l.code"
                            [attr.dir]="l.dir"
                            [attr.aria-current]="l.code === i18n.lang() ? 'true' : null"
                            (click)="choose(l.code)">
                            {{ l.name }}
                        </a>
                    </li>
                }
            </ul>
        }
    `,
    styles: `
        :host { position: relative; display: block; }
        ul { margin: 0; padding: 0; list-style: none; }
        .toggle { display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 12px; border: 0; border-radius: 999px; background: transparent; color: var(--cream-muted); font: inherit; font-size: 18px; cursor: pointer; }
        .toggle:hover, .toggle[aria-expanded='true'] { background: rgb(246 241 228 / 0.1); color: var(--cream); }
        .code { font-family: system-ui, sans-serif; font-size: 13px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; }
        .menu { position: absolute; inset-inline-end: 0; top: calc(100% + 8px); z-index: 30; display: grid; grid-template-columns: repeat(2, minmax(150px, 1fr)); gap: 2px; padding: 8px; border-radius: 16px; background: var(--surface); box-shadow: 0 18px 40px rgb(4 30 31 / 0.28); }
        .menu a { display: flex; align-items: center; min-height: 40px; padding: 0 12px; border-radius: 10px; color: var(--ink); font-size: 18px; text-decoration: none; white-space: nowrap; }
        .menu a:hover { background: var(--bg); }
        .menu a[aria-current] { background: var(--brand-soft); color: var(--on-brand-soft); font-weight: 600; }
        .row { display: flex; flex-wrap: wrap; gap: 4px 6px; }
        .row a { display: inline-flex; align-items: center; min-height: 36px; padding: 0 12px; border-radius: 999px; font-size: 17px; text-decoration: none; }
        .row a[aria-current] { font-weight: 700; }
        :host-context(.on-deep) .row a { color: var(--cream-muted); }
        :host-context(.on-deep) .row a:hover, :host-context(.on-deep) .row a[aria-current] { background: rgb(246 241 228 / 0.1); color: var(--cream); }
        :host-context(.sheet) .row a { background: var(--bg); color: var(--ink); }
        :host-context(.sheet) .row a[aria-current] { background: var(--brand-soft); color: var(--on-brand-soft); }
        /* On Hindi and Bengali pages (Noto Sans, without Arabic letters or «ə»), each name in a face that has it:
           Arabic-script names in Markazi Text a size up, Latin ones in the system sans. */
        :host-context(html:is(:lang(hi), :lang(bn))) a:is(:lang(ar), :lang(fa), :lang(ps), :lang(ur)) { font-family: 'Markazi Text', serif; font-size: 1.2em; }
        :host-context(html:is(:lang(hi), :lang(bn))) a:not(:lang(ar), :lang(fa), :lang(ps), :lang(ur), :lang(hi), :lang(bn)) { font-family: system-ui, sans-serif; }
    `,
})
export class LangPickerComponent {
    readonly i18n = inject(I18nService);
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    readonly variant = input<'menu' | 'list'>('list');
    readonly locales = SITE_LOCALES;
    readonly open = signal(false);

    current() {
        return this.locales.find((l) => l.code === this.i18n.lang()) ?? this.locales[0];
    }

    choose(lang: Lang) {
        this.open.set(false);
        try {
            localStorage.setItem(LANG_KEY, lang);
        } catch {
            // Storage blocked: the choice holds for this visit only.
        }
    }

    outside(event: Event) {
        if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.open.set(false);
    }

    escape() {
        if (!this.open()) return;
        this.open.set(false);
        this.host.nativeElement.querySelector<HTMLButtonElement>('.toggle')?.focus();
    }
}
