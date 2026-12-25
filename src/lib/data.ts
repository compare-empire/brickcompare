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

/** The day a set's lowest price in this market last moved (or was first read): its page's date in the sitemap. Undefined with no history. */
export function lastMoved(n: string, region: Region): string | undefined {
  const h = history(n, region);
  let i = h.length - 1;
  while (i > 0 && h[i - 1][1] === h[i][1]) i--;
  return h[i]?.[0];
}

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

/** LEGO.com's own "Coming soon" or "Pre-order" flag: a set that is announced but not on sale yet. */
export function isUpcoming(v: SetView): boolean {
  return v.lego?.avail === "B_COMING_SOON_AT_DATE" || v.lego?.avail === "A_PRE_ORDER_FOR_DATE";
}

/** Sets LEGO.com lists as coming soon or on pre-order, biggest first (the next wave, e.g. 1 January). */
export function comingSoon(region: Region): SetView[] {
  return pricedSets(region)
    .filter((v) => !v.best && isUpcoming(v))
    .sort((a, b) => (b.rrp ?? 0) - (a.rrp ?? 0) || b.set.pieces - a.set.pieces);
}

export function deals(region: Region, theme?: string): SetView[] {
  return pricedSets(region)
    .filter((v) => v.vsRrp != null && v.vsRrp >= 5 && v.inStockStores >= 1 && (!theme || v.set.theme === theme))
    .sort((a, b) => (b.vsRrp ?? 0) - (a.vsRrp ?? 0) || (b.rrp ?? 0) - (a.rrp ?? 0));
}

/** Themes whose "pieces" are tiles or mosaics, where a price per piece misleads. */
const NO_PER_PIECE = new Set(["DOTS", "Art", "Seasonal", "Minifigures", "Duplo"]);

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

// ---------- stats (BrickEconomy-style facts, every one computed from our own prices and Rebrickable's catalogue) ----------
const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};
export { median };

export interface SetStats {
  /** today's lowest in-stock price ÷ pieces, in cents (themes where pieces mislead get none) */
  perPiece: number | null;
  /** today's lowest price ÷ minifigures */
  perFig: number | null;
  /** lowest and highest daily low we have recorded, with the day */
  low: { p: number; d: string } | null;
  high: { p: number; d: string } | null;
  /** days of price history */
  days: number;
  /** cheapest vs dearest in-stock store today */
  spread: { lo: number; hi: number; save: number } | null;
  /** places in its theme (this market, priced sets) */
  piecesRank: { rank: number; of: number } | null;
  valueRank: { rank: number; of: number } | null;
  dealRank: { rank: number; of: number } | null;
  /** years since release */
  age: number;
  /** stores that list it (in stock or not) */
  listed: number;
}

export function setStats(v: SetView): SetStats {
  const h = history(v.set.n, v.region);
  const low = h.length ? h.reduce((a, b) => (b[1] < a[1] ? b : a)) : null;
  const high = h.length ? h.reduce((a, b) => (b[1] > a[1] ? b : a)) : null;
  const live = v.rows.filter((r) => r.inStock).map((r) => r.price);
  const figs = v.set.figs?.length ?? 0;
  const theme = pricedSets(v.region).filter((x) => x.set.theme === v.set.theme);
  const rank = (list: SetView[], key: (x: SetView) => number | null, asc: boolean) => {
    const ok = list.filter((x) => key(x) != null);
    const i = ok.sort((a, b) => (asc ? key(a)! - key(b)! : key(b)! - key(a)!)).findIndex((x) => x.set.n === v.set.n);
    return i >= 0 && ok.length > 1 ? { rank: i + 1, of: ok.length } : null;
  };
  const ppp = (x: SetView) => (x.best && x.set.pieces >= 50 && !NO_PER_PIECE.has(x.set.theme) ? x.best / x.set.pieces : null);
  return {
    perPiece: ppp(v) != null ? Math.round(ppp(v)! * 100) / 100 : null,
    perFig: v.best && figs ? Math.round(v.best / figs) : null,
    low: low ? { p: low[1], d: low[0] } : null,
    high: high ? { p: high[1], d: high[0] } : null,
    days: h.length,
    spread: live.length >= 2 ? { lo: Math.min(...live), hi: Math.max(...live), save: Math.max(...live) - Math.min(...live) } : null,
    piecesRank: rank(theme, (x) => x.set.pieces, false),
    valueRank: ppp(v) != null ? rank(theme, ppp, true) : null,
    dealRank: v.vsRrp != null && v.vsRrp > 0 ? rank(theme, (x) => (x.vsRrp != null && x.vsRrp > 0 ? x.vsRrp : null), false) : null,
    age: Math.max(0, new Date().getUTCFullYear() - v.set.year),
    listed: new Set(v.rows.map((r) => r.store.id)).size,
  };
}

export interface ThemeStat {
  theme: string;
  slug: string;
  sets: number;
  inStock: number;
  retiring: number;
  /** median % under RRP of the sets with an RRP and a price */
  medianOff: number | null;
  /** median price per piece, cents */
  medianPpp: number | null;
  cheapest: SetView | null;
  biggest: SetView | null;
  image: string | null;
}

export function themeStats(region: Region): ThemeStat[] {
  return once(`tstats:${region}`, () => {
    const by = new Map<string, SetView[]>();
    for (const v of pricedSets(region)) by.set(v.set.theme, [...(by.get(v.set.theme) ?? []), v]);
    return [...by.entries()]
      .map(([theme, list]) => {
        const live = list.filter((v) => v.best);
        const offs = live.filter((v) => v.vsRrp != null).map((v) => v.vsRrp!);
        const ppps = live.filter((v) => v.set.pieces >= 50 && !NO_PER_PIECE.has(theme)).map((v) => v.best! / v.set.pieces);
        const cheapest = [...live].sort((a, b) => a.best! - b.best!)[0] ?? null;
        const biggest = [...list].sort((a, b) => b.set.pieces - a.set.pieces)[0] ?? null;
        const pic = [...live].sort((a, b) => b.inStockStores - a.inStockStores || (b.rrp ?? 0) - (a.rrp ?? 0)).find((v) => v.image);
        return {
          theme,
          slug: themeSlug(theme),
          sets: list.length,
          inStock: live.length,
          retiring: list.filter((v) => v.retiringSoon).length,
          medianOff: median(offs),
          medianPpp: ppps.length ? Math.round(median(ppps.map((x) => x * 100))!) / 100 : null,
          cheapest,
          biggest,
          image: pic?.image ?? null,
        };
      })
      .sort((a, b) => b.sets - a.sets);
  });
}

/** Price bands for "shop by price", in the market's own currency (whole units). */
export const BANDS = [
  { slug: "under-25", label: "Under 25", lo: 0, hi: 2500 },
  { slug: "25-to-50", label: "25 to 50", lo: 2500, hi: 5000 },
  { slug: "50-to-100", label: "50 to 100", lo: 5000, hi: 10000 },
  { slug: "100-to-200", label: "100 to 200", lo: 10000, hi: 20000 },
  { slug: "200-plus", label: "200 and up", lo: 20000, hi: Infinity },
] as const;
export type Band = (typeof BANDS)[number];
export const bandBySlug = (s: string) => BANDS.find((b) => b.slug === s) ?? null;

export function inBand(region: Region, band: Band): SetView[] {
  return pricedSets(region)
    .filter((v) => v.best != null && v.best >= band.lo && v.best < band.hi)
    .sort((a, b) => (b.vsRrp ?? -99) - (a.vsRrp ?? -99) || b.inStockStores - a.inStockStores);
}

export function years(region: Region): { year: number; count: number }[] {
  return once(`years:${region}`, () => {
    const c = new Map<number, number>();
    for (const v of pricedSets(region)) if (v.set.year) c.set(v.set.year, (c.get(v.set.year) ?? 0) + 1);
    return [...c.entries()].map(([year, count]) => ({ year, count })).sort((a, b) => b.year - a.year);
  });
}

export const setsOfYear = (region: Region, year: number) =>
  pricedSets(region)
    .filter((v) => v.set.year === year)
    .sort((a, b) => Number(!!b.best) - Number(!!a.best) || b.inStockStores - a.inStockStores || (b.rrp ?? 0) - (a.rrp ?? 0));

/** Biggest moves of the daily low over `days` (only sets priced at both ends; nothing when history is too short). */
export function movers(region: Region, days: number): { up: { v: SetView; pct: number }[]; down: { v: SetView; pct: number }[] } {
  return once(`movers:${region}:${days}`, () => {
    const out: { v: SetView; pct: number }[] = [];
    for (const v of pricedSets(region)) {
      if (!v.best) continue;
      const c = change(v.set.n, region, days, v.best);
      if (c && c.full && Math.abs(c.pct) >= 3) out.push({ v, pct: c.pct });
    }
    return { up: out.filter((x) => x.pct > 0).sort((a, b) => b.pct - a.pct).slice(0, 12), down: out.filter((x) => x.pct < 0).sort((a, b) => a.pct - b.pct).slice(0, 12) };
  });
}

/** Sets in stock right now that are big builds (2,000+ pieces), most pieces first. */
export const bigBuilds = (region: Region) => pricedSets(region).filter((v) => v.best && v.set.pieces >= 2000).sort((a, b) => b.set.pieces - a.set.pieces);

/** Sets with the most minifigures, in stock. */
export const mostFigs = (region: Region) => pricedSets(region).filter((v) => v.best && (v.set.figs?.length ?? 0) >= 4).sort((a, b) => (b.set.figs?.length ?? 0) - (a.set.figs?.length ?? 0) || a.best! - b.best!);

/** Sets the most stores stock today: the best proxy we have for what people buy. */
export const mostStocked = (region: Region) => pricedSets(region).filter((v) => v.best).sort((a, b) => b.inStockStores - a.inStockStores || (b.rrp ?? 0) - (a.rrp ?? 0));

/** Every market's retiring-soon count, for the header strip (the layout cannot know the market; the browser picks). */
export const dealCounts = () => once("dcounts", () => Object.fromEntries(REGIONS.map((r) => [r, deals(r).length])) as Record<Region, number>);
export const retiringCounts = () => once("rcounts", () => Object.fromEntries(REGIONS.map((r) => [r, retiringSoon(r).length])) as Record<Region, number>);
