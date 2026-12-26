// The Boxing Day landing page's data (owner, 2026-12-26). src/content/boxing-day.json holds it: products with their cheapest in-stock
// shop on 26 December, beside the recommended retail price (RRP) in that country. PURE.
export const BOXING_REGIONS = ["US", "CA", "UK", "EU", "AU", "NZ"] as const;
export type BoxingRegion = (typeof BOXING_REGIONS)[number];
/** Price today, the shop asking it, the RRP in that country (null: not known). */
export type BoxingPrice = [price: number, shop: string | null, rrp: number | null];
export interface BoxingItem {
  /** The cut-out photo: /bd26/<id>.webp. */
  id: string;
  name: string;
  slug: string;
  /** The game, on a page that covers several. */
  game?: string;
  r: Partial<Record<BoxingRegion, BoxingPrice>>;
}

export const REGION_NAME: Record<BoxingRegion, string> = { US: "United States", CA: "Canada", UK: "United Kingdom", EU: "Europe", AU: "Australia", NZ: "New Zealand" };
export const REGION_SHORT: Record<BoxingRegion, string> = { US: "US", CA: "Canada", UK: "UK", EU: "Europe", AU: "Australia", NZ: "New Zealand" };
export const REGION_FLAG: Record<BoxingRegion, string> = { US: "🇺🇸", CA: "🇨🇦", UK: "🇬🇧", EU: "🇪🇺", AU: "🇦🇺", NZ: "🇳🇿" };
const SIGN: Record<BoxingRegion, string> = { US: "$", CA: "C$", UK: "£", EU: "€", AU: "A$", NZ: "NZ$" };

/** "C$54.95", "£70": the region's own currency, never converted. */
export const boxingMoney = (r: BoxingRegion, n: number): string => SIGN[r] + (Math.abs(n - Math.round(n)) < 0.005 ? n.toFixed(0) : n.toFixed(2));

export type BoxingVerdict = "down" | "same" | "up" | "new";
/** Against RRP: within 1% is the same price. */
export function boxingVerdict([price, , rrp]: BoxingPrice): BoxingVerdict {
  if (rrp == null) return "new";
  return price < rrp * 0.99 ? "down" : price > rrp * 1.01 ? "up" : "same";
}
export const boxingPct = ([price, , rrp]: BoxingPrice): number => (rrp ? Math.round(100 * (1 - price / rrp)) : 0);

const RANK: Record<BoxingVerdict, number> = { down: 0, same: 1, new: 2, up: 3 };
/** One region's products, the furthest under RRP first. */
export function boxingRows(items: readonly BoxingItem[], r: BoxingRegion): { item: BoxingItem; price: BoxingPrice; verdict: BoxingVerdict }[] {
  return items
    .flatMap((item) => (item.r[r] ? [{ item, price: item.r[r]!, verdict: boxingVerdict(item.r[r]!) }] : []))
    .sort((a, b) => RANK[a.verdict] - RANK[b.verdict] || boxingPct(b.price) - boxingPct(a.price));
}

/** The regions with prices, and the biggest saving under RRP in a list of prices. */
export const boxingRegions = (items: readonly BoxingItem[]): BoxingRegion[] => BOXING_REGIONS.filter((r) => items.some((i) => i.r[r]));
export const boxingBest = (prices: readonly BoxingPrice[]): number => Math.max(0, ...prices.map(boxingPct));

/** The live price stands in for the checked one from this moment on (the checked prices are a day old by then). */
export const LIVE_FROM = Date.parse("2026-12-27T06:00:00Z");
/** Today's price from the site's own data. One more than 30% away from what we read on the shop's page is more likely a wrong listing: the row keeps out. */
export function withLivePrices(items: readonly BoxingItem[], live: (slug: string, r: BoxingRegion) => number | null, now = Date.now()): BoxingItem[] {
  if (now < LIVE_FROM) return [...items];
  return items
    .map((i) => ({
      ...i,
      r: Object.fromEntries(
        Object.entries(i.r).flatMap(([r, [price, shop, rrp]]) => {
          const today = live(i.slug, r as BoxingRegion);
          if (today == null || today < price * 0.7 || today > price * 1.5) return [];
          return [[r, [today, Math.abs(today - price) < 0.01 ? shop : null, rrp]]];
        }),
      ) as BoxingItem["r"],
    }))
    .filter((i) => Object.keys(i.r).length > 0);
}
