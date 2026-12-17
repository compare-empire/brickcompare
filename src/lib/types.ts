import type { Region } from "./regions";

/** One LEGO set in the catalogue (Rebrickable's free catalogue download, refreshed weekly). */
export interface CatalogSet {
  /** set number without the version suffix: "75192" */
  n: string;
  name: string;
  year: number;
  /** display theme, e.g. "Star Wars" */
  theme: string;
  /** the Rebrickable sub-theme, when it differs from the theme */
  sub?: string;
  pieces: number;
  /** Rebrickable's picture (only shown when no store photo exists) */
  img?: string;
  /** minifigures in the set (Rebrickable inventory), fig ids */
  figs?: string[];
  /** built from LEGO.com's own listing because Rebrickable has not listed the number yet (lib/import/lego-stubs.ts) */
  fromLego?: true;
}

export interface Minifig {
  id: string;
  name: string;
  parts: number;
  img?: string;
  /** set numbers this figure comes in */
  sets: string[];
}

/** One store's price for a set in one region. Cents, the store's own currency. */
export interface Offer {
  /** store id */
  s: string;
  /** price in cents */
  p: number;
  /** in stock */
  st: boolean;
  /** product URL at the store (no tracking added; affiliate tags are added on the way out) */
  u: string;
  /** the store's photo of it */
  img?: string;
  /** when our import last read this price (ISO) */
  t: string;
}

/** LEGO.com's own listing of a set in one market. */
export interface LegoListing {
  /** LEGO's list price (the RRP) in cents */
  rrp: number | null;
  /** LEGO.com's selling price today in cents */
  price: number | null;
  /** LEGO.com availability code (E_AVAILABLE, F_BACKORDER_FOR_DATE, H_OUT_OF_STOCK, K_SOLD_OUT, L_RETIRED…) */
  avail: string;
  availText?: string;
  retiringSoon: boolean;
  /** the first day LEGO.com flagged it "Retiring soon" in this market, as our reads saw it */
  rsSince?: string;
  isNew: boolean;
  path: string;
  img?: string;
  pieces?: number;
  name?: string;
  theme?: string;
  /** when this listing was last read (ISO) */
  t: string;
}

export interface SetPrices {
  o: Offer[];
  lego?: LegoListing;
}

export interface StoreInfo {
  id: string;
  name: string;
  host: string;
  /** where our data for it comes from: Compare Empire's daily store read, or LEGO.com */
  source: "compare-empire" | "lego" | "own";
}

export interface RegionPrices {
  region: Region;
  updatedAt: string;
  stores: Record<string, StoreInfo>;
  sets: Record<string, SetPrices>;
}

/** data/history/<region>/<yyyy-mm-dd>.json: the day's lowest in-stock price per set, cents. */
export type HistoryDay = Record<string, number>;
