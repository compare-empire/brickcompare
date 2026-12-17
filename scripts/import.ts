// THE IMPORT (twice a day in .github/workflows/refresh-prices.yml). Everything it writes is public, committed JSON under data/:
// no database is read or written (owner, 2026-11-28: "keep everything, all the data in GitHub").
//
//  1. Catalogue: Rebrickable's free catalogue download (sets, themes, minifigures, inventories), refreshed weekly
//     → data/catalog/{sets,minifigs}.json
//  2. Store prices: Compare Empire's daily read of the LEGO shelves of its stores (Specifxx/compareempiretake2,
//     data/<market>/lego/raw/*.json, sparse checkout at SISTER_DIR). We never visit those stores a second time. An offer is
//     taken ONLY by the LEGO set number the store gave (Compare Empire's `mpn`), and only if that number is in the catalogue.
//  3. LEGO.com's own listings (scripts/lego-com.ts → data/lego/<market>.json): the RRP, LEGO.com's price, "Retiring soon".
//  4. → data/prices/<market>.json, today's lowest price per set in data/history/<market>/<date>.json, data/meta.json.
// Rules may only refuse: a price under 40% or over 250% of LEGO's RRP (or of the median, with no RRP and 3+ stores) is dropped;
// a store whose shelf sits under 60% of RRP across five or more sets is left out whole (too cheap to be true).
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "fs";
import { gunzipSync } from "zlib";
import { join } from "path";
import { REGIONS, type Region } from "../src/lib/regions";
import { displayTheme, NOT_SETS } from "../src/lib/themes";
import type { CatalogSet, HistoryDay, LegoListing, Minifig, Offer, RegionPrices, SetPrices, StoreInfo } from "../src/lib/types";
import { legoInStock } from "../src/lib/import/lego-com";
import { plausible, tooCheap } from "../src/lib/import/guards";
import { BIG_STORES } from "./bigbox";
import { refuseListing } from "../src/lib/import/lego-title";
import { legoStubs } from "../src/lib/import/lego-stubs";

const SISTER_DIR = process.env.SISTER_DIR || "../compareempiretake2";
const RB_DIR = process.env.REBRICKABLE_DIR || "data/cache/rebrickable";
const OFFER_MAX_AGE_MS = 72 * 3600 * 1000;
const today = new Date().toISOString().slice(0, 10);
const now = new Date().toISOString();

// ---------- CSV ----------
function csv(file: string): Record<string, string>[] {
  const text = gunzipSync(readFileSync(join(RB_DIR, file))).toString("utf8");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else q = false;
      } else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n") {
      row.push(cell.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  const [head, ...body] = rows;
  return body.filter((r) => r.length === head.length).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}

// ---------- 1. Catalogue ----------
function buildCatalog(): { sets: CatalogSet[]; figs: Minifig[] } {
  if (!existsSync(join(RB_DIR, "sets.csv.gz"))) {
    console.log("no Rebrickable download: keeping the committed catalogue");
    return { sets: JSON.parse(readFileSync("data/catalog/sets.json", "utf8")), figs: JSON.parse(readFileSync("data/catalog/minifigs.json", "utf8")) };
  }
  const themes = new Map(csv("themes.csv.gz").map((t) => [t.id, t]));
  const rootOf = (id: string) => {
    let t = themes.get(id);
    let guard = 0;
    while (t && t.parent_id && guard++ < 10) t = themes.get(t.parent_id);
    return t?.name ?? "Other";
  };
  const sets = new Map<string, CatalogSet>();
  for (const r of csv("sets.csv.gz")) {
    const m = /^(\d{3,7})-(\d+)$/.exec(r.set_num);
    if (!m) continue; // promotional codes, books with ISBNs, gear
    const [, n, ver] = m;
    const root = rootOf(r.theme_id);
    if (NOT_SETS.has(root)) continue;
    const pieces = Number(r.num_parts) || 0;
    if (pieces <= 0) continue;
    if (sets.has(n) && ver !== "1") continue; // the first version of a number is the set; later versions are reissues
    const own = themes.get(r.theme_id)?.name;
    const theme = displayTheme(root);
    sets.set(n, {
      n,
      name: r.name.trim(),
      year: Number(r.year) || 0,
      theme,
      ...(own && own !== root && displayTheme(own) !== theme ? { sub: own } : {}),
      pieces,
      ...(r.img_url?.startsWith("https://") ? { img: r.img_url } : {}),
    });
  }
  // Minifigures: which sets (first inventory version) each figure comes in.
  const invSet = new Map<string, string>();
  const bestVer = new Map<string, number>();
  for (const r of csv("inventories.csv.gz")) {
    const m = /^(\d{3,7})-1$/.exec(r.set_num);
    if (!m || !sets.has(m[1])) continue;
    const v = Number(r.version) || 1;
    if ((bestVer.get(m[1]) ?? Infinity) <= v) continue;
    bestVer.set(m[1], v);
    invSet.set(r.id, m[1]);
  }
  const figSets = new Map<string, Set<string>>();
  for (const r of csv("inventory_minifigs.csv.gz")) {
    const n = invSet.get(r.inventory_id);
    if (!n) continue;
    if (!figSets.has(r.fig_num)) figSets.set(r.fig_num, new Set());
    figSets.get(r.fig_num)!.add(n);
  }
  const figs: Minifig[] = [];
  for (const r of csv("minifigs.csv.gz")) {
    const s = figSets.get(r.fig_num);
    if (!s) continue;
    figs.push({ id: r.fig_num, name: r.name.trim(), parts: Number(r.num_parts) || 0, ...(r.img_url?.startsWith("https://") ? { img: r.img_url } : {}), sets: [...s].sort() });
    for (const n of s) {
      const set = sets.get(n)!;
      set.figs = [...(set.figs ?? []), r.fig_num];
    }
  }
  return { sets: [...sets.values()].sort((a, b) => a.n.localeCompare(b.n, "en", { numeric: true })), figs: figs.sort((a, b) => a.id.localeCompare(b.id)) };
}

// ---------- 2. Compare Empire's store reads ----------
interface CeOffer {
  retailer: string;
  title: string;
  url: string;
  price: number;
  inStock: boolean;
  image?: string;
  mpn?: string;
}
const CE_DIR: Record<Region, string | null> = { US: "data/us/lego", AU: "data/lego", UK: "data/uk/lego", CA: "data/ca/lego", EU: null, SG: "data/sg/lego" };

function ceStores(region: Region): Map<string, StoreInfo> {
  const out = new Map<string, StoreInfo>();
  const dir = CE_DIR[region];
  if (!dir) return out;
  const f = join(SISTER_DIR, dir, "catalog.json");
  if (!existsSync(f)) return out;
  const cat = JSON.parse(readFileSync(f, "utf8")) as { retailers: { id: string; name: string; site: string }[] };
  for (const r of cat.retailers) out.set(r.id, { id: r.id, name: r.name, host: r.site.replace(/^https?:\/\//, "").replace(/\/.*$/, ""), source: "compare-empire" });
  return out;
}

function ceOffers(region: Region, known: Set<string>): { offers: Map<string, Offer[]>; storesRead: Record<string, { at: string; offers: number; taken: number }> } {
  const offers = new Map<string, Offer[]>();
  const storesRead: Record<string, { at: string; offers: number; taken: number }> = {};
  const dir = CE_DIR[region];
  const raw = dir ? join(SISTER_DIR, dir, "raw") : null;
  if (!raw || !existsSync(raw)) return { offers, storesRead };
  for (const f of readdirSync(raw).filter((x) => x.endsWith(".json"))) {
    const d = JSON.parse(readFileSync(join(raw, f), "utf8")) as { scrapedAt?: string; offers?: CeOffer[] };
    const at = d.scrapedAt ?? "";
    const store = f.replace(/\.json$/, "");
    const fresh = at && Date.now() - Date.parse(at) <= OFFER_MAX_AGE_MS;
    let taken = 0;
    for (const o of d.offers ?? []) {
      if (!fresh) break;
      const n = o.mpn && /^\d{3,7}$/.test(o.mpn) ? o.mpn : null;
      if (!n || !known.has(n)) continue;
      if (!(o.price > 0) || !/^https:\/\//.test(o.url)) continue;
      if (refuseListing(n, o.title ?? "", o.url)) continue;
      const list = offers.get(n) ?? [];
      // One row per store: the cheapest in-stock listing it has for the set.
      const row: Offer = { s: o.retailer || store, p: Math.round(o.price * 100), st: !!o.inStock, u: o.url, ...(o.image?.startsWith("https://") ? { img: o.image } : {}), t: at };
      const i = list.findIndex((x) => x.s === row.s);
      if (i < 0) list.push(row);
      else if ((row.st && !list[i].st) || (row.st === list[i].st && row.p < list[i].p)) list[i] = row;
      offers.set(n, list);
      taken++;
    }
    storesRead[store] = { at, offers: (d.offers ?? []).length, taken };
  }
  return { offers, storesRead };
}

// ---------- 2b. Our own read of the shops Compare Empire does not read (scripts/own-stores.ts) ----------
interface OwnFile {
  at: string;
  read: Record<string, { at: string; ok: boolean }>;
  listings: { s: string; n: string; p: number; st: boolean; u: string; img?: string }[];
}
// The big US stores' read (scripts/bigbox.ts) has the same shape and the same rules as the own-store crawl.
const ownShops = (): { id: string; name: string; host: string; region: Region }[] => [
  ...(existsSync("data/stores/own.json") ? JSON.parse(readFileSync("data/stores/own.json", "utf8")) : []),
  ...BIG_STORES,
];
const ownRun = (): OwnFile | null => {
  const files = ["data/cache/own-offers.json", "data/cache/bigbox-offers.json"].filter((f) => existsSync(f)).map((f) => JSON.parse(readFileSync(f, "utf8")) as OwnFile);
  if (!files.length) return null;
  return { at: files[0].at, read: Object.assign({}, ...files.map((f) => f.read)), listings: files.flatMap((f) => f.listings) };
};

/** A shop read whole this run gives today's rows; a shop not read keeps its last rows for 72 hours after its last good read, never longer. */
function ownOffers(region: Region, known: Set<string>, run: OwnFile | null): { stores: Map<string, StoreInfo>; offers: Map<string, Offer[]>; read: Record<string, { at: string; offers: number; taken: number }> } {
  const shops = ownShops().filter((s) => s.region === region);
  const stores = new Map(shops.map((s) => [s.id, { id: s.id, name: s.name, host: s.host, source: "own" as const }]));
  const offers = new Map<string, Offer[]>();
  const read: Record<string, { at: string; offers: number; taken: number }> = {};
  const prevFile = `data/prices/${region.toLowerCase()}.json`;
  const prev = existsSync(prevFile) ? (JSON.parse(readFileSync(prevFile, "utf8")) as RegionPrices) : null;
  const add = (n: string, o: Offer) => {
    // A URL that ends in the store's own product id (Boscov's: /product/lego-creator-retro-camera/817939) is judged by the handle before it.
    if (!known.has(n) || refuseListing(n, "", o.u.replace(/\/\d+$/, ""))) return;
    const list = offers.get(n) ?? [];
    list.push(o);
    offers.set(n, list);
  };
  for (const s of shops) {
    const r = run?.read[s.id];
    if (r?.ok) {
      const mine = run!.listings.filter((l) => l.s === s.id);
      for (const l of mine) add(l.n, { s: s.id, p: l.p, st: l.st, u: l.u, ...(l.img ? { img: l.img } : {}), t: r.at });
      read[s.id] = { at: r.at, offers: mine.length, taken: mine.filter((l) => known.has(l.n)).length };
    } else if (prev) {
      let kept = 0;
      for (const [n, sp] of Object.entries(prev.sets))
        for (const o of sp.o)
          if (o.s === s.id && Date.now() - Date.parse(o.t) <= OFFER_MAX_AGE_MS) {
            add(n, o);
            kept++;
          }
      read[s.id] = { at: r?.at ?? "", offers: 0, taken: kept };
    }
  }
  return { stores, offers, read };
}

// ---------- 3. LEGO.com ----------
function legoListings(region: Region): { sets: Record<string, LegoListing>; updatedAt: string | null; run?: unknown } {
  const f = `data/lego/${region.toLowerCase()}.json`;
  if (!existsSync(f)) return { sets: {}, updatedAt: null };
  const d = JSON.parse(readFileSync(f, "utf8"));
  return { sets: d.sets ?? {}, updatedAt: d.updatedAt ?? null, run: d.run };
}

// ---------- guards ----------
function bestOf(sp: SetPrices): number | null {
  const ps = sp.o.filter((o) => o.st).map((o) => o.p);
  if (sp.lego && legoInStock(sp.lego.avail) && sp.lego.price) ps.push(sp.lego.price);
  return ps.length ? Math.min(...ps) : null;
}

// ---------- history backfill from Compare Empire's own daily records ----------
function backfill(region: Region, known: Set<string>) {
  const dir = CE_DIR[region];
  const src = dir ? join(SISTER_DIR, dir, "history") : null;
  if (!src || !existsSync(src)) return 0;
  const outDir = `data/history/${region.toLowerCase()}`;
  mkdirSync(outDir, { recursive: true });
  let n = 0;
  for (const f of readdirSync(src).filter((x) => /^\d{4}-\d\d-\d\d\.json$/.test(x))) {
    if (f.slice(0, 10) >= today || existsSync(join(outDir, f))) continue;
    const d = JSON.parse(readFileSync(join(src, f), "utf8")) as Record<string, Record<string, Record<string, number>>>;
    const day: HistoryDay = {};
    for (const [slug, variants] of Object.entries(d)) {
      const num = /^lego-(\d{3,7})$/.exec(slug)?.[1];
      if (!num || !known.has(num)) continue;
      const ps = Object.values(variants.std ?? {}).filter((p) => p > 0);
      if (ps.length) day[num] = Math.round(Math.min(...ps) * 100);
    }
    if (Object.keys(day).length) {
      writeFileSync(join(outDir, f), JSON.stringify(day) + "\n");
      n++;
    }
  }
  return n;
}

// ---------- main ----------
function main() {
  mkdirSync("data/catalog", { recursive: true });
  mkdirSync("data/prices", { recursive: true });
  const built = buildCatalog();
  const figs = built.figs;
  // Sets LEGO.com already lists that Rebrickable has not added yet (a new wave on "Coming soon" or pre-order). The committed
  // catalogue (kept on runs without a Rebrickable download) carries last run's stubs: they are rebuilt, never kept.
  const rbSets = built.sets.filter((s) => !s.fromLego);
  const rbKnown = new Set(rbSets.map((s) => s.n));
  const stubs = legoStubs(rbKnown, REGIONS.map((r) => legoListings(r).sets), Number(today.slice(0, 4)));
  const sets = [...rbSets, ...stubs].sort((a, b) => a.n.localeCompare(b.n, "en", { numeric: true }));
  console.log(`catalogue: ${rbSets.length} rows, ${stubs.length} LEGO.com-only sets added`);
  writeFileSync("data/catalog/sets.json", JSON.stringify(sets) + "\n");
  writeFileSync("data/catalog/minifigs.json", JSON.stringify(figs) + "\n");
  const known = new Set(sets.map((s) => s.n));
  const meta: Record<string, unknown> = { updatedAt: now, catalog: { sets: sets.length, minifigs: figs.length }, regions: {} };

  const run = ownRun();
  for (const region of REGIONS) {
    const stores = ceStores(region);
    const { offers, storesRead } = ceOffers(region, known);
    const own = ownOffers(region, known, run);
    for (const [id, info] of own.stores) if (!stores.has(id)) stores.set(id, info);
    for (const [n, list] of own.offers) offers.set(n, [...(offers.get(n) ?? []), ...list]);
    Object.assign(storesRead, own.read);
    const lego = legoListings(region);
    const priced: Record<string, SetPrices> = {};
    const ratios = new Map<string, number[]>();
    const nums = new Set([...offers.keys(), ...Object.keys(lego.sets).filter((n) => known.has(n))]);
    for (const n of nums) {
      const l = lego.sets[n];
      const rrp = l?.rrp ?? null;
      const list = plausible(offers.get(n) ?? [], rrp);
      if (rrp) for (const o of list) ratios.set(o.s, [...(ratios.get(o.s) ?? []), o.p / rrp]);
      priced[n] = { o: list, ...(l && known.has(n) ? { lego: l } : {}) };
    }
    const cheap = tooCheap(ratios);
    for (const sp of Object.values(priced)) {
      sp.o = sp.o.filter((o) => !cheap.has(o.s)).sort((a, b) => Number(b.st) - Number(a.st) || a.p - b.p);
    }
    for (const [n, sp] of Object.entries(priced)) if (!sp.o.length && !sp.lego) delete priced[n];
    if (Object.keys(lego.sets).length) stores.set("lego", { id: "lego", name: "LEGO.com", host: "www.lego.com", source: "lego" });
    const used = new Set(Object.values(priced).flatMap((sp) => sp.o.map((o) => o.s)));
    const file: RegionPrices = {
      region,
      updatedAt: now,
      stores: Object.fromEntries([...stores.entries()].filter(([id]) => used.has(id) || id === "lego")),
      sets: Object.fromEntries(Object.entries(priced).sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true }))),
    };
    writeFileSync(`data/prices/${region.toLowerCase()}.json`, JSON.stringify(file) + "\n");

    // Today's lowest in-stock price per set (re-written each run; the last run of the day wins).
    const backfilled = backfill(region, known);
    const hdir = `data/history/${region.toLowerCase()}`;
    mkdirSync(hdir, { recursive: true });
    const day: HistoryDay = {};
    for (const [n, sp] of Object.entries(priced)) {
      const b = bestOf(sp);
      if (b) day[n] = b;
    }
    if (Object.keys(day).length) writeFileSync(join(hdir, `${today}.json`), JSON.stringify(day) + "\n");

    const twoStores = Object.values(priced).filter((sp) => new Set(sp.o.filter((o) => o.st).map((o) => o.s)).size + (sp.lego && legoInStock(sp.lego.avail) ? 1 : 0) >= 2).length;
    (meta.regions as Record<string, unknown>)[region] = {
      sets: Object.keys(priced).length,
      setsWithTwoStores: twoStores,
      stores: Object.keys(file.stores).length,
      refused: [...cheap],
      storesRead,
      lego: { updatedAt: lego.updatedAt, listings: Object.keys(lego.sets).length, run: lego.run ?? null },
      backfilledDays: backfilled,
    };
    console.log(`${region}: ${Object.keys(priced).length} sets priced, ${twoStores} at 2+ stores, ${Object.keys(file.stores).length} stores${cheap.size ? `, refused ${[...cheap].join(" ")}` : ""}`);
  }
  writeFileSync("data/meta.json", JSON.stringify(meta, null, 1) + "\n");
}

main();
