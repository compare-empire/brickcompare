// BrickCompare's own read of LEGO shelves at Shopify stores Compare Empire does not read (owner, 2026-11-28: "get more stores
// on the site"). Two modes, both only through scripts/polite-http.ts (robots.txt obeyed, honest User-Agent, 1.5 s between
// requests to a host, a 401/403/429 stops that host for the run):
//
//   probe  (weekly, own-stores-probe.yml): every candidate host in data/stores/candidates.json (the shops the family's sites
//          already know) is asked for /collections.json and /meta.json. A Shopify shop with a LEGO collection holding 12+
//          sealed sets is written to data/stores/own.json, with the market its OWN currency says (USD → US, EUR → EU…).
//          A host Compare Empire already reads is skipped: we never visit a store twice for the same prices.
//   crawl  (each price refresh, before the import): each shop in own.json, its LEGO collections' /products.json, at most
//          12 pages a collection and 3 collections a shop. Listings land in data/cache/own-offers.json (git-ignored); the
//          import takes a listing ONLY by its set number (src/lib/import/lego-title.ts) and puts it through the same guards
//          as every other store.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { politeGet } from "./polite-http";
import { isLegoHandle, legoSetOf, type ShopifyLike } from "../src/lib/import/lego-title";
import { REGIONS, type Region } from "../src/lib/regions";

const CURRENCY: Record<string, Region> = { USD: "US", AUD: "AU", GBP: "UK", CAD: "CA", EUR: "EU", SGD: "SG" };
const COUNTRY: Record<Region, string> = { US: "US", AU: "AU", UK: "GB", CA: "CA", EU: "DE", SG: "SG" };
const MIN_SETS = 12;
const PARALLEL = Number(process.env.OWN_PARALLEL || 10);
const DEADLINE = Date.now() + Number(process.env.OWN_MINUTES || 30) * 60_000;

export interface OwnStore {
  id: string;
  name: string;
  host: string;
  region: Region;
  currency: string;
  collections: string[];
  sets: number;
  probedAt: string;
}

interface Product extends ShopifyLike {
  handle: string;
  images?: { src: string }[];
  variants: { id: number; sku?: string | null; title?: string; price: string; available?: boolean; featured_image?: { src: string } | null }[];
}

const json = <T,>(text: string): T | null => {
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
};

async function pool<T>(items: T[], n: number, f: (x: T) => Promise<unknown>) {
  let i = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (i < items.length && Date.now() < DEADLINE) await f(items[i++]);
    }),
  );
}

/** Hosts Compare Empire already reads for LEGO (from the committed price files): never visited twice. */
function ceHosts(): Set<string> {
  const out = new Set<string>();
  for (const r of REGIONS) {
    const f = `data/prices/${r.toLowerCase()}.json`;
    if (!existsSync(f)) continue;
    const d = JSON.parse(readFileSync(f, "utf8")) as { stores: Record<string, { host: string; source: string }> };
    for (const s of Object.values(d.stores)) if (s.source === "compare-empire") out.add(s.host.replace(/^www\./, ""));
  }
  return out;
}

const idOf = (host: string) => "own-" + host.replace(/^(www|shop|store)\./, "").replace(/\.(com|co|net|org|store|shop|toys)?(\.[a-z]{2})?$/, "").replace(/[^a-z0-9]+/g, "");

async function products(host: string, handle: string, page: number, region: Region | null): Promise<Product[] | null> {
  const c = region ? `&country=${COUNTRY[region]}` : "";
  const r = await politeGet(`https://${host}/collections/${handle}/products.json?limit=250&page=${page}${c}`);
  if ("refused" in r || r.status !== 200) return null;
  return json<{ products: Product[] }>(r.text)?.products ?? null;
}

async function probe() {
  // Big toy chains on Shopify the family's lists lack (owner, 2026-11-28: the US needs its big stores). OWN_PROBE_ONLY
  // (comma-separated hosts) probes just those; every other shop keeps its line.
  const BIG_SHOPS = [{ host: "faoschwarz.com", name: "FAO Schwarz" }, { host: "www.mastermindtoys.com", name: "Mastermind Toys" }];
  const only = (process.env.OWN_PROBE_ONLY || "").split(",").map((h) => h.trim()).filter(Boolean);
  const all = [...(JSON.parse(readFileSync("data/stores/candidates.json", "utf8")) as { host: string; name: string }[]), ...BIG_SHOPS];
  const candidates = only.length ? all.filter((c) => only.includes(c.host)) : all;
  const skip = ceHosts();
  const prev = existsSync("data/stores/own.json") ? (JSON.parse(readFileSync("data/stores/own.json", "utf8")) as OwnStore[]) : [];
  const found: OwnStore[] = [];
  const why: Record<string, number> = {};
  const note = (k: string): void => void (why[k] = (why[k] ?? 0) + 1);
  await pool(candidates, PARALLEL, async ({ host, name }) => {
    if (skip.has(host.replace(/^www\./, ""))) return note("compare-empire reads it");
    const meta = await politeGet(`https://${host}/meta.json`);
    if ("refused" in meta || meta.status !== 200) return note("no meta");
    const m = json<{ currency?: string; name?: string }>(meta.text);
    const region = m?.currency ? CURRENCY[m.currency] : undefined;
    if (!region) return note("not shopify or other currency");
    const cols = await politeGet(`https://${host}/collections.json?limit=250`);
    const list = "refused" in cols ? null : json<{ collections: { handle: string; title: string; products_count?: number }[] }>(cols.text)?.collections;
    const handles = (list ?? [])
      .filter((c) => isLegoHandle(c.handle, c.title))
      .sort((a, b) => (b.products_count ?? 0) - (a.products_count ?? 0))
      .map((c) => c.handle);
    if (!handles.length) handles.push("lego");
    const keep: string[] = [];
    const sets = new Set<string>();
    for (const h of handles.slice(0, 4)) {
      const ps = await products(host, h, 1, null);
      if (!ps) continue;
      const before = sets.size;
      for (const p of ps) {
        const n = legoSetOf(p);
        if (n) sets.add(n);
      }
      if (sets.size > before) keep.push(h);
      if (keep.length >= 3) break;
    }
    if (sets.size < MIN_SETS) return note("fewer than 12 LEGO sets");
    note("taken");
    found.push({ id: idOf(host), name: (m?.name || name).trim().slice(0, 60), host, region, currency: m!.currency!, collections: keep, sets: sets.size, probedAt: new Date().toISOString() });
  });
  // A shop the probe could not reach this week keeps its line (its crawl then decides); an id is never reused for another host.
  const byHost = new Map(prev.map((s) => [s.host, s]));
  for (const s of found) byHost.set(s.host, s);
  const ids = new Set<string>();
  // Mirrors count once: a shop's *.myshopify.com twin, or two hosts of one market with the same shop name.
  const seenShop = new Set<string>();
  const ranked = [...byHost.values()].sort((a, b) => Number(a.host.endsWith(".myshopify.com")) - Number(b.host.endsWith(".myshopify.com")));
  const deduped = ranked.filter((s) => {
    const k = `${s.region}:${s.name.toLowerCase().replace(/[^a-z0-9]/g, "")}`;
    if (seenShop.has(k)) return false;
    seenShop.add(k);
    return true;
  });
  const out = deduped
    .filter((s) => !skip.has(s.host.replace(/^www\./, "")))
    .sort((a, b) => a.region.localeCompare(b.region) || b.sets - a.sets)
    .map((s) => {
      let id = s.id;
      while (ids.has(id)) id += "x";
      ids.add(id);
      return { ...s, id };
    });
  mkdirSync("data/stores", { recursive: true });
  writeFileSync("data/stores/own.json", JSON.stringify(out, null, 1) + "\n");
  console.log(`probe: ${candidates.length} candidates`, why, `→ ${out.length} shops`, Object.fromEntries(REGIONS.map((r) => [r, out.filter((s) => s.region === r).length])));
}

export interface OwnListing {
  s: string;
  n: string;
  p: number;
  st: boolean;
  u: string;
  img?: string;
}

async function crawl() {
  const shops = existsSync("data/stores/own.json") ? (JSON.parse(readFileSync("data/stores/own.json", "utf8")) as OwnStore[]) : [];
  const listings: OwnListing[] = [];
  const read: Record<string, { at: string; listings: number; ok: boolean; why?: string }> = {};
  await pool(shops, PARALLEL, async (s) => {
    let ok = true;
    let why: string | undefined;
    const mine = new Map<string, OwnListing>();
    for (const h of s.collections.slice(0, 3)) {
      for (let page = 1; page <= 12; page++) {
        if (Date.now() > DEADLINE) {
          ok = false;
          why = "deadline";
          break;
        }
        const ps = await products(s.host, h, page, s.region);
        if (!ps) {
          ok = page > 1 && ok;
          why ??= "collection unreadable";
          break;
        }
        for (const p of ps) {
          const n = legoSetOf(p);
          if (!n) continue;
          const v = p.variants[0];
          const price = Math.round(Number(v.price) * 100);
          if (!(price >= 500) || price >= 999_900) continue;
          let img = v.featured_image?.src ?? p.images?.[0]?.src;
          if (img?.startsWith("//")) img = `https:${img}`;
          const row: OwnListing = { s: s.id, n, p: price, st: v.available !== false, u: `https://${s.host}/products/${p.handle}`, ...(img?.startsWith("https://") ? { img } : {}) };
          const was = mine.get(n);
          if (!was || (row.st && !was.st) || (row.st === was.st && row.p < was.p)) mine.set(n, row);
        }
        if (ps.length < 250) break;
      }
    }
    listings.push(...mine.values());
    read[s.id] = { at: new Date().toISOString(), listings: mine.size, ok, ...(why ? { why } : {}) };
  });
  mkdirSync("data/cache", { recursive: true });
  writeFileSync("data/cache/own-offers.json", JSON.stringify({ at: new Date().toISOString(), read, listings }) + "\n");
  console.log(`crawl: ${shops.length} shops, ${listings.length} listings, ${Object.values(read).filter((r) => r.ok).length} read whole`);
}

const mode = process.argv[2];
(mode === "probe" ? probe() : mode === "crawl" ? crawl() : Promise.reject(new Error("usage: own-stores.ts probe|crawl"))).catch((e) => {
  console.error(e);
  process.exit(1);
});
