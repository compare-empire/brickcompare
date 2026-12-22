import { topSetLine } from "./answer-lines";
import { deals, type SetView } from "./data";
import { money, type Region } from "./regions";

/**
 * The first line of a list of sets: its biggest discount against LEGO's RRP, else its cheapest set in stock; null when nothing on it is in
 * stock. `dated: false` leaves the day out, to tell a line that says something new from one that only grew a day older
 * (scripts/indexnow-submit.ts).
 */
export function listAnswer(region: Region, list: readonly SetView[], { dated = true } = {}): string | null {
  const here = new Set(list.map((v) => v.set.n));
  const discount = deals(region).find((v) => here.has(v.set.n));
  const v = discount ?? list.filter((x) => x.best).sort((a, b) => a.best! - b.best!)[0];
  if (!v?.bestRow) return null;
  return topSetLine(discount ? "discount" : "cheapest", region, { n: v.set.n, name: v.set.name, price: money(v.best, region), store: v.bestRow.store.name, off: v.vsRrp, seen: dated ? v.bestRow.seen : "" });
}
