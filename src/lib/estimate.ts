// The "typical price" estimate (owner, 2026-11-29: no blank price rows). Reddit asked why the eBay and Amazon rows carry no
// number. We hold no eBay keyset and Amazon's API is off here, so we never claim THEIR price: this is our own estimate of what
// the set usually costs, from today's real store prices in this market (the median of the in-stock ones, two or more), else
// LEGO's RRP, else nothing. It is always labelled "Estimate", rounded to a whole unit, never a store's live price, never the
// "Cheapest" badge, best price, deal, alert, feed, sort or JSON-LD.
//
// Where it may appear: the eBay row and the line under the table. NEVER on the Amazon row: Amazon's Associates Program
// Policies ("Links on Your Site", 2(b), April 2026) let a site show a price for an Amazon product only when Amazon serves it
// or it comes from the Creators API / PA API, so the Amazon row says "Check price" until real API prices are on.
import type { SetView } from "./data";

export interface Estimate {
  /** whole-unit cents (rounded to the nearest 1.00) */
  cents: number;
  basis: "stores" | "rrp";
  /** how many in-stock store prices the median used (0 for RRP) */
  n: number;
}

export function typicalPrice(v: Pick<SetView, "rows" | "rrp">): Estimate | null {
  const live = v.rows.filter((r) => r.inStock && r.price > 0).map((r) => r.price).sort((a, b) => a - b);
  const round = (c: number) => Math.round(c / 100) * 100;
  if (live.length >= 2) {
    const mid = live.length >> 1;
    const median = live.length % 2 ? live[mid] : (live[mid - 1] + live[mid]) / 2;
    return { cents: round(median), basis: "stores", n: live.length };
  }
  if (v.rrp && v.rrp > 0) return { cents: round(v.rrp), basis: "rrp", n: 0 };
  return null;
}

export function estimateNote(e: Estimate): string {
  return e.basis === "stores"
    ? `Our estimate: the middle of ${e.n} in-stock store prices today. Not eBay's or Amazon's price; check theirs before you buy.`
    : "Our estimate: LEGO's list price (RRP). Not eBay's or Amazon's price; check theirs before you buy.";
}
