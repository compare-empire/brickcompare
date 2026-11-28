// What a set page may show of Amazon in the US: the ASIN's own tagged link (data/amazon/asins-us.json, from
// scripts/amazon-asins.ts; ASINs may be stored) and, only while under 24 hours old, the price this build fetched from Amazon's
// Creators API (data/amazon-live/us.json, git-ignored, never committed: Amazon's licence lets a price be kept 24 hours and shown
// with its time). Read only by the price table's pinned Amazon row: never a sort, "Cheapest", deals, alerts, history, the feed,
// metadata, JSON-LD or the quick view. The browser hides the price past 24 hours too (components/AmazonPrice.tsx).
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { REGION, type Region } from "./regions";

export type AsinFile = Record<string, { asin: string | null; checked: string }>;
export type LiveFile = { fetchedAt: string; prices: Record<string, { asin: string; cents: number }> };
export interface AmazonLive { asin: string; url: string; cents?: number; at?: string }

export const AMAZON_MAX_AGE_H = 24;
export const isFreshAmazonPrice = (at: string | undefined, now = Date.now()) =>
  !!at && Number.isFinite(Date.parse(at)) && now - Date.parse(at) < AMAZON_MAX_AGE_H * 3600_000 && Date.parse(at) <= now + 60_000;

const read = <T,>(f: string): T | null => {
  try {
    return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as T) : null;
  } catch {
    return null;
  }
};
let files: { asins: AsinFile; live: LiveFile | null } | null = null;

/** The set's own Amazon.com listing (and this build's price while fresh), or null: then the row keeps its search link. */
export function amazonLiveFor(n: string, region: Region, now = Date.now()): AmazonLive | null {
  const a = REGION[region].amazon;
  if (region !== "US" || !a) return null;
  files ??= { asins: read<AsinFile>(path.join(process.cwd(), "data", "amazon", "asins-us.json")) ?? {}, live: read<LiveFile>(path.join(process.cwd(), "data", "amazon-live", "us.json")) };
  const asin = files.asins[n]?.asin;
  if (!asin || !/^[A-Z0-9]{10}$/.test(asin)) return null;
  const url = `https://${a.host}/dp/${asin}?tag=${encodeURIComponent(a.tag)}&ascsubtag=${encodeURIComponent(`brick-us-row-${n}`)}`;
  const l = files.live && isFreshAmazonPrice(files.live.fetchedAt, now) ? files.live.prices[n] : undefined;
  return l && l.asin === asin ? { asin, url, cents: l.cents, at: files.live!.fetchedAt } : { asin, url };
}
