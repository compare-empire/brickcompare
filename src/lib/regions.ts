// The six markets (owner, 2026-11-28: US, AU, UK, CA, EU, SG; US first in every list). The US is the site root; the others live
// under a path prefix, so every region version of a page is its own URL with its own canonical and hreflang (CamCompare's pattern,
// DECISIONS.md). Prices are always the store's own currency and are never converted.
export const REGIONS = ["US", "AU", "UK", "CA", "EU", "SG"] as const;
export type Region = (typeof REGIONS)[number];

export interface RegionInfo {
  code: Region;
  /** path prefix, "" for the US */
  prefix: string;
  name: string;
  short: string;
  currency: string;
  symbol: string;
  /** hreflang codes that point at this region's pages (the EU page serves the euro countries, in English) */
  hreflang: string[];
  /** LEGO.com's locale for this market, if LEGO sells there directly */
  legoLocale: string | null;
  /** eBay site for the tagged search link */
  ebayHost: string;
  /** Amazon store and tracking ID for the tagged search link (the family's shared IDs, DECISIONS.md) */
  amazon: { host: string; tag: string } | null;
}

export const REGION: Record<Region, RegionInfo> = {
  US: { code: "US", prefix: "", name: "United States", short: "US", currency: "USD", symbol: "US$", hreflang: ["en-US"], legoLocale: "en-us", ebayHost: "www.ebay.com", amazon: { host: "www.amazon.com", tag: "riftcompare-20" } },
  AU: { code: "AU", prefix: "/au", name: "Australia", short: "AU", currency: "AUD", symbol: "A$", hreflang: ["en-AU"], legoLocale: "en-au", ebayHost: "www.ebay.com.au", amazon: { host: "www.amazon.com.au", tag: "compareempire-22" } },
  UK: { code: "UK", prefix: "/uk", name: "United Kingdom", short: "UK", currency: "GBP", symbol: "£", hreflang: ["en-GB"], legoLocale: "en-gb", ebayHost: "www.ebay.co.uk", amazon: { host: "www.amazon.co.uk", tag: "compareempi03-21" } },
  CA: { code: "CA", prefix: "/ca", name: "Canada", short: "CA", currency: "CAD", symbol: "C$", hreflang: ["en-CA"], legoLocale: "en-ca", ebayHost: "www.ebay.ca", amazon: { host: "www.amazon.ca", tag: "compareempire-20" } },
  EU: { code: "EU", prefix: "/eu", name: "Europe", short: "EU", currency: "EUR", symbol: "€", hreflang: ["en-DE", "en-FR", "en-NL", "en-IE", "en-ES", "en-IT", "en-BE", "en-AT"], legoLocale: "en-de", ebayHost: "www.ebay.de", amazon: { host: "www.amazon.de", tag: "compareempire-21" } },
  SG: { code: "SG", prefix: "/sg", name: "Singapore", short: "SG", currency: "SGD", symbol: "S$", hreflang: ["en-SG"], legoLocale: null, ebayHost: "www.ebay.com.sg", amazon: null },
};

export const PREFIXED: readonly Region[] = REGIONS.filter((r) => r !== "US");

/** How a sentence says the market: "in the US", "in Australia". */
export function inRegion(r: Region): string {
  return ({ US: "the US", AU: "Australia", UK: "the UK", CA: "Canada", EU: "Europe", SG: "Singapore" } as const)[r];
}

/** The pages every market has its own copy of (src/app/[region]); any other page exists once, at the root. */
const MARKET_PAGE = /^\/($|(deals|retiring-soon|themes|minifigures|minifig|price|search|set|stats|years)(\/|$))/;

/** The market a path is in: its prefix, else the US. */
export function regionOfPath(path: string): Region {
  return regionFromParam(path.split("/")[1]) ?? "US";
}

/** The same page in another market, or that market's home when the page has no copy there (a guide, the shortlist): never a dead link. */
export function pathInMarket(path: string, to: Region): string {
  const from = regionOfPath(path);
  const rest = from === "US" ? path : path.slice(REGION[from].prefix.length) || "/";
  return regionPath(to, MARKET_PAGE.test(rest) ? rest : "/");
}

/** "au" → "AU"; anything that is not a prefixed region → null (the page 404s). */
export function regionFromParam(p: string | undefined): Region | null {
  if (!p) return null;
  const up = p.toUpperCase() as Region;
  return PREFIXED.includes(up) ? up : null;
}

export function regionPath(region: Region, path: string): string {
  const p = path === "/" ? "" : path;
  return `${REGION[region].prefix}${p}` || "/";
}

export function money(cents: number | null | undefined, region: Region): string {
  if (cents == null || !Number.isFinite(cents)) return "—";
  const v = cents / 100;
  const s = v >= 1000 ? v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : v.toFixed(2);
  return `${REGION[region].symbol}${s}`;
}

/** A price per piece: cents with a fraction, shown to three decimals ("A$0.095"). */
export function perPiece(cents: number | null | undefined, region: Region): string {
  if (cents == null || !Number.isFinite(cents)) return "—";
  return `${REGION[region].symbol}${(cents / 100).toFixed(3)}`;
}
