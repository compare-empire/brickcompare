import { NextResponse } from "next/server";
import { history, setView } from "@/lib/data";
import { weekOfHistory } from "@/lib/history-week";
import { amazonSearchUrl, ebaySearchUrl, storeUrl } from "@/lib/affiliate";
import { REGIONS, regionPath, type Region } from "@/lib/regions";

// The quick view's data for one set in one market (DexCompare's quick view): the same rows the set page shows, eBay and Amazon
// first as tagged search links with no price, then every store cheapest in stock first. CDN-cached like a page.
export const dynamic = "force-dynamic";
const CDN = { "Cache-Control": "public, max-age=1800", "Vercel-CDN-Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400" };

export function GET(_req: Request, { params }: { params: { region: string; n: string } }) {
  const r = params.region.toUpperCase() as Region;
  if (!REGIONS.includes(r) || !/^\d{3,7}$/.test(params.n)) return NextResponse.json({ error: "not found" }, { status: 404 });
  const v = setView(params.n, r);
  if (!v) return NextResponse.json({ error: "not found" }, { status: 404, headers: CDN });
  return NextResponse.json(
    {
      n: v.set.n,
      name: v.set.name,
      theme: v.set.theme,
      pieces: v.set.pieces,
      year: v.set.year,
      figs: v.set.figs?.length ?? 0,
      image: v.image,
      href: regionPath(r, `/set/${v.slug}`),
      best: v.best,
      rrp: v.rrp,
      vsRrp: v.vsRrp,
      retiringSoon: v.retiringSoon,
      // The lowest in-stock price each day, the set page's own chart data (owner, 2026-12-28: the history above the rows): the last
      // 7 days, whoever asks. A member's browser reads /api/history for the rest (lib/history-access.ts).
      history: weekOfHistory(history(v.set.n, r)),
      ebay: ebaySearchUrl(r, v.set.n, v.set.name, "quick"),
      amazon: amazonSearchUrl(r, v.set.n, "quick"),
      rows: v.rows.slice(0, 12).map((x) => ({ id: x.store.id, store: x.store.name, price: x.price, inStock: x.inStock, url: storeUrl(x.url), seen: x.seen, cheapest: x === v.bestRow })),
      more: Math.max(0, v.rows.length - 12),
    },
    { headers: CDN },
  );
}
