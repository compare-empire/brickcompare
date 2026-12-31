import { NextResponse } from "next/server";
import { history, setView } from "@/lib/data";
import { REGIONS, type Region } from "@/lib/regions";

// A set's full price history in one market: asked for by a Premium member's browser when it opens 30D, 3M or All
// (components/HistoryRanges.tsx). The page and the quick view carry the last 7 days only. The stores' own prices, never eBay's or
// Amazon's. CDN-cached like a page.
export const dynamic = "force-dynamic";
const CDN = { "Cache-Control": "public, max-age=1800", "Vercel-CDN-Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400", "X-Robots-Tag": "noindex" };

export function GET(_req: Request, { params }: { params: { region: string; n: string } }) {
  const r = params.region.toUpperCase() as Region;
  if (!REGIONS.includes(r) || !/^\d{3,7}$/.test(params.n)) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (!setView(params.n, r)) return NextResponse.json({ error: "not found" }, { status: 404, headers: CDN });
  return NextResponse.json({ history: history(params.n, r) }, { headers: CDN });
}
