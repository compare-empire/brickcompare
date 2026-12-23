// LEGO.com's own product listings (category and theme pages), read from the page's embedded data. LEGO.com is a store like any
// other here: its robots.txt allows these pages, we read one page at a time a second and a half apart with an honest User-Agent,
// and a 403, 429 or challenge page stops LEGO.com for the run (never worked around). What we keep: the set number, LEGO's list
// price (the RRP), today's price, availability and the "Retiring soon" / "New" flags. Pure parsing here; fetching in
// scripts/lego-com.ts.
import type { LegoListing } from "../types";

interface Apollo {
  [k: string]: Record<string, unknown>;
}

const NEXT_DATA = /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/;

export function apolloOf(html: string): Apollo | null {
  const m = NEXT_DATA.exec(html);
  if (!m) return null;
  try {
    const d = JSON.parse(m[1]) as { props?: { pageProps?: { __APOLLO_STATE__?: Apollo } } };
    return d.props?.pageProps?.__APOLLO_STATE__ ?? null;
  } catch {
    return null;
  }
}

const clean = (s: unknown) => (typeof s === "string" ? s.replace(/[™®©]/g, "").replace(/\s+/g, " ").trim() : "");

/** A LEGO set number: 4 to 7 digits. Gift cards, VIP rewards and gear have other codes and are skipped. */
const SET_CODE = /^\d{4,7}$/;

export interface ParsedListing extends Omit<LegoListing, "t"> {
  code: string;
}

export function parseListingPage(html: string, locale: string): ParsedListing[] {
  const a = apolloOf(html);
  if (!a) return [];
  const out: ParsedListing[] = [];
  for (const [key, v] of Object.entries(a)) {
    if (!key.startsWith("SingleVariantProduct:")) continue;
    const code = String(v.productCode ?? "");
    if (!SET_CODE.test(code)) continue;
    const ref = (v.variant as { __ref?: string } | undefined)?.__ref;
    const variant = ref ? (a[ref] as Record<string, unknown> | undefined) : undefined;
    if (!variant) continue;
    const attrs = (variant.attributes ?? {}) as Record<string, unknown>;
    const price = (variant.price ?? {}) as { centAmount?: number; currencyCode?: string };
    const list = (variant.listPrice ?? {}) as { centAmount?: number };
    const flags = Array.isArray(attrs.featuredFlags) ? (attrs.featuredFlags as { key?: string }[]).map((f) => f.key) : [];
    const pdp = String(v.pdpPath ?? "");
    out.push({
      code,
      name: clean(v.name),
      theme: clean((v.brandCategory as { name?: string } | undefined)?.name),
      rrp: typeof list.centAmount === "number" && list.centAmount > 0 ? list.centAmount : null,
      price: typeof price.centAmount === "number" && price.centAmount > 0 ? price.centAmount : null,
      avail: String(attrs.availabilityStatus ?? ""),
      availText: clean(attrs.availabilityText) || undefined,
      retiringSoon: flags.includes("retiringSoon"),
      isNew: flags.includes("new") || attrs.isNew === true,
      path: pdp.startsWith(`/${locale}/`) ? pdp : `/${locale}/product/${String(v.slug ?? code)}`,
      img: photoAddress(v.primaryImage),
      pieces: typeof attrs.pieceCount === "number" ? attrs.pieceCount : undefined,
    });
  }
  return out;
}

/**
 * The photo's address as LEGO.com's own servers know it: a folder, then a file. A set announced without a photo carries the address of
 * an empty folder. Some addresses have lost a piece: the file's first letter ("lt8c0c…-75478_Prod_en-gb.png" for "blt8c0c…", put back)
 * or the whole folder ("assets/bltf428…-71888_Prod_en-gb.png", which opens nothing).
 */
function photoAddress(url: unknown): string | undefined {
  return typeof url === "string" && /^https:\/\/.+\/assets\/[^/]+\/[^/]+$/.test(url) ? url.replace(/\/lt(?=[0-9a-f]{16}-)/, "/blt") : undefined;
}

/** In stock to buy now (or on a dated backorder that ships), as LEGO.com says. */
export function legoInStock(avail: string): boolean {
  return /^(E_AVAILABLE|F_BACKORDER_FOR_DATE|G_BACKORDER)$/.test(avail);
}

/** Theme page links on /<locale>/themes. */
export function themeLinks(html: string, locale: string): string[] {
  const re = new RegExp(`href="(/${locale}/themes/[a-z0-9-]+)"`, "g");
  return [...new Set([...html.matchAll(re)].map((m) => m[1]))];
}

/** Is this a challenge or block page rather than LEGO.com's own HTML? */
export function looksBlocked(status: number, html: string): boolean {
  if (status === 403 || status === 429 || status === 503) return true;
  return /captcha|cf-chl|Access Denied|px-captcha|Pardon Our Interruption/i.test(html.slice(0, 5000)) && !NEXT_DATA.test(html);
}
