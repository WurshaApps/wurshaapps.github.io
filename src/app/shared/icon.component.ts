import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * The site's line icons, drawn on a 24px grid. Outline icons use the stroke, the brand marks (`apple`, `play`,
 * `windows`) and `playButton` are filled. Every icon is decorative (`aria-hidden`): its link or button carries the text.
 */
const ICONS = {
    mushaf: { d: ['M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14C17 4 14 4.5 12 6Zm0 0v14'] },
    listen: {
        d: [
            'M4 14v-2a8 8 0 0 1 16 0v2',
            'M5 14h1a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2Z',
            'M18 14h1a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2Z',
        ],
    },
    memorize: { d: ['M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3Z', 'M5 11a7 7 0 0 0 14 0M12 18v3'] },
    reflect: { d: ['M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z', 'm20 20-3.5-3.5M8 11h6'] },
    athkar: {
        d: [
            'M6.5 5.5a1.75 1.75 0 1 1-3.5 0 1.75 1.75 0 0 1 3.5 0ZM13.75 3.75a1.75 1.75 0 1 1-3.5 0 1.75 1.75 0 0 1 3.5 0ZM21 5.5a1.75 1.75 0 1 1-3.5 0 1.75 1.75 0 0 1 3.5 0ZM6.25 12a1.75 1.75 0 1 1-3.5 0 1.75 1.75 0 0 1 3.5 0ZM21.25 12a1.75 1.75 0 1 1-3.5 0 1.75 1.75 0 0 1 3.5 0Z',
            'M12 13.5a2 2 0 1 0 0 .01M12 15.5V21M10 21h4',
        ],
    },
    radio: {
        d: [
            'M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
            'M8.5 15.5a5 5 0 0 1 0-7M15.5 8.5a5 5 0 0 1 0 7M5.6 18.4a9 9 0 0 1 0-12.8M18.4 5.6a9 9 0 0 1 0 12.8',
        ],
    },
    tv: { d: ['M5 5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z', 'M8 21h8M10 9.5v5l4-2.5z'] },
    library: { d: ['M5 4h4v16H5zM10 4h4v16h-4zM15.5 5.5l3.8-1 3.2 14.6-3.8 1z'] },
    blog: { d: ['M4 5h16v11H8l-4 4z'] },
    search: { d: ['M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z', 'm20 20-3.5-3.5'] },
    chevron: { d: ['m15 18-6-6 6-6'] },
    back: { d: ['m9 18 6-6-6-6'] },
    menu: { d: ['M4 7h16M4 12h16M4 17h16'] },
    close: { d: ['M6 6l12 12M18 6 6 18'] },
    globe: { d: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', 'M3.5 9h17M3.5 15h17M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z'] },
    check: { d: ['M5 12.5 10 17l9-10'] },
    download: { d: ['M12 3v12m0 0-4-4m4 4 4-4M5 21h14'] },
    mac: { d: ['M4 5h16v10H4zM2 18h20'] },
    linux: { d: ['M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12 4 7.5'] },
    playButton: { fill: true, d: ['M8 5v14l11-7z'] },
    apple: {
        fill: true,
        d: [
            'M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1ZM13.9 5c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.1.1 2.3-.6 3-1.5Z',
        ],
    },
    play: {
        fill: true,
        // The Google Play mark (Simple Icons, CC0).
        d: [
            'M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z',
        ],
    },
    windows: { fill: true, d: ['M3 5.5 10 4.5v7H3zM11 4.3 21 3v8.5H11zM3 12.5h7v7L3 18.5zM11 12.5h10V21l-10-1.4z'] },
} satisfies Record<string, { d: string[]; fill?: boolean }>;

export type IconName = keyof typeof ICONS;

@Component({
    selector: 'app-icon',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { 'aria-hidden': 'true', style: 'display: contents' },
    template: `
        <svg
            viewBox="0 0 24 24"
            [attr.width]="size()"
            [attr.height]="size()"
            [attr.fill]="icon().fill ? 'currentColor' : 'none'"
            [attr.stroke]="icon().fill ? null : 'currentColor'"
            [attr.stroke-width]="icon().fill ? null : stroke()"
            stroke-linecap="round"
            stroke-linejoin="round"
            focusable="false">
            @for (d of icon().d; track $index) {
                <path [attr.d]="d" />
            }
        </svg>
    `,
    styles: `svg { flex-shrink: 0; }`,
})
export class IconComponent {
    readonly name = input.required<IconName>();
    readonly size = input(24);
    readonly stroke = input(1.7);
    readonly icon = computed<{ d: string[]; fill?: boolean }>(() => ICONS[this.name()]);
}
