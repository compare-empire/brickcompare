// What the two Amazon scripts share: the US sets worth an Amazon look, read from data/prices/us.json (the import's own output),
// most stores first, retiring-soon first among equals, with the reference price a found Amazon price is held to (LEGO's RRP, else
// the median of the in-stock store prices).
import { existsSync, readFileSync } from "node:fs";
import type { Region } from "../src/lib/regions";

interface Row { s: string; p: number; st: boolean }
interface SetPrices { o: Row[]; lego?: { rrp?: number | null; retiringSoon?: boolean; name?: string } }

export function amazonCandidates(region: Region): { n: string; ref: number | null }[] {
  const f = `data/prices/${region.toLowerCase()}.json`;
  if (!existsSync(f)) return [];
  const sets = (JSON.parse(readFileSync(f, "utf8")) as { sets: Record<string, SetPrices> }).sets;
  return Object.entries(sets)
    .map(([n, sp]) => {
      const ins = sp.o.filter((o) => o.st).map((o) => o.p).sort((a, b) => a - b);
      const med = ins.length ? ins[ins.length >> 1] : null;
      return { n, stores: ins.length, rs: !!sp.lego?.retiringSoon, ref: sp.lego?.rrp ?? med, listed: ins.length > 0 || !!sp.lego };
    })
    .filter((x) => x.listed && x.ref)
    .sort((a, b) => b.stores - a.stores || Number(b.rs) - Number(a.rs) || (b.ref ?? 0) - (a.ref ?? 0))
    .map(({ n, ref }) => ({ n, ref }));
}
