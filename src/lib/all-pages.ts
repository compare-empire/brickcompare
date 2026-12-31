import type { MetadataRoute } from "next";
import { SITE } from "@/site.config";
import { BANDS, deals, inBand, isIndexable, lastMoved, pricedSets, retiringSoon, setsOfYear, themes, years } from "@/lib/data";
import { regionPath, REGIONS } from "@/lib/regions";
import { offeredToGoogle } from "@/lib/sitemap-rules";
import { GUIDES } from "@/views/Guides";
import { listInGoogleCore, setInGoogleCore } from "@/lib/google-core";

// Every page some engine is asked to list (IndexNow sends this whole list); `google` keeps the short list Google reads (lib/google-core.ts).
// Only pages worth listing: a set page only in a market where 2+ stores have it in stock, themes with 2+ such sets. A set
// page is dated the day its lowest price there last moved, so Google reads the changed ones first; every other page carries no date
// rather than "today" (the sitemap does not churn). Pages for shops and partners are not offered (lib/sitemap-rules.ts).
export function allPages(google = false): MetadataRoute.Sitemap {
  const out: MetadataRoute.Sitemap = [];
  const add = (path: string, lastModified?: string) => out.push({ url: `${SITE.url}${path}`, ...(lastModified ? { lastModified } : {}) });
  for (const r of REGIONS) {
    const list = (path: string) => { if (!google || listInGoogleCore(r, path)) add(regionPath(r, path)); };
    const sets = pricedSets(r).filter(isIndexable);
    if (!sets.length) continue;
    list("/");
    if (retiringSoon(r).length) list("/retiring-soon");
    if (deals(r).length) list("/deals");
    list("/themes");
    for (const t of themes(r)) if (sets.filter((v) => v.set.theme === t.theme).length >= 2) list(`/themes/${t.slug}`);
    if (pricedSets(r).length > 50) list("/stats");
    for (const b of BANDS) if (inBand(r, b).length >= 4) list(`/price/${b.slug}`);
    for (const y of years(r)) if (setsOfYear(r, y.year).filter((v) => v.inStockStores >= 2).length >= 4) list(`/years/${y.year}`);
    for (const v of sets) if (!google || setInGoogleCore(r, v.set)) add(regionPath(r, `/set/${v.slug}`), lastMoved(v.set.n, r));
  }
  for (const p of ["/about", "/contact", "/methodology", "/list-your-store"]) add(p);
  add("/guides");
  for (const g of GUIDES) add(`/guides/${g.slug}`);
  const today = new Date().toISOString().slice(0, 10);
  return out.filter((e) => offeredToGoogle(new URL(e.url).pathname, today));
}
