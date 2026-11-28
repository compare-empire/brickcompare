// This site's feed for the family's shared alert service (format pinned in the service's lib/sister-alerts/feed.ts): every set
// with a store row, its lowest IN-STOCK store price per market in that market's own cents (LEGO.com counts as a store; never eBay,
// Amazon or a conversion), and a few real deals (store price under LEGO's RRP, labelled as such).
import { allSets, deals, prices, setView } from "./data";
import { REGIONS } from "./regions";
import { setSlug } from "./themes";

export interface AlertFeed {
  v: 1;
  site: "brick";
  generatedAt: string;
  items: Record<string, { n: string; u: string; p: Partial<Record<string, number>> }>;
  deals: { n: string; u: string; r: string; p: number; ref?: number; refLabel?: string }[];
}

export function buildAlertFeed(now = new Date()): AlertFeed {
  const items: AlertFeed["items"] = {};
  const byN = new Map(allSets().map((s) => [s.n, s]));
  for (const r of REGIONS) {
    for (const n of Object.keys(prices(r).sets)) {
      const s = byN.get(n);
      if (!s) continue;
      const v = setView(n, r);
      if (!v || !v.rows.length) continue;
      const it = (items[n] ??= { n: `LEGO ${s.n} ${s.name}`, u: `/{r}/set/${setSlug(s.n, s.name)}`, p: {} });
      if (v.best) it.p[r] = v.best;
    }
  }
  const out: AlertFeed["deals"] = [];
  for (const r of REGIONS)
    for (const d of deals(r).slice(0, 3)) out.push({ n: `LEGO ${d.set.n} ${d.set.name}`, u: `/{r}/set/${d.slug}`, r, p: d.best!, ...(d.rrp ? { ref: d.rrp, refLabel: "LEGO RRP" } : {}) });
  return { v: 1, site: "brick", generatedAt: now.toISOString(), items, deals: out };
}
