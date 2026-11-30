import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { IconComponent } from './icon.component';

/**
 * The pill search field of the list pages. It filters what the page already shows, so the prerendered page lists
 * everything and works without script; the field only narrows it.
 */
@Component({
    selector: 'app-search-field',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [IconComponent],
    template: `
        <div class="field" role="search">
            <app-icon name="search" [size]="22" [stroke]="1.8" />
            <label class="visually-hidden" [attr.for]="id()">{{ label() }}</label>
            <input
                type="search"
                [id]="id()"
                [placeholder]="label()"
                autocomplete="off"
                enterkeyhint="search"
                [value]="query()"
                (input)="query.set($any($event.target).value)" />
        </div>
    `,
    styles: `
        .field { display: flex; align-items: center; gap: 10px; max-width: 560px; height: 52px; margin-top: 8px; padding-inline: 20px; border-radius: 999px; background: var(--surface); color: var(--ink-muted); }
        .field:focus-within { outline: 2px solid var(--gold-bright); outline-offset: 2px; }
        input { flex: 1; min-width: 0; height: 100%; border: 0; background: none; color: var(--ink); font: inherit; font-size: 20px; }
        input:focus { outline: none; }
        input::placeholder { color: var(--ink-muted); }
    `,
})
export class SearchFieldComponent {
    readonly label = input.required<string>();
    readonly id = input('search');
    readonly query = model('');
}
