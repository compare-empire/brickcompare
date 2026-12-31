// Tells IndexNow which pages changed, and only those. Bing takes it, and Copilot, Yahoo and most of DuckDuckGo answer from Bing's index;
// Google does not. It runs once the day's release is live (scripts/wait-release.sh): a page pinged sooner is read as it was or, when it is
// new, as a 404. Every page of the sitemap is sent once, and again when
//   - a theme, year or price page's first line (lib/list-answer.ts) names another set, price or store, or is worded anew. Its day is left
//     out: a line that only grew a day older is no change;
//   - it is a market's home page or one of its lists of the day's prices (DAILY), once a day; or a guide, when it is edited;
//   - a set's lowest in-stock price in that market moved 5% or more, or the price line on every set page is worded anew.
// At most 2,000 URLs a run: lists and guides first, then sets, dearest first. What does not fit stays due. What was sent is
// data/state/indexnow.json (public: prices and fingerprints only), committed by refresh-prices.yml. A failed ping changes nothing.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { allPages } from "../src/lib/all-pages";
import { SITE } from "../src/site.config";
import { priceLabel } from "../src/lib/answer-lines";
import { BANDS, inBand, meta, pricedSets, setsOfYear, themes, years } from "../src/lib/data";
import { INDEXNOW_KEY } from "../src/lib/indexnow-key";
import { listAnswer } from "../src/lib/list-answer";
import { regionPath, REGIONS } from "../src/lib/regions";
import { GUIDES } from "../src/views/Guides";

export const MOVE_PCT = 5;
export const MAX_URLS = 2000;
const FILE = "data/state/indexnow.json";
/** What a page was when it was sent: its price in cents, a fingerprint of its words, or null when it has neither to compare. */
export type Sent = number | string | null;
export interface Page { url: string; is: Sent }
/** `words`: the price line every set page carries, as it stood when the set pages were sent. */
export interface IndexNowState { sent: Record<string, Sent>; words?: string; at?: string }

export const fingerprint = (text: string): string => createHash("sha1").update(text).digest("hex").slice(0, 8);

/** Pure: is this page news to an engine that was last told of it as `was` (undefined: never)? */
export function changed(was: Sent | undefined, is: Sent): boolean {
  if (was === undefined) return true;
  if (is === null) return false;
  if (typeof was === "number" && typeof is === "number") return Math.abs(is - was) / was >= MOVE_PCT / 100;
  return was !== is;
}

/** Pure: the changed pages to send this run: those with words of their own first, then sets, dearest first. */
export function pick(pages: readonly Page[], sent: Record<string, Sent>): string[] {
  const weight = (is: Sent) => (typeof is === "string" ? Number.MAX_SAFE_INTEGER : is ?? 0);
  return pages.filter((p) => changed(sent[p.url], p.is)).sort((a, b) => weight(b.is) - weight(a.is)).slice(0, MAX_URLS).map((p) => p.url);
}

/** The price line every set page carries, as its source writes it: when it reads differently, all of them do. */
export function setWords(): string {
  const src = readFileSync("src/views/SetPage.tsx", "utf8");
  return fingerprint(src.match(/<p className="set-line">[\s\S]*?<\/p>/)![0] + priceLabel({ region: "US", seen: null, stores: 2, inStock: true }));
}

/** What the record keeps when set pages read differently now: every other page. Until 22 December 2026 it held only each page's day and no
 *  `words`, and most of it was sent weeks before Bing knew this site: that one starts again. */
export function stillKnown(state: IndexNowState, words: string): Record<string, Sent> {
  if (state.words === words) return state.sent;
  return state.words ? Object.fromEntries(Object.entries(state.sent).filter(([url]) => !new URL(url).pathname.includes("/set/"))) : {};
}

/** A market's home page and its lists that show each day's prices. */
const DAILY = ["/", "/deals", "/retiring-soon", "/themes", "/stats"];

/** Every page any engine is asked to list (lib/all-pages.ts; Google's own list is shorter), with what to compare it by. */
export function pages(): Page[] {
  const today = (meta().updatedAt ?? new Date().toISOString()).slice(0, 10);
  const is = new Map<string, Sent>();
  for (const r of REGIONS) {
    const put = (path: string, v: Sent) => is.set(regionPath(r, path), v);
    const list = (path: string, sets: ReturnType<typeof pricedSets>) => put(path, fingerprint(listAnswer(r, sets, { dated: false }) ?? "none in stock"));
    for (const p of DAILY) put(p, today);
    for (const t of themes(r)) list(`/themes/${t.slug}`, pricedSets(r).filter((v) => v.set.theme === t.theme));
    for (const b of BANDS) list(`/price/${b.slug}`, inBand(r, b));
    for (const y of years(r)) list(`/years/${y.year}`, setsOfYear(r, y.year));
    for (const v of pricedSets(r)) put(`/set/${v.slug}`, v.best);
  }
  const guides = fingerprint(readFileSync("src/views/Guides.tsx", "utf8"));
  for (const p of ["/guides", ...GUIDES.map((g) => `/guides/${g.slug}`)]) is.set(p, guides);
  return [...new Set(allPages().map((e) => e.url))].map((url) => ({ url, is: is.get(new URL(url).pathname) ?? null }));
}

async function main() {
  const state: IndexNowState = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : { sent: {} };
  const words = setWords();
  const sent = stillKnown(state, words);
  const all = pages();
  const urls = pick(all, sent);
  if (!urls.length) return console.log("[indexnow] no page changed, nothing sent");
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(SITE.url).host, key: INDEXNOW_KEY, keyLocation: `${SITE.url}/indexnow-key.txt`, urlList: urls }),
  });
  console.log(`[indexnow] ${res.status} for ${urls.length} URLs`);
  if (res.status < 200 || res.status >= 300) return;
  const byUrl = new Map(all.map((p) => [p.url, p.is]));
  for (const u of urls) sent[u] = byUrl.get(u) ?? null;
  mkdirSync("data/state", { recursive: true });
  writeFileSync(FILE, JSON.stringify({ sent, words, at: new Date().toISOString() } satisfies IndexNowState) + "\n");
}
if (process.argv[1]?.endsWith("indexnow-submit.ts")) main().catch((e) => console.error("[indexnow] skipped:", e));
