// Rules that may only refuse (a wrong price on a set is worse than none). Pinned by tests/core.test.ts.
import type { Offer } from "../types";

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : 0;
};

export function plausible(offers: Offer[], rrp: number | null): Offer[] {
  if (rrp) return offers.filter((o) => o.p >= rrp * 0.4 && o.p <= rrp * 2.5);
  if (offers.length >= 3) {
    const m = median(offers.map((o) => o.p));
    return offers.filter((o) => o.p >= m * 0.4 && o.p <= m * 2.5);
  }
  return offers;
}

/** Stores whose shelf is under 60% of RRP across five or more sets: too cheap to be true, left out whole. */
export function tooCheap(byStore: Map<string, number[]>): Set<string> {
  const out = new Set<string>();
  for (const [s, ratios] of byStore) if (ratios.length >= 5 && median(ratios) < 0.6) out.add(s);
  return out;
}

