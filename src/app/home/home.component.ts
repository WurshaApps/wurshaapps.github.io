import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BandComponent } from '../sections/band.component';
import { DownloadComponent } from '../sections/download.component';
import { FeaturesComponent } from '../sections/features.component';
import { HeroComponent } from '../sections/hero.component';
import { TilesComponent } from '../sections/tiles.component';
import { LayoutComponent } from '../shared/layout.component';

/** The home page, about the main app only (specs/website-redesign.md §4). */
@Component({
    selector: 'app-home',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [LayoutComponent, HeroComponent, TilesComponent, FeaturesComponent, DownloadComponent, BandComponent],
    template: `
        <app-layout>
            <app-hero />
            <app-tiles />
            <app-features />
            <app-download />
            <app-band />
        </app-layout>
    `,
})
export class HomeComponent {}
