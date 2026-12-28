import { NextResponse } from "next/server";
import { REGIONS, type Region } from "@/lib/regions";
import { deals, retiringSoon } from "@/lib/data";
import { ebaySearchUrl } from "@/lib/affiliate";
import { photoAt } from "@/lib/images";

// The takeover pop-up's tiles (components/SiteTakeover.tsx, owner 2026-12-16): the market's biggest deals under RRP, then sets
// LEGO flags as retiring soon, with a photo, each a tagged eBay Buy It Now search for that set (placement `takeover`; no eBay price
// is claimed, Brick has no eBay data). eBay only, never Amazon in a pop-up. The same answer for every visitor, held by the CDN.
export const dynamic = "force-dynamic";

export function GET(_req: Request, { params }: { params: { region: string } }) {
  const r = params.region.toUpperCase() as Region;
  if (!REGIONS.includes(r)) return NextResponse.json({ error: "unknown market" }, { status: 404 });
  const seen = new Set<string>();
  const tiles: { key: string; href: string; image: string; name: string }[] = [];
  for (const v of [...deals(r).slice(0, 16), ...retiringSoon(r).slice(0, 24)]) {
    if (tiles.length >= 24 || !v.image || seen.has(v.set.n)) continue;
    const href = ebaySearchUrl(r, v.set.n, v.set.name, "takeover");
    if (!href) continue;
    seen.add(v.set.n);
    tiles.push({ key: v.set.n, href, image: photoAt(v.image, "tile"), name: `${v.set.n} ${v.set.name}` });
  }
  return NextResponse.json(
    { tiles },
    { headers: { "X-Robots-Tag": "noindex", "Cache-Control": "public, max-age=3600", "Vercel-CDN-Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400" } },
  );
}
