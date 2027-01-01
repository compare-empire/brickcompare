// THE GOOGLE CORE (owner, 2026-12-31: "lets cut down on stuff to make our SEO better - less is more"; DECISIONS.md). We listed 3,051
// addresses; in 90 days Google showed a third of them, 167 ten times or more, and 19 had a click. So Google is asked to read two countries'
// pages (the US and the UK, where nearly all our showings are) and of the sets the big recent ones, which is what people look up by name.
// Every other page stays live, linked and open to every other engine: Bing, ChatGPT and the rest see no difference.
//
// ONE RULE, read by each page's robots tag (googleRobots), by hreflang (lib/seo.ts) and by /sitemap.xml, so they cannot disagree. IndexNow
// still sends the others the full list (lib/all-pages.ts). STABLE on purpose: a set is in by its pieces and its year, never by today's stock
// or price. To undo everything at once: GOOGLE_CORE_ONLY = false. tests/google-core.test.ts.
import type { Metadata } from "next";
import type { Region } from "./regions";

export const GOOGLE_CORE_ONLY = true;

export const CORE_REGIONS: ReadonlySet<Region> = new Set<Region>(["US", "UK"]);
/** A set of this many pieces, from this year on. Both are facts about the set, so its page never flips in and out. */
export const CORE_PIECES = 500;
export const CORE_YEAR = 2024;
const CORE_LISTS = /^\/(deals|retiring-soon|themes|stats|minifigures|themes\/[^/]+|price\/[^/]+)$/;

/** Set pages somebody reached from Google in the 90 days to 31 December 2026, by market and set number. Frozen: add one only on the same evidence. */
export const EARNED: ReadonlySet<string> = new Set([
  "AU 42202", "AU 72039", "AU 72154", "CA 72046", "CA 76352", "EU 10295", "EU 21330", "EU 21335", "EU 71812", "EU 72051", "EU 76348", "EU 76968",
  "UK 10788", "UK 11041", "UK 11375", "UK 21279", "UK 21330", "UK 21373", "UK 40862", "UK 40865", "UK 43281", "UK 75397", "US 42700", "US 76475",
]);

export function setInGoogleCore(region: Region, set: { n: string; pieces: number; year: number }): boolean {
  if (!GOOGLE_CORE_ONLY || EARNED.has(`${region} ${set.n}`)) return true;
  return CORE_REGIONS.has(region) && set.pieces >= CORE_PIECES && set.year >= CORE_YEAR;
}

/** A list page of a market, by its path without the market's prefix ("/deals"). Every market keeps its home page. */
export function listInGoogleCore(region: Region, path: string): boolean {
  if (!GOOGLE_CORE_ONLY || path === "/") return true;
  return CORE_REGIONS.has(region) && CORE_LISTS.test(path);
}

// "none" is Google's own word for noindex, nofollow, and it is written that way on purpose (2027-01-01): Brave, whose search answers for
// Claude, finds pages through its browser and drops any page whose <head> holds the letters "noindex", whoever they are addressed to
// (brave/web-discovery-project, "no-index check"). So never spell it out here. DECISIONS.md, 2027-01-01.
/** Hidden from Google by name, open to every other engine. */
export const NOT_FOR_GOOGLE: NonNullable<Metadata["robots"]> = { index: true, follow: true, googleBot: "none" };

/** A page's robots tag, to be spread into its metadata: nothing for a page Google is asked to read, so it keeps the layout's own. */
export function googleRobots(keep: boolean): Pick<Metadata, "robots"> {
  return keep ? {} : { robots: NOT_FOR_GOOGLE };
}
