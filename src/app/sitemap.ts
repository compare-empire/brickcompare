import type { MetadataRoute } from "next";
import { SITE } from "@/site.config";
import { BANDS, deals, inBand, isIndexable, lastMoved, pricedSets, retiringSoon, setsOfYear, themes, years } from "@/lib/data";
import { regionPath, REGIONS } from "@/lib/regions";
import { offeredToGoogle } from "@/lib/sitemap-rules";
import { GUIDES } from "@/views/Guides";

// Only pages we want in Google: a set page only in a market where 2+ stores have it in stock, themes with 2+ such sets. A set
// page is dated the day its lowest price there last moved, so Google reads the changed ones first; every other page carries no date
// rather than "today" (the sitemap does not churn). Pages for shops and partners are not offered (lib/sitemap-rules.ts).
export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const out: MetadataRoute.Sitemap = [];
  const add = (path: string, lastModified?: string) => out.push({ url: `${SITE.url}${path}`, ...(lastModified ? { lastModified } : {}) });
  for (const r of REGIONS) {
    const sets = pricedSets(r).filter(isIndexable);
    if (!sets.length) continue;
    add(regionPath(r, "/"));
    if (retiringSoon(r).length) add(regionPath(r, "/retiring-soon"));
    if (deals(r).length) add(regionPath(r, "/deals"));
    add(regionPath(r, "/themes"));
    for (const t of themes(r)) if (sets.filter((v) => v.set.theme === t.theme).length >= 2) add(regionPath(r, `/themes/${t.slug}`));
    if (pricedSets(r).length > 50) add(regionPath(r, "/stats"));
    for (const b of BANDS) if (inBand(r, b).length >= 4) add(regionPath(r, `/price/${b.slug}`));
    for (const y of years(r)) if (setsOfYear(r, y.year).filter((v) => v.inStockStores >= 2).length >= 4) add(regionPath(r, `/years/${y.year}`));
    for (const v of sets) add(regionPath(r, `/set/${v.slug}`), lastMoved(v.set.n, r));
  }
  for (const p of ["/about", "/contact", "/methodology", "/list-your-store"]) add(p);
  add("/guides");
  for (const g of GUIDES) add(`/guides/${g.slug}`);
  const today = new Date().toISOString().slice(0, 10);
  return out.filter((e) => offeredToGoogle(new URL(e.url).pathname, today));
}
