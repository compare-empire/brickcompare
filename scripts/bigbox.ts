// BrickCompare's read of the big US stores whose own pages let it in (owner, 2026-11-28: "US is our big market … make US
// ready"). Only through scripts/polite-http.ts: robots.txt obeyed, honest User-Agent, 1.5 s between requests to a host, and a
// 401/403/429 stops that host for the run (never worked around). Walmart, Target, Amazon and BrickLink are never read.
//
//   Best Buy   its LEGO search pages (robots allows them): each product's own sku, name, Best Buy's customer price and its
//              add-to-cart state, sold by Best Buy itself (marketplace sellers left out).
//   GameStop   its product sitemaps → LEGO building sets → each product page's schema.org offer (GameStop as seller).
//   Boscov's   its product sitemaps → LEGO products → each product page's schema.org offer.
//
// A listing is a set ONLY by its one set number (src/lib/import/lego-title.ts) and goes through the same guards as every
// other store in the import. Output: data/cache/bigbox-offers.json (git-ignored), the own-store shape.
import { mkdirSync, writeFileSync } from "fs";
import { politeGet } from "./polite-http";
import { legoSetOf, refuseListing } from "../src/lib/import/lego-title";

export const BIG_STORES = [
  { id: "us-bestbuy", name: "Best Buy", host: "www.bestbuy.com", region: "US" as const },
  { id: "us-gamestop", name: "GameStop", host: "www.gamestop.com", region: "US" as const },
  { id: "us-boscovs", name: "Boscov's", host: "www.boscovs.com", region: "US" as const },
];

interface Listing { s: string; n: string; p: number; st: boolean; u: string; img?: string; title?: string }
const DEADLINE = Date.now() + Number(process.env.BIGBOX_MINUTES || 40) * 60_000;
const listings: Listing[] = [];
const read: Record<string, { at: string; listings: number; ok: boolean; why?: string }> = {};

const unesc = (s: string) => s.replace(/\\u0026/g, "&").replace(/\\u2019|’/g, "'").replace(/\\"/g, '"').replace(/&amp;/g, "&");
const setOf = (title: string) => legoSetOf({ title, vendor: "LEGO", variants: [{ sku: null }] });

function keep(store: string, mine: Map<string, Listing>, l: Listing) {
  // Boscov's URLs end in the store's own product id (/product/lego-creator-retro-camera/817939): the handle is the part before it.
  if (refuseListing(l.n, l.title ?? "", l.u.replace(/\/\d+$/, ""))) return;
  if (!(l.p >= 500) || l.p >= 999_900) return;
  const was = mine.get(l.n);
  if (!was || (l.st && !was.st) || (l.st === was.st && l.p < was.p)) mine.set(l.n, { ...l, s: store });
}

async function get(url: string) {
  const r = await politeGet(url);
  return "refused" in r ? { ok: false, why: r.refused, text: "" } : { ok: r.status === 200, why: `http ${r.status}`, text: r.text };
}

// ---------- Best Buy ----------
export function parseBestBuy(html: string): Listing[] {
  const out: Listing[] = [];
  const price = new Map<string, number>();
  for (const m of html.matchAll(/"customerPrice":([\d.]+)[^{}]*?"skuId":"(\d+)"/g)) if (!price.has(m[2])) price.set(m[2], Math.round(Number(m[1]) * 100));
  const seen = new Set<string>();
  for (const m of html.matchAll(/"skuSpecificUrl":"(https:\/\/www\.bestbuy\.com\/product\/([a-z0-9-]+)\/[A-Z0-9]+\/sku\/(\d+))"/g)) {
    const [, url, slug, sku] = m;
    if (seen.has(sku)) continue;
    seen.add(sku);
    const tail = html.slice(m.index!, m.index! + 6000);
    const name = /"name":\{"short":"([^"]+)"/.exec(tail)?.[1];
    if (!name || !/^LEGO\b/i.test(unesc(name))) continue;
    const n = setOf(unesc(name));
    if (!n || !slug.endsWith(`-${n}`)) continue;
    const state = /"buttonState":"([A-Z_]+)"/.exec(tail)?.[1];
    const p = price.get(sku);
    if (!p || !state) continue;
    out.push({ s: "us-bestbuy", n, p, st: state === "ADD_TO_CART", u: url, title: unesc(name) });
  }
  return out;
}

async function bestBuy() {
  const mine = new Map<string, Listing>();
  let ok = true;
  let why: string | undefined;
  const skus = new Set<string>();
  for (let page = 1; page <= 50 && Date.now() < DEADLINE; page++) {
    const r = await get(`https://www.bestbuy.com/site/searchpage.jsp?st=lego${page > 1 ? `&cp=${page}` : ""}`);
    if (!r.ok) {
      ok = page > 1; // a refused later page (robots.txt may disallow paging) keeps what the first pages gave
      why = r.why;
      break;
    }
    const ls = parseBestBuy(r.text);
    const fresh = ls.filter((l) => !skus.has(l.u));
    for (const l of ls) {
      skus.add(l.u);
      keep("us-bestbuy", mine, l);
    }
    console.log(`  bestbuy page ${page}: ${ls.length} LEGO sets, ${fresh.length} new`);
    if (!fresh.length && page > 1) break;
  }
  return { mine, ok, why };
}

// ---------- sitemap + schema.org stores ----------
function offerOf(html: string, seller?: RegExp): { name: string; price: number; inStock: boolean; desc: string; img?: string } | null {
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    let j: unknown;
    try {
      j = JSON.parse(m[1]);
    } catch {
      continue;
    }
    for (const node of Array.isArray(j) ? j : [j]) {
      const t = (node as { "@type"?: string | string[] })["@type"];
      if (!(t === "Product" || (Array.isArray(t) && t.includes("Product")))) continue;
      const p = node as { name?: string; description?: string; image?: string | string[]; offers?: unknown };
      const offers = (Array.isArray(p.offers) ? p.offers : [p.offers]).filter(Boolean) as { price?: string | number; priceCurrency?: string; availability?: string; itemCondition?: string; seller?: { name?: string }; name?: string }[];
      const o = offers.find((x) => (!x.itemCondition || /schema\.org\/New(Condition)?$/i.test(x.itemCondition)) && (!seller || seller.test(x.seller?.name ?? "")) && (!x.priceCurrency || x.priceCurrency === "USD") && x.price != null);
      if (!o || !p.name) return null;
      const img = Array.isArray(p.image) ? p.image[0] : p.image;
      return { name: unesc(p.name), price: Math.round(Number(o.price) * 100), inStock: /InStock|LimitedAvailability/i.test(o.availability ?? ""), desc: p.description ?? "", ...(img?.startsWith("https://") ? { img } : {}) };
    }
  }
  return null;
}

async function sitemapUrls(index: string, sitemapRe: RegExp, urlRe: RegExp): Promise<string[] | null> {
  const idx = await get(index);
  if (!idx.ok) return null;
  const maps = [...idx.text.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]).filter((u) => sitemapRe.test(u));
  const out = new Set<string>();
  for (const s of maps) {
    if (Date.now() > DEADLINE) break;
    const r = await get(s);
    for (const m of r.text.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) if (urlRe.test(m[1])) out.add(m[1].replace(/&amp;/g, "&"));
  }
  return [...out];
}

async function schemaStore(id: string, index: string, sitemapRe: RegExp, urlRe: RegExp, seller: RegExp | undefined, numberFromDesc: boolean) {
  const mine = new Map<string, Listing>();
  const urls = await sitemapUrls(index, sitemapRe, urlRe);
  if (!urls) return { mine, ok: false, why: "sitemap unreadable" };
  console.log(`  ${id}: ${urls.length} LEGO product pages`);
  let ok = true;
  let why: string | undefined;
  let failed = 0;
  for (const u of urls) {
    if (Date.now() > DEADLINE) {
      ok = false;
      why = "deadline";
      break;
    }
    const r = await get(u);
    if (!r.ok) {
      if (/http 40[13]|http 429/.test(r.why)) {
        ok = false;
        why = r.why;
        break;
      }
      failed++;
      continue;
    }
    const o = offerOf(r.text, seller);
    if (!o || !/^LEGO\b/i.test(o.name)) continue;
    let n = setOf(o.name);
    if (!n && numberFromDesc) {
      const inDesc = [...new Set([...o.desc.matchAll(/\((\d{4,6})\)/g)].map((m) => m[1]))];
      if (inDesc.length === 1) n = setOf(`${o.name} ${inDesc[0]}`);
    }
    if (!n) continue;
    keep(id, mine, { s: id, n, p: o.price, st: o.inStock, u, ...(o.img ? { img: o.img } : {}), title: o.name });
  }
  if (failed > urls.length / 4) {
    ok = false;
    why ??= `${failed} pages failed`;
  }
  return { mine, ok, why };
}

async function main() {
  const jobs: [string, () => Promise<{ mine: Map<string, Listing>; ok: boolean; why?: string }>][] = [
    ["us-bestbuy", bestBuy],
    ["us-gamestop", () => schemaStore("us-gamestop", "https://www.gamestop.com/sitemap_index.xml", /product/i, /\/toys-games\/building-construction-sets\/products\/lego-/i, /gamestop/i, false)],
    ["us-boscovs", () => schemaStore("us-boscovs", "https://www.boscovs.com/sitemap-index.xml", /product-sitemap/i, /\/product\/lego-/i, undefined, true)],
  ];
  await Promise.all(
    jobs.map(async ([id, f]) => {
      try {
        const { mine, ok, why } = await f();
        for (const l of mine.values()) {
          delete l.title;
          listings.push(l);
        }
        read[id] = { at: new Date().toISOString(), listings: mine.size, ok, ...(why ? { why } : {}) };
      } catch (e) {
        read[id] = { at: new Date().toISOString(), listings: 0, ok: false, why: (e as Error).message };
      }
      console.log(id, JSON.stringify(read[id]));
    }),
  );
  mkdirSync("data/cache", { recursive: true });
  writeFileSync("data/cache/bigbox-offers.json", JSON.stringify({ at: new Date().toISOString(), read, listings }) + "\n");
  console.log(`bigbox: ${listings.length} listings, in stock ${listings.filter((l) => l.st).length}`);
}

if (process.argv[1]?.endsWith("bigbox.ts")) main().catch((e) => {
  console.error(e);
  process.exit(0);
});
