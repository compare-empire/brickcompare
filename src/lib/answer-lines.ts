import { SITE } from "@/site.config";
import { inRegion, type Region } from "./regions";

/**
 * The first line under a heading: which country, which day, who checked, and the answer (DECISIONS.md, 2026-12-22 "The first line
 * says where, when and who checked"). An AI answer often has only a page's title and its first 200 or so characters to go on.
 * Pure; tests/answer-lines.test.ts pins it. A discount is always against LEGO's own RRP, and never an eBay or Amazon price.
 */

const CLOCK: Record<Region, { timeZone: string; locale: string }> = {
  US: { timeZone: "America/New_York", locale: "en-US" },
  AU: { timeZone: "Australia/Sydney", locale: "en-AU" },
  UK: { timeZone: "Europe/London", locale: "en-GB" },
  CA: { timeZone: "America/Toronto", locale: "en-CA" },
  EU: { timeZone: "Europe/Berlin", locale: "en-GB" },
  SG: { timeZone: "Asia/Singapore", locale: "en-SG" },
};

/** The day something was read, in the market's own clock and wording: "22 December 2026", "December 22, 2026". Empty when unknown. */
export function readDay(iso: string | null | undefined, region: Region): string {
  const d = new Date(iso ?? "");
  if (Number.isNaN(d.getTime())) return "";
  const { locale, timeZone } = CLOCK[region];
  return d.toLocaleDateString(locale, { timeZone, day: "numeric", month: "long", year: "numeric" });
}

const onDay = (iso: string | null | undefined, region: Region) => {
  const day = readDay(iso, region);
  return day ? ` on ${day}` : "";
};
const storeCount = (n: number) => `${n} ${n === 1 ? "store" : "stores"}`;

/** The small line over a set's price: "Lowest price in Australia on 22 December 2026 · BrickCompare checked 7 stores". */
export function priceLabel(o: { region: Region; seen: string | null | undefined; stores: number; inStock: boolean }): string {
  const checked = `${SITE.name} checked ${storeCount(o.stores)}`;
  return o.inStock ? `Lowest price in ${inRegion(o.region)}${onDay(o.seen, o.region)} · ${checked}` : `${checked} in ${inRegion(o.region)}${onDay(o.seen, o.region)}`;
}

export interface AnswerSet {
  n: string;
  name: string;
  price: string;
  store: string;
  /** Whole percent under LEGO's RRP, or null. */
  off: number | null;
  seen: string;
}

/** "Biggest discount in Australia on 22 December 2026: 76444 Diagon Alley Wizarding Shops, A$224.00 at Hobby Warehouse, 25% under RRP." */
export function topSetLine(kind: "discount" | "cheapest", region: Region, s: AnswerSet): string {
  const lead = kind === "discount" ? "Biggest discount" : "Cheapest in stock";
  // A shop whose own name ends in a full stop ("Geek & Co.") ends the sentence with it.
  return `${lead} in ${inRegion(region)}${onDay(s.seen, region)}: ${s.n} ${s.name}, ${s.price} at ${s.store}${kind === "discount" && s.off ? `, ${s.off}% under RRP` : ""}.`.replace(/\.\.$/, ".");
}

/** The home page: "Cheapest LEGO Eevee (72151) in the US on December 21, 2026: US$47.99 at Best Buy, 20% under RRP." */
export function homeSetLine(region: Region, s: AnswerSet): string {
  return `Cheapest LEGO ${s.name} (${s.n}) in ${inRegion(region)}${onDay(s.seen, region)}: ${s.price} at ${s.store}${s.off ? `, ${s.off}% under RRP` : ""}.`.replace(/\.\.$/, ".");
}

/** The retiring page's count: LEGO.com's own flag, and how many of those sets sell under RRP. */
export function retiringLine(region: Region, o: { seen: string | null | undefined; sets: number; underRrp: number }): string {
  const day = readDay(o.seen, region);
  return `LEGO.com marks ${o.sets} ${o.sets === 1 ? "set" : "sets"} “Retiring soon” in ${inRegion(region)}${day ? ` as of ${day}` : ""}; ${SITE.name} finds ${o.underRrp} of them in stock under RRP today.`;
}
