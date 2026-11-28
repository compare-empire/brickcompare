import { allSets, change, prices, setView } from "./data";
import type { Region } from "./regions";
import { setSlug } from "./themes";

/** [number, name, theme, year, lowest price cents or 0, slug, retiring soon 1/0] for every set priced here or from 2015 on. */
export type IndexRow = [string, string, string, number, number, string, number];

export function searchIndex(region: Region): IndexRow[] {
  const p = prices(region).sets;
  const out: IndexRow[] = [];
  for (const s of allSets()) {
    if (!p[s.n] && s.year < 2015) continue;
    const v = p[s.n] ? setView(s.n, region) : null;
    out.push([s.n, s.name, s.theme, s.year, v?.best ?? 0, setSlug(s.n, s.name), v?.retiringSoon ? 1 : 0]);
  }
  return out;
}

/** For the collection: { set: [lowest in-stock price now, the lowest 30 days ago] }, cents. */
export function values(region: Region): Record<string, [number | null, number | null]> {
  const out: Record<string, [number | null, number | null]> = {};
  for (const n of Object.keys(prices(region).sets)) {
    const v = setView(n, region);
    if (!v?.best) continue;
    const c = change(n, region, 30, v.best);
    out[n] = [v.best, c ? Math.round(v.best / (1 + c.pct / 100)) : null];
  }
  return out;
}
