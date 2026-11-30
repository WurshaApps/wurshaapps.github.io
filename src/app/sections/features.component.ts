import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChildren } from '@angular/core';
import { I18nService } from '../i18n/i18n.service';
import type { SceneId, SectionId } from '../i18n/translations';
import { sceneImage } from '../shared/catalog';
import { DeviceComponent } from '../shared/device.component';
import { RevealDirective, TiltDirective } from '../shared/motion';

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
 * «أبواب التطبيق»: four tabs (ARIA tabs pattern, arrow keys move between them), each with its points and its
 * screenshots as phones fanned in 3D, the chosen one in front (the chips or a click on a phone bring another forward). Every panel is in the prerendered page; only the selected one is visible.
 */
@Component({
    selector: 'app-features',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DeviceComponent, TiltDirective, RevealDirective],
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
                <div class="card panel" appReveal role="tabpanel" [id]="'panel-' + tab.id" [attr.aria-labelledby]="'tab-' + tab.id" [hidden]="tab.id !== selected()">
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
                    <div class="stage" appTilt>
                        @let front = shotOf(tab.id, tab.shots);
                        @for (shot of tab.shots; track shot) {
                            @let d = depth(tab.shots, shot, front);
                            <app-device
                                class="shot"
                                [class.front]="d === 0"
                                [style.--d]="d"
                                [style.--side]="side(tab.shots, shot, front)"
                                [src]="image(shot)"
                                [shot]="shot"
                                [alt]="d === 0 ? alts[shot] : ''"
                                [attr.aria-hidden]="d === 0 ? null : 'true'"
                                [reflect]="d === 0"
                                (click)="pick(tab.id, shot)" />
                        }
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
        /* The tab's screens fanned in 3D: the chosen one in front, the others turned away behind it. */
        .stage { position: relative; display: grid; place-items: center; min-height: 640px; padding: 40px 24px 96px; overflow: hidden; background: radial-gradient(ellipse at 50% 35%, rgb(255 255 255 / 0.7), transparent 60%), var(--lattice-light), var(--brand-soft); perspective: 1400px; }
        .stage::after { content: ''; position: absolute; inset: auto 0 0; height: 26%; background: linear-gradient(to top, rgb(13 72 74 / 0.08), transparent); pointer-events: none; }
        .shot { grid-area: 1 / 1; width: 250px; cursor: pointer; transition: transform 0.8s cubic-bezier(0.2, 0.7, 0.2, 1), opacity 0.6s, filter 0.6s; transform: translateX(calc(var(--side) * 46%)) scale(calc(1 - var(--d) * 0.14)); --ry: calc(var(--side) * -24deg); z-index: calc(10 - var(--d)); opacity: calc(1 - var(--d) * 0.25); filter: saturate(calc(1 - var(--d) * 0.3)) brightness(calc(1 - var(--d) * 0.06)); }
        .shot.front { cursor: default; animation: float 7s ease-in-out infinite; }
        .shot:not(.front):hover { opacity: 0.95; }
        .panel:not([hidden]) .copy > * { animation: rise 0.6s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
        .panel:not([hidden]) .copy > :nth-child(2) { animation-delay: 0.05s; }
        .panel:not([hidden]) .copy > :nth-child(3) { animation-delay: 0.1s; }
        .panel:not([hidden]) .copy > :nth-child(4) { animation-delay: 0.15s; }
        .panel:not([hidden]) .copy > :nth-child(5) { animation-delay: 0.2s; }
        .panel:not([hidden]) .shot { animation: deal 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) both; animation-delay: calc(var(--d) * 0.08s); }
        .panel:not([hidden]) .shot.front { animation: deal 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) both, float 7s ease-in-out 0.9s infinite; }
        @keyframes deal { from { opacity: 0; translate: 0 50px; rotate: x 20deg; } }
        @media (max-width: 860px) {
            .panel { grid-template-columns: minmax(0, 1fr); }
            .stage { min-height: 0; padding: 32px 16px 72px; }
            .shot { width: 200px; transform: translateX(calc(var(--side) * 38%)) scale(calc(1 - var(--d) * 0.14)); }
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
    /** How far a screen sits behind the front one (0 = front): the others alternate sides, nearest first. */
    depth(shots: SceneId[], shot: SceneId, front: SceneId) {
        const i = this.behind(shots, shot, front);
        return i < 0 ? 0 : Math.floor(i / 2) + 1;
    }
    /** Which side it fans out to: 0 in front, then the end side (-1, left on an RTL page) and the start side (1) in turn. */
    side(shots: SceneId[], shot: SceneId, front: SceneId) {
        const i = this.behind(shots, shot, front);
        return i < 0 ? 0 : i % 2 === 0 ? -1 : 1;
    }
    private behind(shots: SceneId[], shot: SceneId, front: SceneId) {
        return shot === front ? -1 : shots.filter((s) => s !== front).indexOf(shot);
    }
    image(shot: SceneId) {
        return sceneImage(shot, this.i18n.lang());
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
