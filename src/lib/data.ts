// The one seam between pages and data: every page reads the committed JSON under data/ through these loaders, never a database
// and never a store (cost rules, CLAUDE.md). Each file is read once per server instance and kept in memory.
import { existsSync, readdirSync, readFileSync } from "fs";
import { join } from "path";
import { REGIONS, type Region } from "./regions";
import { legoInStock } from "./import/lego-com";
import { setSlug, themeSlug } from "./themes";
import type { CatalogSet, HistoryDay, LegoListing, Minifig, Offer, RegionPrices, StoreInfo } from "./types";

const DATA = process.env.BRICK_DATA_DIR || join(process.cwd(), "data");
const memo = new Map<string, unknown>();
function once<T>(key: string, f: () => T): T {
  if (!memo.has(key)) memo.set(key, f());
  return memo.get(key) as T;
}
const readJson = <T,>(rel: string, fallback: T): T => {
  const f = join(DATA, rel);
  return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as T) : fallback;
};

export const allSets = () => once("sets", () => readJson<CatalogSet[]>("catalog/sets.json", []));
export const setIndex = () => once("setIndex", () => new Map(allSets().map((s) => [s.n, s])));
export const getSet = (n: string) => setIndex().get(n) ?? null;
export const allMinifigs = () => once("figs", () => readJson<Minifig[]>("catalog/minifigs.json", []));
export const figIndex = () => once("figIndex", () => new Map(allMinifigs().map((f) => [f.id, f])));
export const meta = () => once("meta", () => readJson<{ updatedAt?: string; regions?: Record<string, { stores?: number; setsWithTwoStores?: number }> }>("meta.json", {}));

export const prices = (r: Region) =>
  once(`prices:${r}`, () => readJson<RegionPrices>(`prices/${r.toLowerCase()}.json`, { region: r, updatedAt: "", stores: {}, sets: {} }));

/** One row of a price table: a store or LEGO.com, its own currency, in cents. */
export interface Row {
  store: StoreInfo;
  price: number;
  inStock: boolean;
  url: string;
  seen: string;
  note?: string;
  isLego?: boolean;
}

export interface SetView {
  set: CatalogSet;
  slug: string;
  region: Region;
  rows: Row[];
  /** lowest in-stock price today */
  best: number | null;
  bestRow: Row | null;
  /** LEGO's own list price in this market */
  rrp: number | null;
  /** percent under (positive) or over (negative) RRP */
  vsRrp: number | null;
  /** stores with it in stock (LEGO.com counts) */
  inStockStores: number;
  retiringSoon: boolean;
  isNew: boolean;
  lego: LegoListing | null;
  image: string | null;
}

export function setView(n: string, region: Region): SetView | null {
  const set = getSet(n);
  if (!set) return null;
  const p = prices(region);
  const sp = p.sets[n];
  const rows: Row[] = [];
  for (const o of sp?.o ?? []) {
    const store = p.stores[o.s];
    if (!store) continue;
    rows.push({ store, price: o.p, inStock: o.st, url: o.u, seen: o.t });
  }
  const lego = sp?.lego ?? null;
  if (lego && lego.price && p.stores.lego) {
    rows.push({ store: p.stores.lego, price: lego.price, inStock: legoInStock(lego.avail), url: `https://www.lego.com${lego.path}`, seen: lego.t, note: lego.availText, isLego: true });
  }
  rows.sort((a, b) => Number(b.inStock) - Number(a.inStock) || a.price - b.price);
  const live = rows.filter((r) => r.inStock);
  const bestRow = live[0] ?? null;
  const best = bestRow?.price ?? null;
  const rrp = lego?.rrp ?? null;
  const image = sp?.o.find((o) => o.img)?.img ?? lego?.img ?? set.img ?? null;
  return {
    set,
    slug: setSlug(set.n, set.name),
    region,
    rows,
    best,
    bestRow,
    rrp,
    vsRrp: best && rrp ? Math.round((1 - best / rrp) * 100) : null,
    inStockStores: new Set(live.map((r) => r.store.id)).size,
    retiringSoon: !!lego?.retiringSoon,
    isNew: !!lego?.isNew,
    lego,
    image,
  };
}

/** Every set with at least one price in the market. */
export const pricedSets = (region: Region) =>
  once(`priced:${region}`, () =>
    Object.keys(prices(region).sets)
      .map((n) => setView(n, region))
      .filter((v): v is SetView => !!v && v.rows.length > 0),
  );

/** Indexable: two or more stores have it in stock in this market (owner's acceptance rule: real prices from at least 2 stores). */
export const isIndexable = (v: SetView) => v.inStockStores >= 2;

// ---------- history ----------
export const historyDays = (region: Region) =>
  once(`hdays:${region}`, () => {
    const dir = join(DATA, "history", region.toLowerCase());
    if (!existsSync(dir)) return [] as string[];
    return readdirSync(dir)
      .filter((f) => /^\d{4}-\d\d-\d\d\.json$/.test(f))
      .map((f) => f.slice(0, 10))
      .sort();
  });

const historyAll = (region: Region) =>
  once(`hist:${region}`, () => {
    const out = new Map<string, [string, number][]>();
    for (const d of historyDays(region)) {
      const day = readJson<HistoryDay>(`history/${region.toLowerCase()}/${d}.json`, {});
      for (const [n, c] of Object.entries(day)) {
        if (!out.has(n)) out.set(n, []);
        out.get(n)!.push([d, c]);
      }
    }
    return out;
  });

export const history = (n: string, region: Region) => historyAll(region).get(n) ?? [];

/** Change of the lowest price over `days`, from the oldest recorded day at least that old (else the oldest we have, flagged). */
export function change(n: string, region: Region, days: number, now: number | null): { pct: number; from: string; full: boolean } | null {
  const h = history(n, region);
  if (!h.length || now == null) return null;
  const cutoff = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const older = h.filter(([d]) => d <= cutoff);
  const base = older.length ? older[older.length - 1] : h[0];
  if (base[0] === new Date().toISOString().slice(0, 10)) return null;
  return { pct: Math.round(((now - base[1]) / base[1]) * 1000) / 10, from: base[0], full: older.length > 0 };
}

// ---------- lists ----------
export function retiringSoon(region: Region): SetView[] {
  return pricedSets(region)
    .filter((v) => v.retiringSoon)
    .sort((a, b) => (a.lego?.rsSince ?? "9").localeCompare(b.lego?.rsSince ?? "9") || (b.vsRrp ?? -99) - (a.vsRrp ?? -99) || (b.rrp ?? 0) - (a.rrp ?? 0));
}

export function deals(region: Region, theme?: string): SetView[] {
  return pricedSets(region)
    .filter((v) => v.vsRrp != null && v.vsRrp >= 5 && v.inStockStores >= 1 && (!theme || v.set.theme === theme))
    .sort((a, b) => (b.vsRrp ?? 0) - (a.vsRrp ?? 0) || (b.rrp ?? 0) - (a.rrp ?? 0));
}

/** Themes whose "pieces" are tiles or mosaics, where a price per piece misleads. */
const NO_PER_PIECE = new Set(["DOTS", "Art", "Seasonal", "Minifigures"]);

/** Best value by price per piece (in stock, 300+ pieces). */
export function bestValue(region: Region, theme?: string): SetView[] {
  return pricedSets(region)
    .filter((v) => v.best && v.set.pieces >= 300 && !NO_PER_PIECE.has(v.set.theme) && (!theme || v.set.theme === theme))
    .sort((a, b) => a.best! / a.set.pieces - b.best! / b.set.pieces);
}

export function themes(region: Region): { theme: string; slug: string; count: number }[] {
  return once(`themes:${region}`, () => {
    const c = new Map<string, number>();
    for (const v of pricedSets(region)) c.set(v.set.theme, (c.get(v.set.theme) ?? 0) + 1);
    return [...c.entries()].map(([theme, count]) => ({ theme, slug: themeSlug(theme), count })).sort((a, b) => b.count - a.count);
  });
}

export function themeBySlug(slug: string): string | null {
  for (const r of REGIONS) for (const t of themes(r)) if (t.slug === slug) return t.theme;
  const s = allSets().find((x) => themeSlug(x.theme) === slug);
  return s?.theme ?? null;
}

export function minifigView(id: string, region: Region) {
  const fig = figIndex().get(id);
  if (!fig) return null;
  const sets = fig.sets.map((n) => setView(n, region)).filter((v): v is SetView => !!v);
  const rarity = fig.sets.length === 1 ? "Exclusive to one set" : fig.sets.length <= 3 ? `In ${fig.sets.length} sets` : `Common: in ${fig.sets.length} sets`;
  const cheapest = sets.filter((v) => v.best).sort((a, b) => a.best! - b.best!)[0] ?? null;
  return { fig, sets, rarity, cheapest };
}

export const regionHasPage = (n: string) => !!getSet(n);
export const storeOf = (region: Region, id: string): StoreInfo | null => prices(region).stores[id] ?? null;
export type { Offer };
