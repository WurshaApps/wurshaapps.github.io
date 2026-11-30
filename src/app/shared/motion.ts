import { DOCUMENT, DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

const reducedMotion = (win: Window | null) => !win || win.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Tilts the 3D objects inside the host towards the pointer: sets `--tilt-x` / `--tilt-y` (-1…1) on the host, which
 * `app-device` and the hero's spread read. Mouse and pen only (a finger scrolls), never with reduced motion.
 */
@Directive({
    selector: '[appTilt]',
    host: {
        '(pointermove)': 'move($event)',
        '(pointerleave)': 'reset()',
    },
})
export class TiltDirective {
    private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly win = inject(DOCUMENT).defaultView;
    private frame = 0;

    move(event: PointerEvent) {
        if (event.pointerType === 'touch' || reducedMotion(this.win)) return;
        const r = this.el.nativeElement.getBoundingClientRect();
        const x = ((event.clientX - r.left) / r.width) * 2 - 1;
        const y = ((event.clientY - r.top) / r.height) * 2 - 1;
        cancelAnimationFrame(this.frame);
        this.frame = requestAnimationFrame(() => this.set(x, y));
    }
    reset() {
        cancelAnimationFrame(this.frame);
        this.set(0, 0);
    }
    private set(x: number, y: number) {
        const s = this.el.nativeElement.style;
        s.setProperty('--tilt-x', x.toFixed(3));
        s.setProperty('--tilt-y', y.toFixed(3));
    }
}

/**
 * Fades and lifts the host into view the first time it scrolls into the viewport (`.reveal` → `.reveal.in`, styles in
 * styles.scss). Only in the browser and only below the fold: what the prerendered page shows on load stays as it is, so
 * nothing flashes and the page reads without JavaScript. `appReveal="2"` staggers it (×90 ms).
 */
@Directive({ selector: '[appReveal]' })
export class RevealDirective {
    readonly appReveal = input<string | number>('');

    constructor() {
        const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
        const win = inject(DOCUMENT).defaultView;
        const destroyRef = inject(DestroyRef);
        afterNextRender(() => {
            if (!win || reducedMotion(win) || !('IntersectionObserver' in win)) return;
            if (el.getBoundingClientRect().top < win.innerHeight) return;
            el.classList.add('reveal');
            el.style.setProperty('--reveal-delay', `${Number(this.appReveal() || 0) * 90}ms`);
            const io = new IntersectionObserver(
                (entries) => {
                    if (!entries.some((e) => e.isIntersecting)) return;
                    el.classList.add('in');
                    io.disconnect();
                },
                { rootMargin: '0px 0px -12% 0px' },
            );
            io.observe(el);
            destroyRef.onDestroy(() => io.disconnect());
        });
    }
}
