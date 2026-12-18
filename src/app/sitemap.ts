import type { MetadataRoute } from "next";
import { SITE } from "@/site.config";
import { BANDS, deals, inBand, isIndexable, pricedSets, retiringSoon, setsOfYear, themes, years } from "@/lib/data";
import { regionPath, REGIONS } from "@/lib/regions";
import { GUIDES } from "@/views/Guides";

// Only pages we want in Google: a set page only in a market where 2+ stores have it in stock, themes with 2+ such sets. lastmod is
// left out rather than "today" for everything (the sitemap does not churn).
export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const out: MetadataRoute.Sitemap = [];
  const add = (path: string) => out.push({ url: `${SITE.url}${path}` });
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
    for (const v of sets) add(regionPath(r, `/set/${v.slug}`));
  }
  for (const p of ["/about", "/contact", "/methodology", "/list-your-store"]) add(p);
  add("/guides");
  for (const g of GUIDES) add(`/guides/${g.slug}`);
  return out;
}
