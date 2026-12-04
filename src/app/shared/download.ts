import { DOCUMENT, Injectable, afterNextRender, inject, signal } from '@angular/core';
import { APPS, storeUrl } from './catalog';
import type { IconName } from './icon.component';

/** The download targets the site shows for the main app, in display order. */
export type DevicePlatform = 'ios' | 'android' | 'mac' | 'windows' | 'linux';
export const DEVICE_PLATFORMS: readonly DevicePlatform[] = ['ios', 'android', 'mac', 'windows', 'linux'];
export const PLATFORM_ICONS: Record<DevicePlatform, IconName> = { ios: 'appstore', android: 'play', mac: 'apple', windows: 'windows', linux: 'ubuntu' };

/** The main app (Quran Holder): the one app the site is about. */
export const MAIN_APP = APPS[0];

/**
 * The main app's download for `platform`: the store link (tagged with the site as its source), the installer, the
 * Microsoft Store then the Setup.exe on Windows, or Flathub then the .deb on Linux.
 */
export function downloadUrl(platform: DevicePlatform, lang: string): string | undefined {
    if (platform === 'linux') return storeUrl(MAIN_APP, 'flathub', lang) ?? storeUrl(MAIN_APP, 'linux', lang);
    if (platform === 'windows') return storeUrl(MAIN_APP, 'msstore', lang) ?? storeUrl(MAIN_APP, 'windows', lang);
    return storeUrl(MAIN_APP, platform, lang);
}

/**
 * The file offered beside a store for `platform` (the download section's second link): the Setup.exe when Windows
 * opens the Microsoft Store, the .deb when Linux opens Flathub. Undefined when the platform has one download.
 */
export function altDownloadUrl(platform: DevicePlatform, lang: string): string | undefined {
    if (platform === 'windows' && MAIN_APP.urls.msstore) return storeUrl(MAIN_APP, 'windows', lang);
    if (platform === 'linux' && MAIN_APP.urls.flathub) return storeUrl(MAIN_APP, 'linux', lang);
    return undefined;
}

/** The visitor's platform from the browser, or null. iPads that report themselves as Macs count as iOS. */
export function detectPlatform(userAgent: string, touchPoints: number): DevicePlatform | null {
    if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)) return 'ios';
    if (/Android/.test(userAgent)) return 'android';
    if (/Macintosh|Mac OS X/.test(userAgent)) return 'mac';
    if (/Windows/.test(userAgent)) return 'windows';
    if (/Linux|X11|CrOS/.test(userAgent)) return 'linux';
    return null;
}

/**
 * The visitor's device, known only in the browser and only after the first render, so prerendered pages (and the
 * hydration of them) show the neutral «تنزيل التطبيق» first; the primary buttons then point at the device's store.
 */
@Injectable({ providedIn: 'root' })
export class DeviceService {
    readonly platform = signal<DevicePlatform | null>(null);

    constructor() {
        const window = inject(DOCUMENT).defaultView;
        afterNextRender(() => {
            if (window) this.platform.set(detectPlatform(window.navigator.userAgent, window.navigator.maxTouchPoints ?? 0));
        });
    }
}
