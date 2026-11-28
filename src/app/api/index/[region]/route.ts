import { NextResponse } from "next/server";
import { REGIONS, type Region } from "@/lib/regions";
import { searchIndex } from "@/lib/search-index";

// One CDN-cached JSON per market (six hours, then served stale for a day while one request refreshes it). Keystrokes and
// collection pages never reach a function: the browser fetches this once.
export const dynamic = "force-dynamic";

export function GET(_req: Request, { params }: { params: { region: string } }) {
  const r = params.region.toUpperCase() as Region;
  if (!REGIONS.includes(r)) return NextResponse.json({ error: "unknown market" }, { status: 404 });
  return NextResponse.json(searchIndex(r), { headers: { "Cache-Control": "public, max-age=3600", "Vercel-CDN-Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400" } });
}
