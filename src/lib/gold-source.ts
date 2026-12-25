// What the Gold tools read on THIS site (lib/gold-file.ts): every priced set and each store's row today, LEGO.com's own shop included.
// eBay and Amazon are search links here, never rows, so none can get in. Each market in its own currency. Server-only.
import { pricedSets } from "./data";
import type { GoldProduct } from "./gold-file";
import { photoAt } from "./images";
import { REGION, REGIONS, type Region } from "./regions";
import { setSlug } from "./themes";

export type GoldMarket = Region;
export interface GoldOffer {
  source: string;
  market: GoldMarket;
  cents: number;
  inStock: boolean;
}
export const GOLD_MARKETS: readonly GoldMarket[] = REGIONS;
export const GOLD_CURRENCY = Object.fromEntries(REGIONS.map((r) => [r, REGION[r].currency])) as Record<GoldMarket, string>;
/** A polybag is not what the tools are for. */
export const GOLD_KIND_MIN = 1500;
const slugs = new Map<string, string>();
/** The US page; PLAN_SITE.itemHref puts the visitor's market in front. */
export const GOLD_HREF = (id: string) => `/set/${slugs.get(id) ?? id}`;
const names = new Map<string, string>();
export const goldStoreName = (key: string) => names.get(key) ?? key;

export function goldProducts(): GoldProduct[] {
  const by = new Map<string, GoldProduct & { offers: GoldOffer[] }>();
  for (const market of GOLD_MARKETS) {
    for (const v of pricedSets(market)) {
      const { n, name, theme } = v.set;
      slugs.set(n, setSlug(n, name));
      let p = by.get(n);
      if (!p) by.set(n, (p = { id: n, name: `${name} (${n})`, image: v.image ? photoAt(v.image, "thumb") : null, set: theme, offers: [] }));
      for (const r of v.rows) {
        names.set(r.store.id, r.store.name);
        p.offers.push({ source: r.store.id, market, cents: r.price, inStock: r.inStock });
      }
    }
  }
  return [...by.values()];
}
