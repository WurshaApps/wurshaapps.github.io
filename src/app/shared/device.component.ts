import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SHOT_COLORS } from './shot-colors';

/**
 * An iPhone drawn in CSS around a clean app screenshot (scripts/import-shots.mjs): a titanium frame with depth, the
 * Dynamic Island, a 9:41 status bar in the screen's own top colour, a glare across the glass, a contact shadow and a
 * soft reflection on the floor. Everything scales with the component's width (container units).
 *
 * The 3D pose comes from the host's CSS custom properties, so a parent can pose, fan or animate it:
 * `--ry` / `--rx` / `--rz` (base rotation), `--tilt-x` / `--tilt-y` (pointer tilt from `appTilt`, -1…1).
 */
@Component({
    selector: 'app-device',
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <div class="pose">
            <div class="body">
                <span class="side" aria-hidden="true"></span>
                <div class="screen">
                    <div class="status" dir="ltr" [class.light]="lightStatus()" [style.background]="color()" aria-hidden="true">
                        <span class="time">9:41</span>
                        <span class="island"></span>
                        <span class="icons">
                            <svg viewBox="0 0 18 12" width="18" height="12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
                            <svg viewBox="0 0 16 12" width="16" height="12"><path d="M8 2.4c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .6 10.4 10.4 0 0 0 .8 3.5L2 4.8a8.6 8.6 0 0 1 6-2.4Zm0 3.5c1.3 0 2.5.5 3.5 1.3l1.2-1.3A7 7 0 0 0 8 4.1a7 7 0 0 0-4.7 1.8l1.2 1.3c1-.8 2.2-1.3 3.5-1.3Zm0 3.4c-.5 0-1 .2-1.3.5L8 11.4l1.3-1.6c-.3-.3-.8-.5-1.3-.5Z" /></svg>
                            <svg viewBox="0 0 27 12" width="27" height="12"><rect x=".5" y=".5" width="22" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".45" /><rect x="2" y="2" width="19" height="8" rx="2" /><rect x="24" y="4" width="2" height="4" rx="1" opacity=".45" /></svg>
                        </span>
                    </div>
                    <img [src]="src()" [alt]="alt()" width="600" height="1214" [attr.loading]="eager() ? null : 'lazy'" [attr.fetchpriority]="eager() ? 'high' : null" />
                    <span class="glare" aria-hidden="true"></span>
                </div>
            </div>
            @if (reflect()) {
                <div class="reflection" aria-hidden="true">
                    <img [src]="src()" alt="" width="600" height="1214" loading="lazy" />
                </div>
            }
        </div>
        <span class="ground" aria-hidden="true"></span>
    `,
    styles: `
        :host {
            --ry: 0deg;
            --rx: 0deg;
            --rz: 0deg;
            position: relative;
            display: block;
            container-type: inline-size;
            perspective: 1800px;
        }
        .pose {
            position: relative;
            transform-style: preserve-3d;
            transform: rotateY(calc(var(--ry) + var(--tilt-x, 0) * 9deg)) rotateX(calc(var(--rx) - var(--tilt-y, 0) * 7deg)) rotateZ(var(--rz));
            transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
        }
        /* The frame: brushed titanium edge, black bezel, rounded like an iPhone 17 Pro Max (430 x 932 pt). */
        .body {
            position: relative;
            padding: 3.2cqw;
            border-radius: 15.5cqw;
            background:
                linear-gradient(145deg, rgb(255 255 255 / 0.5), transparent 22%, transparent 70%, rgb(255 255 255 / 0.25)) border-box,
                linear-gradient(160deg, #6f7a7a, #2a3233 35%, #0e1314 60%, #4c5657) border-box;
            box-shadow:
                inset 0 0 0 0.6cqw #050707,
                inset 0 0 0 0.9cqw rgb(255 255 255 / 0.08),
                0 2cqw 4cqw rgb(4 30 31 / 0.22),
                0 8cqw 16cqw -2cqw rgb(4 30 31 / 0.38),
                0 22cqw 40cqw -10cqw rgb(4 30 31 / 0.45);
            transform-style: preserve-3d;
        }
        /* Its thickness: a darker slab behind the face, seen when the phone turns. */
        .side {
            position: absolute;
            inset: 0;
            border-radius: inherit;
            background: linear-gradient(90deg, #1b2223, #3d4748 50%, #1b2223);
            transform: translateZ(-2.6cqw);
        }
        .screen {
            position: relative;
            overflow: hidden;
            border-radius: 12.4cqw;
            background: #000;
            transform: translateZ(0.2px);
        }
        .status {
            position: relative;
            display: flex;
            align-items: center;
            justify-content: space-between;
            height: 14.4cqw;
            padding: 0 7.5cqw 0 9.5cqw;
            color: #fff;
            font: 600 4cqw/1 -apple-system, 'SF Pro Text', system-ui, sans-serif;
            letter-spacing: 0.01em;
        }
        .status.light { color: #0b0b0b; }
        .status svg { width: auto; height: 2.8cqw; fill: currentColor; }
        .icons { display: flex; align-items: center; gap: 1.4cqw; }
        .island {
            position: absolute;
            top: 2.6cqw;
            left: 50%;
            width: 29cqw;
            height: 8.6cqw;
            border-radius: 99px;
            background: #000;
            transform: translateX(-50%);
        }
        .screen img { display: block; width: 100%; height: auto; }
        /* Light on the glass: a diagonal sheen that slides with the pointer tilt. */
        .glare {
            position: absolute;
            inset: 0;
            pointer-events: none;
            background: linear-gradient(115deg, transparent 30%, rgb(255 255 255 / 0.22) 44%, rgb(255 255 255 / 0.05) 52%, transparent 60%);
            background-size: 250% 250%;
            background-position: calc(60% - var(--tilt-x, 0) * 25%) calc(40% - var(--tilt-y, 0) * 20%);
            mix-blend-mode: soft-light;
            transition: background-position 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
        }
        /* The floor: the screen mirrored and fading, set just under the frame. */
        .reflection {
            position: absolute;
            top: 100%;
            left: 3.2cqw;
            right: 3.2cqw;
            height: 40cqw;
            margin-top: 1.5cqw;
            overflow: hidden;
            border-radius: 12cqw 12cqw 0 0;
            opacity: 0.22;
            transform: scaleY(-1);
            transform-origin: top;
            -webkit-mask-image: linear-gradient(to top, rgb(0 0 0 / 0.8), transparent 75%);
            mask-image: linear-gradient(to top, rgb(0 0 0 / 0.8), transparent 75%);
            filter: blur(1px);
        }
        .reflection img { display: block; width: 100%; height: auto; transform: translateY(calc(-100% + 40cqw)); }
        .ground {
            position: absolute;
            left: 10%;
            right: 10%;
            bottom: -3cqw;
            height: 8cqw;
            border-radius: 50%;
            background: radial-gradient(closest-side, rgb(3 24 25 / 0.45), transparent);
            filter: blur(2cqw);
            transform: translateX(calc(var(--tilt-x, 0) * -6cqw));
            transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
            z-index: -1;
        }
        @media (prefers-reduced-motion: reduce) {
            .pose, .glare, .ground { transition: none; }
        }
    `,
})
export class DeviceComponent {
    readonly src = input.required<string>();
    readonly alt = input('');
    /** The screen's key in SHOT_COLORS, for the status bar's colour. */
    readonly shot = input<string>('');
    readonly reflect = input(true);
    readonly eager = input(false);
    readonly color = computed(() => SHOT_COLORS[this.shot()] ?? '#124748');
    /** Dark icons on a light top. */
    readonly lightStatus = computed(() => {
        const hex = this.color().slice(1);
        const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
        return 0.299 * r + 0.587 * g + 0.114 * b > 150;
    });
}
