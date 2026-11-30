import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../shared/motion';
import { I18nService } from '../i18n/i18n.service';
import type { SectionId } from '../i18n/translations';
import { IconComponent, type IconName } from '../shared/icon.component';

/** «أقسام التطبيق»: one tile per part of the app, leading to its catalog page (or its feature tab). */
const TILES: { id: SectionId; icon: IconName; link: string[]; fragment?: string }[] = [
    { id: 'read', icon: 'mushaf', link: ['mushafs'] },
    { id: 'listen', icon: 'listen', link: ['recitations'] },
    { id: 'memorize', icon: 'memorize', link: [], fragment: 'features' },
    { id: 'reflect', icon: 'reflect', link: ['library'] },
    { id: 'athkar', icon: 'athkar', link: ['athkar'] },
    { id: 'radio', icon: 'radio', link: ['radio'] },
];

@Component({
    selector: 'app-tiles',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, IconComponent, RevealDirective],
    template: `
        @let t = i18n.t().sections;
        <section id="sections" class="wrap block" aria-labelledby="sections-title">
            <div class="section-head" appReveal>
                <h2 id="sections-title">{{ t.title }}</h2>
                <p>{{ t.subtitle }}</p>
            </div>
            <div class="grid">
                @for (tile of tiles; track tile.id; let i = $index) {
                    <a class="card tile-card" [appReveal]="i % 3" [routerLink]="['/', i18n.lang(), ...tile.link]" [fragment]="tile.fragment">
                        <span class="ic"><app-icon [name]="tile.icon" [size]="28" /></span>
                        <span class="body">
                            <b>{{ t.tiles[tile.id].title }}</b>
                            <span>{{ i18n.fill(t.tiles[tile.id].text) }}</span>
                        </span>
                        <app-icon class="go" name="chevron" [size]="22" [stroke]="2" />
                    </a>
                }
            </div>
        </section>
    `,
    styles: `
        .block { display: flex; flex-direction: column; gap: 28px; padding-block: 72px 24px; }
        .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
        .tile-card { display: flex; align-items: center; gap: 16px; min-height: 96px; padding: 22px; }
        .ic { display: grid; place-items: center; flex-shrink: 0; width: 52px; height: 52px; border-radius: 12px; background: var(--brand-soft); color: var(--on-brand-soft); }
        .body { display: flex; flex: 1; flex-direction: column; min-width: 0; }
        .body b { font-size: 24px; }
        .body span { color: var(--ink-muted); font-size: 17px; line-height: 1.4; }
        .tile-card { color: var(--ink-muted); }
        @media (max-width: 960px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 620px) { .grid { grid-template-columns: minmax(0, 1fr); } .tile-card { min-height: 80px; padding: 16px; } }
    `,
})
export class TilesComponent {
    readonly i18n = inject(I18nService);
    readonly tiles = TILES;
}
