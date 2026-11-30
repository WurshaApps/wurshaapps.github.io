import { Component, computed, inject } from '@angular/core';
import { I18nService } from '../i18n/i18n.service';
import { GetAppComponent } from '../shared/get-app.component';
import { LayoutComponent } from '../shared/layout.component';

interface TextPart {
    text: string;
    href?: string;
}

// URLs and email addresses in the policy text become links (content stays plain JSON).
const LINKABLE = /(https?:\/\/[^\s،,)]+[^\s،,.)]|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;

/**
 * The privacy policy `/<lang>/privacy/` and the license `/<lang>/license/`: one layout, text from the dictionary
 * block named like the page. `/privacy` is the address the app stores link to; `/license` is the one in the Linux app's metainfo.
 */
@Component({
    selector: 'app-legal-page',
    imports: [LayoutComponent, GetAppComponent],
    template: `
        @let p = i18n.t()[page()];
        <app-layout>
        <div class="wrap legal">
            <h1>{{ p.title }}</h1>
            <p class="updated">{{ p.updated }}</p>
            <p class="intro">{{ p.intro }}</p>
            @for (section of p.sections; track $index) {
                <section>
                    <h2>{{ section.title }}</h2>
                    @for (paragraph of section.paragraphs; track $index) {
                        <p>
                            @for (part of parts(paragraph); track $index) {
                                @if (part.href) {
                                    <a [href]="part.href" dir="ltr">{{ part.text }}</a>
                                } @else {
                                    {{ part.text }}
                                }
                            }
                        </p>
                    }
                    @if (section.items.length) {
                        <ul>
                            @for (item of section.items; track $index) {
                                <li>
                                    @for (part of parts(item); track $index) {
                                        @if (part.href) {
                                            <a [href]="part.href" dir="ltr">{{ part.text }}</a>
                                        } @else {
                                            {{ part.text }}
                                        }
                                    }
                                </li>
                            }
                        </ul>
                    }
                </section>
            }
            <app-get-app class="cta" [label]="i18n.t().download.title" />
        </div>
        </app-layout>
    `,
    styles: `
        .legal { max-width: 780px; padding-block: 56px 72px; }
        h1 { margin-bottom: 8px; }
        .updated { margin-bottom: 28px; color: var(--ink-muted); font-size: 17px; }
        h1 { font-size: clamp(38px, 5vw, 50px); }
        .intro { margin-bottom: 8px; font-size: 21px; }
        section { margin-top: 36px; }
        h2 { margin-bottom: 12px; font-size: 28px; }
        p { margin: 0 0 12px; }
        ul { display: grid; gap: 8px; margin: 0 0 12px; padding-inline-start: 22px; }
        a { overflow-wrap: anywhere; }
        .cta { width: fit-content; margin-top: 48px; }
    `,
})
export class LegalPageComponent {
    readonly i18n = inject(I18nService);
    readonly page = computed(() => (this.i18n.page() === 'license' ? 'license' : 'privacy'));

    /** `split` with a capturing group alternates text and matches: odd positions are links. */
    parts(text: string): TextPart[] {
        return text
            .split(LINKABLE)
            .map((part, index) =>
                index % 2 ? { text: part, href: part.startsWith('http') ? part : `mailto:${part}` } : { text: part },
            )
            .filter((part) => part.text !== '');
    }
}
