import type { Lang } from '../i18n/locales';

/** The router link of a site path under `/<lang>/` (`''` is the home page, `mushafs/madina/` a Mushaf's page). */
export function sitePath(lang: Lang, path: string): string {
    const rest = path.replace(/^\/|\/$/g, '');
    return rest ? `/${lang}/${rest}` : `/${lang}`;
}
