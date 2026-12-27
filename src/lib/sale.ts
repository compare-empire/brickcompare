// The bar above the header (owner, 2026-11-28; the family's Black Friday bar and offer calendar, CE lib/bf-mode.ts and
// lib/offer-calendar.ts): a season chip, our own deals page and eBay's own Deals page as a labelled ad. It states only what is
// true at the time (the season and our own counts): never an invented discount, code, countdown or "ends soon". Read against the
// clock in the browser too, so a page the CDN kept switches on time with no build. PURE: tests/sale.test.ts.

export type SalePhase = "blackFriday" | "cyberWeekend" | "cyberMonday" | "christmas" | "lastOrders" | "boxingDay" | "newYear" | "everyday";

export const SALE = {
  start: Date.parse("2026-11-27T00:00:00Z"),
  blackFridayEnd: Date.parse("2026-11-28T10:00:00Z"),
  cyberMonday: Date.parse("2026-11-29T21:00:00Z"), // 8AM Monday 30 Nov in Sydney (owner, 2026-11-30: "today is Cyber Monday")
  /** The Cyber Weekend bar ends with the US Cyber Monday (11 PM New York, 30 Nov). */
  end: Date.parse("2026-12-01T04:00:00Z"),
};

export const SALE_LABEL: Record<SalePhase, string> = {
  blackFriday: "Black Friday",
  cyberWeekend: "Cyber Weekend",
  cyberMonday: "Cyber Monday",
  christmas: "Christmas",
  lastOrders: "Last orders",
  boxingDay: "Boxing Day sales",
  newYear: "New Year",
  everyday: "Deals",
};

/** The season. Before and after the sale weekend it follows the calendar (read in UTC-5, the latest of our markets' days). */
export function salePhase(now: number): SalePhase {
  if (now >= SALE.start && now < SALE.end) return now >= SALE.cyberMonday ? "cyberMonday" : now >= SALE.blackFridayEnd ? "cyberWeekend" : "blackFriday";
  const d = new Date(now - 5 * 3600 * 1000);
  const m = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  // Boxing Day sales take over from Christmas Eve (owner, 2026-12-23), and the day after Boxing Day the bar is back to every day's
  // deals (owner, 2026-12-27: "go back to default theme").
  if (m === 12 && day > 26) return "everyday";
  if (m === 12 && day >= 24) return "boxingDay";
  if (m === 12 && day >= 14) return "lastOrders";
  if (m === 12 || (m === 11 && day === 30)) return "christmas";
  if (m === 1 && day <= 7) return "newYear";
  return "everyday";
}

/** The bar's words for the season, around our own count of sets under RRP today. */
export function saleWords(phase: SalePhase, deals: number, where: string): string {
  const n = deals > 0 ? `${deals} LEGO sets under RRP in ${where} today` : `LEGO prices in ${where} today`;
  switch (phase) {
    case "blackFriday":
    case "cyberWeekend":
    case "cyberMonday":
      return n;
    case "christmas":
      return `Christmas LEGO: ${n}`;
    case "lastOrders":
      return `Order soon for Christmas: ${n}`;
    case "boxingDay":
      return `Boxing Day sales: ${n}`;
    case "newYear":
      return `New year, new sets: ${n}`;
    default:
      return n;
  }
}

/** The Santa hat on the logo, until 27 December (the family's, owner 2026). */
export const hatOn = (now: number) => now < Date.parse("2026-12-27T13:00:00Z");
