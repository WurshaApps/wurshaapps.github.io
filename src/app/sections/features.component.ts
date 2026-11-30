import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChildren } from '@angular/core';
import { I18nService } from '../i18n/i18n.service';
import type { SceneId, SectionId } from '../i18n/translations';
import { sceneImage } from '../shared/catalog';

/** Short names of the screenshots, shown as the panel's picture switcher. */
const SHOT_ALTS: Record<SceneId, string> = {
    night: 'الوضع الليلي',
    tracks: 'الختمات',
    share: 'مشاركة الآية',
    tartil: 'الترتيل',
    radio: 'الإذاعة',
    tv: 'التلفاز',
    memorize: 'التكرار',
    recite: 'التسميع',
    meaning: 'التفسير',
    athkar: 'الأذكار',
};

/**
 * «أبواب التطبيق»: four tabs (ARIA tabs pattern, arrow keys move between them), each with its points and a phone
 * showing one of its screenshots. Every panel is in the prerendered page; only the selected one is visible.
 */
@Component({
    selector: 'app-features',
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        @let t = i18n.t().features;
        <section id="features" class="wrap block" aria-labelledby="features-title">
            <div class="top">
                <div class="section-head">
                    <h2 id="features-title">{{ t.title }}</h2>
                    <p>{{ t.subtitle }}</p>
                </div>
                <div class="tabs" role="tablist" [attr.aria-label]="t.title">
                    @for (tab of t.tabs; track tab.id) {
                        <button
                            #tabButton
                            type="button"
                            role="tab"
                            [id]="'tab-' + tab.id"
                            [attr.aria-controls]="'panel-' + tab.id"
                            [attr.aria-selected]="tab.id === selected()"
                            [tabIndex]="tab.id === selected() ? 0 : -1"
                            (click)="select(tab.id)"
                            (keydown)="keys($event)">
                            {{ tab.label }}
                        </button>
                    }
                </div>
            </div>
            @for (tab of t.tabs; track tab.id) {
                <div class="card panel" role="tabpanel" [id]="'panel-' + tab.id" [attr.aria-labelledby]="'tab-' + tab.id" [hidden]="tab.id !== selected()">
                    <div class="copy">
                        <span class="tag tag--gold">{{ tab.label }}</span>
                        <h3>{{ i18n.fill(tab.title) }}</h3>
                        <p class="lede">{{ tab.lede }}</p>
                        <ul>
                            @for (point of tab.points; track $index) {
                                <li>{{ i18n.fill(point) }}</li>
                            }
                        </ul>
                        @if (tab.note) {
                            <p class="note">{{ tab.note }}</p>
                        }
                        @if (tab.shots.length > 1) {
                            <div class="shots" role="group" [attr.aria-label]="tab.label">
                                @for (shot of tab.shots; track shot) {
                                    <button type="button" class="chip" [attr.aria-pressed]="shot === shotOf(tab.id, tab.shots)" (click)="pick(tab.id, shot)">
                                        {{ alts[shot] }}
                                    </button>
                                }
                            </div>
                        }
                    </div>
                    <div class="stage">
                        @let shot = shotOf(tab.id, tab.shots);
                        <div class="phone">
                            <img [src]="image(shot)" [alt]="alts[shot]" width="560" height="1229" loading="lazy" />
                        </div>
                    </div>
                </div>
            }
        </section>
    `,
    styles: `
        .block { display: flex; flex-direction: column; gap: 28px; padding-block: 64px 24px; }
        .top { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 20px; }
        .tabs { display: flex; flex-wrap: wrap; gap: 4px; padding: 4px; border-radius: 28px; background: var(--surface-2); }
        [role='tab'] { min-height: 48px; padding: 0 24px; border: 0; border-radius: 999px; background: transparent; color: var(--ink-muted); font-size: 20px; font-weight: 600; cursor: pointer; }
        [role='tab'][aria-selected='true'] { background: var(--surface); color: var(--on-brand-soft); font-weight: 700; box-shadow: 0 1px 3px rgb(13 72 74 / 0.2); }
        .panel { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); overflow: hidden; border-radius: 22px; }
        .panel[hidden] { display: none; }
        .copy { display: flex; flex-direction: column; gap: 18px; min-width: 0; padding: clamp(24px, 4vw, 48px); }
        h3 { font-size: clamp(30px, 3.4vw, 40px); }
        .lede { max-width: 560px; color: var(--ink-muted); font-size: 21px; }
        ul { display: flex; flex-direction: column; gap: 14px; margin: 6px 0 0; padding: 0; list-style: none; }
        li { display: flex; gap: 14px; align-items: flex-start; font-size: 20px; line-height: 1.45; }
        li::before { content: ''; flex-shrink: 0; width: 7px; height: 7px; margin-top: 12px; background: var(--brand); transform: rotate(45deg); }
        .note { padding-inline-start: 12px; border-inline-start: 3px solid var(--gold); color: var(--ink-muted); font-size: 18px; }
        .shots { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
        .shots .chip { font-size: 17px; }
        .stage { display: flex; align-items: flex-end; justify-content: center; min-height: 520px; padding: 40px 40px 0; background-color: var(--brand-soft); background-image: var(--lattice-light); }
        .phone { width: 270px; max-width: 100%; padding: 8px 8px 0; border-radius: 40px 40px 0 0; background: #0a1f20; box-shadow: 0 -10px 40px rgb(13 72 74 / 0.25); }
        .phone img { width: 100%; height: 480px; object-fit: cover; object-position: top; border-radius: 32px 32px 0 0; }
        @media (max-width: 860px) {
            .panel { grid-template-columns: minmax(0, 1fr); }
            .stage { min-height: 0; padding: 28px 28px 0; }
            .phone { width: 220px; }
            .phone img { height: 380px; }
            .tabs { width: 100%; }
            [role='tab'] { flex: 1; padding: 0 12px; }
        }
    `,
})
export class FeaturesComponent {
    readonly i18n = inject(I18nService);
    readonly alts = SHOT_ALTS;
    readonly selected = signal<SectionId>('read');
    private readonly shots = signal<Partial<Record<SectionId, SceneId>>>({});
    private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');
    private readonly ids = computed(() => this.i18n.t().features.tabs.map((t) => t.id));

    select(id: SectionId) {
        this.selected.set(id);
    }
    pick(id: SectionId, shot: SceneId) {
        this.shots.update((s) => ({ ...s, [id]: shot }));
    }
    shotOf(id: SectionId, shots: SceneId[]): SceneId {
        return this.shots()[id] ?? shots[0];
    }
    image(shot: SceneId) {
        return sceneImage(shot, 'rtl');
    }

    /** Arrow keys move along the tabs (the right arrow goes back on an RTL page), Home and End to the ends. */
    keys(event: KeyboardEvent) {
        const ids = this.ids();
        const at = ids.indexOf(this.selected());
        const step = { ArrowLeft: 1, ArrowRight: -1 }[event.key as 'ArrowLeft' | 'ArrowRight'];
        const next = step !== undefined ? (at + step + ids.length) % ids.length : event.key === 'Home' ? 0 : event.key === 'End' ? ids.length - 1 : -1;
        if (next < 0) return;
        event.preventDefault();
        this.select(ids[next]);
        this.buttons()[next]?.nativeElement.focus();
    }
}
