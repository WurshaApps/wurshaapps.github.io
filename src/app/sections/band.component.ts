import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../shared/motion';
import { I18nService } from '../i18n/i18n.service';


/**
 * The band before the footer: the library (with a link to its page), the interface languages, and the optional
 * account (what signing in is for; Google's OAuth brand verification reads it).
 */
@Component({
    selector: 'app-band',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, RevealDirective],
    template: `
        @let t = i18n.t();
        <section id="library" class="wrap block" [attr.aria-label]="t.library.title">
            <div class="card box wide" appReveal>
                <h2>{{ t.library.title }}</h2>
                <p class="muted">{{ i18n.fill(t.library.text) }}</p>
                <a class="btn btn--brand" [routerLink]="['/', i18n.lang(), 'library']">{{ t.library.all }}</a>
            </div>
            <div class="card box" appReveal="1">
                <h2>{{ t.languages.title }}</h2>
                <p class="muted">{{ t.languages.subtitle }}</p>
                <ul class="langs">
                    @for (l of langs(); track l.code) {
                        <li [attr.lang]="l.code" [attr.dir]="l.dir">{{ l.name }}</li>
                    }
                </ul>
            </div>
            <div id="account" class="card box" appReveal="2">
                <h2>{{ t.account.title }}</h2>
                <p class="muted">{{ t.account.subtitle }}</p>
                <a class="link" [routerLink]="['/', i18n.lang(), 'privacy']">{{ t.footer.privacy }}</a>
            </div>
        </section>
    `,
    styles: `
        .block { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1fr); gap: 20px; padding-block: 64px 0; }
        .box { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; padding: clamp(22px, 3vw, 32px); }
        h2 { font-size: 30px; }
        .box .muted { font-size: 19px; }
        .btn { margin-top: auto; }
        .langs { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none; font-size: 17px; }
        .langs li { padding: 4px 14px; border-radius: 999px; background: var(--surface-2); }
        .langs li:first-child { background: var(--brand); color: var(--on-brand); }
        .link { display: flex; align-items: center; min-height: 44px; margin-top: auto; font-size: 19px; font-weight: 600; }
        @media (max-width: 960px) {
            .block { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
            .wide { grid-column: 1 / -1; }
        }
        @media (max-width: 620px) { .block { grid-template-columns: minmax(0, 1fr); } }
    `,
})
export class BandComponent {
    readonly i18n = inject(I18nService);
    /** The apps' interface languages (all fourteen, not only the site's). */
    readonly langs = computed(() => this.i18n.appLocales);
}
