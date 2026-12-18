import { SITE } from "@/site.config";
import { deals, isIndexable, meta, pricedSets, retiringSoon, themes } from "@/lib/data";
import { money, REGION, regionPath, REGIONS, type Region } from "@/lib/regions";
import { GUIDES } from "@/views/Guides";

// /llms.txt (llmstxt.org): a plain map of the site for AI answer engines (AEO review, 2026-12-18), from the same files as the
// pages. Claims only what the pages show: today's store prices in each store's own currency, LEGO's RRP and LEGO.com's own
// "retiring soon" flag. Dynamic like every page here, held by the CDN six hours (no ISR, tests/core.test.ts).
export const dynamic = "force-dynamic";

const line = (r: Region, v: ReturnType<typeof pricedSets>[number]) =>
  `- [${v.set.n} ${v.set.name}](${SITE.url}${regionPath(r, `/set/${v.slug}`)}): ${money(v.best, r)} at ${v.bestRow?.store.name ?? "a store"}` +
  `${v.rrp ? ` (RRP ${money(v.rrp, r)})` : ""}, ${v.inStockStores} stores in stock`;

export function GET() {
  const day = meta().updatedAt?.slice(0, 10) ?? "";
  const us = pricedSets("US").filter(isIndexable);
  const md = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.name} compares prices for sealed LEGO sets and minifigures across real stores and LEGO.com in the US, Australia, the UK, Canada, Europe and Singapore. Each price is what the store showed at our last read, in its own currency (never converted); a price is kept only between 40% and 250% of LEGO's RRP. "Retiring soon" is LEGO.com's own flag; LEGO publishes no retirement dates, so none is claimed. Data as of ${day}.`,
    "",
    "## Main pages",
    ...REGIONS.filter((r) => pricedSets(r).some(isIndexable)).map((r) => `- [LEGO prices in ${REGION[r].name}](${SITE.url}${regionPath(r, "/")})`),
    `- [LEGO sets retiring soon (US)](${SITE.url}/retiring-soon)`,
    `- [LEGO deals today (US)](${SITE.url}/deals)`,
    `- [How prices are checked](${SITE.url}/methodology)`,
    `- [About](${SITE.url}/about)`,
    "",
    "## Guides",
    ...GUIDES.map((g) => `- [${g.title}](${SITE.url}/guides/${g.slug})`),
    "",
    "## Themes (US)",
    ...themes("US").filter((t) => us.filter((v) => v.set.theme === t.theme).length >= 2).slice(0, 40).map((t) => `- [LEGO ${t.theme} prices](${SITE.url}/themes/${t.slug})`),
    "",
    "## Retiring soon, cheapest price today (US)",
    ...retiringSoon("US").filter((v) => v.best != null && isIndexable(v)).slice(0, 25).map((v) => line("US", v)),
    "",
    "## Biggest savings under RRP today (US)",
    ...deals("US").filter((v) => v.best != null && isIndexable(v)).slice(0, 25).map((v) => line("US", v)),
    "",
    "## Citing",
    `- Quote a price with the store and the day it was read. Suggested credit: "Source: ${SITE.name} (${SITE.url})".`,
    "",
  ].join("\n");
  return new Response(md, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Vercel-CDN-Cache-Control": "s-maxage=21600, stale-while-revalidate=86400",
    },
  });
}
