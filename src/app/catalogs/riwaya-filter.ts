/**
 * The riwaya chips of the recitation pages: the riwayat with the most reciters, then «روايات أخرى» for the rest.
 * `null` is every riwaya, `'other'` the rest.
 */
export type RiwayaFilter = string | null;
export const OTHER = 'other';

export function topRiwayat(riwayatOf: string[][], max = 6): { name: string; count: number }[] {
    const counts = new Map<string, number>();
    for (const list of riwayatOf) for (const r of new Set(list)) counts.set(r, (counts.get(r) ?? 0) + 1);
    return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, max);
}

export function matchesRiwaya(riwayat: string[], filter: RiwayaFilter, top: string[]): boolean {
    if (filter === null) return true;
    if (filter === OTHER) return riwayat.some((r) => !top.includes(r));
    return riwayat.includes(filter);
}
