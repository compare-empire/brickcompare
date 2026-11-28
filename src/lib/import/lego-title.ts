// Which LEGO set a store's listing is, by its set number and nothing else (the rules Compare Empire's LEGO reader uses,
// scripts/scrapers/lego.ts in Specifxx/compareempiretake2). A listing with no set number, or two, is left out, and so is
// anything that is not a sealed LEGO set: keychains, lights, display cases, books, other brands' bricks, used or opened
// boxes, bundles and loose minifigures. Rules may only refuse.

/** Never a sealed LEGO set itself. */
export const NOT_A_SET =
  /key ?chain|key ?ring|\blight(s|ing)? (kit|set)\b|\bled\b|\bdisplay (case|frame|box|stand)\b|\bframe\b|\bstorage\b|\bbook\b|\bmagazine\b|\bwatch\b|\bclock\b|\bbag\b(?! of)|\bbackpack\b|\bpencil\b|\bstationery\b|\bmagnet\b|\bplush\b|\bcostume\b|\bmug\b|\blunch\b|\bdrink bottle\b|\bpuzzle\b|\bsocks?\b|\bt-?shirt\b|\bvideo game\b|\b(ps5|ps4|xbox|nintendo switch)\b|\bbox set\b|\bfull box\b|\bcase of\b|\b\d{2,3}\s?pcs box\b|\bdisplay box\b|\bbundle\b|\bpre-?owned\b|\bused\b|\bopen(ed)? box\b|\bdamaged\b|\bincomplete\b|\bcompatible\b|\bcustom\b|\bmoc\b|\binstructions only\b|\bno box\b|\bboxless\b|\bsealed bags?\b|\bloose\b|\bpart(s)? only\b|\breplacement\b|\bsticker sheet\b|\bgift ?card\b|\bmystery\b|\brepack/i;

/** A minifigure sold alone ("NJO0366", "sw1234"): its code carries digits that look like a set number. */
export const MINIFIG_ALONE = /\bminifig(ure)?s?\b(?!.*\b(set|pack)\b)|\b[a-z]{2,5}\d{3,4}[a-z]?\b/i;

/** "LEG-42171", "LEG75447", "LEGO-10326" → the set number; anything with a suffix ("LEG-71053-BOX") is not a single set. */
export function setFromSku(sku: string | null | undefined): string | undefined {
  return sku?.trim().toUpperCase().match(/^LEG(?:O)?-?(\d{4,6})$/)?.[1];
}

/** The one set number in a title (4–6 digits, not a piece count, a year or an age). Two different numbers: none. */
export function setFromTitle(title: string): string | undefined {
  const t = title.replace(/\b\d{1,2}\s?\+/g, " ").replace(/\b\d[\d,]*\s?(pcs|pieces|piece|pc|pce)\b/gi, " ");
  const nums = [...new Set([...t.matchAll(/(?<![\d.$£€])(\d{4,6})(?![\d.%])/g)].map((m) => m[1]).filter((n) => !(n.length === 4 && /^(19|20)\d\d$/.test(n))))];
  return nums.length === 1 ? nums[0] : undefined;
}

const clean = (s: string) => s.replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/[®™]/g, "").replace(/\s+/g, " ").trim();

export interface ShopifyLike {
  title: string;
  vendor?: string;
  product_type?: string;
  tags?: string[] | string;
  variants: { sku?: string | null; title?: string }[];
}

/**
 * The set number this Shopify product is, or undefined. Made by LEGO (vendor "LEGO", or a title that starts "LEGO"), one
 * variant only (a multi-variant product is a colour pick or a bundle), not refused by NOT_A_SET or MINIFIG_ALONE, one set
 * number in the title, and a SKU that names the same set when it names one.
 */
export function legoSetOf(p: ShopifyLike): string | undefined {
  const title = clean(p.title);
  const vendor = (p.vendor ?? "").trim();
  if (!/^lego(\s*(group|®))?$/i.test(vendor) && !/^lego\b/i.test(title)) return undefined;
  const tags = Array.isArray(p.tags) ? p.tags.join(" ") : p.tags ?? "";
  if (NOT_A_SET.test(`${title} ${p.product_type ?? ""}`) || /pre-?owned|\bused\b|open-?box|retired-?opened/i.test(tags)) return undefined;
  if (MINIFIG_ALONE.test(title)) return undefined;
  if (p.variants.length !== 1) return undefined;
  const inTitle = setFromTitle(title);
  const fromSku = setFromSku(p.variants[0].sku);
  if (fromSku && inTitle && fromSku !== inTitle) return undefined;
  return inTitle ?? undefined;
}

/** A Shopify collection handle that holds LEGO sets (not "lego-compatible", not used or loose stock, not merch). */
export function isLegoHandle(handle: string, title = ""): boolean {
  const s = `${handle} ${title}`.toLowerCase();
  return /\blego\b|(^|-)lego(-|$)/.test(s) && !/compatib|used|pre-?owned|loose|parts|bulk|keychain|key-?ring|book|merch|apparel|clothing|light|display|storage|minifig(?!.*set)|instructions|custom|moc|accessor|blind/.test(s);
}

/** Second-hand, incomplete or part-only stock, read from a listing's title or its URL handle (owner, 2026-11-28 accuracy
 * pass: "as pictured" lots, "pre-loved … no box", "complete used", instructions only, one minifigure taken from a set). */
export const NOT_NEW =
  /\bpre[- ]?(owned|loved)\b|\bused\b|\bsecond[- ]?hand\b|\bas pictured\b|\bopen(ed)?[- ]?box\b|\bno box\b|\bboxless\b|\bincomplete\b|\binstructions?( only| for| and sticker)\b|\b(includes|with) instructions\b|(?<!on the )\bloose\b|\bdamaged\b|\bparts? only\b|\bstickered pieces\b|\bsticker sheet\b|\breplacement\b|\bbulk\b|\bjob lot\b|^lego part\b|\b1x minifig/i;

const words = (s: string) => clean(s).replace(/[-_]+/g, " ");

/**
 * A store row the import has already tied to set `n` (by the store's own set number) is still refused when its title or URL
 * handle says it is not a new sealed set, or names a DIFFERENT set number (a reused product page). Rules may only refuse.
 */
export function refuseListing(n: string, title: string, url: string): string | null {
  const handle = words(decodeURIComponent(url.split(/[?#]/)[0].replace(/\/$/, "").split("/").pop() ?? ""));
  const t = words(title);
  if (NOT_NEW.test(t) || NOT_NEW.test(handle)) return "not new";
  // A Shopify "copy" handle is a duplicated page whose title was changed and whose old handle stayed: the title decides.
  const copied = /\b(copy|kopie|copie)( \d+)?$/i.test(handle);
  for (const s of copied && t ? [t] : copied ? [] : [t, handle]) {
    const nums = [...s.replace(/\b\d{1,2}\s?\+/g, " ").replace(/\b\d[\d,]*\s?(pcs|pieces|piece|pc)\b/gi, " ").matchAll(/(?<![\d.$£€])(\d{4,6})(?![\d.%])/g)]
      .map((m) => m[1])
      .filter((x) => !(x.length === 4 && /^(19|20)\d\d$/.test(x)));
    if (nums.length && !nums.includes(n)) return "other set number";
  }
  return null;
}
