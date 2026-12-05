// The estimate on the eBay row (owner, 2026-12-05: "for ALL estimated eBay prices (when there is no eBay price) make it just a
// little less than the current lowest price"; it replaces the 2026-11-29 median). We hold no eBay keyset and Amazon's API is off
// here, so we never claim THEIR price: this is our own number, 2.5% under the cheapest in-stock STORE price in this market
// (today's real prices, never converted), rounded down to the cent so it is always below the lowest store and never above it.
// No store in stock: no estimate. It is always labelled "Estimate", never a store's live price, never the "Cheapest" badge, best
// price, deal, alert, feed, sort or JSON-LD.
//
// Where it may appear: the eBay row and the line under the table. NEVER on the Amazon row: Amazon's Associates Program
// Policies ("Links on Your Site", 2(b), April 2026) let a site show a price for an Amazon product only when Amazon serves it
// or it comes from the Creators API / PA API, so the Amazon row says "Check price" until real API prices are on.
import type { SetView } from "./data";

export const BELOW_LOWEST = 0.975;

export interface Estimate {
  /** cents: 2.5% under the cheapest in-stock store price, rounded down to the cent */
  cents: number;
  /** how many in-stock store prices there are */
  n: number;
}

export function estimateBelowLowest(v: Pick<SetView, "rows">): Estimate | null {
  const live = v.rows.filter((r) => r.inStock && r.price > 0).map((r) => r.price);
  if (live.length === 0) return null;
  const lowest = Math.min(...live);
  const cents = Math.min(lowest - 1, Math.floor(lowest * BELOW_LOWEST));
  if (cents <= 0) return null;
  return { cents, n: live.length };
}

export function estimateNote(e: Estimate): string {
  return `Our estimate: 2.5% under the lowest of ${e.n} in-stock store price${e.n === 1 ? "" : "s"} today. Not eBay's or Amazon's price; check theirs before you buy.`;
}
