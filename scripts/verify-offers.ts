// Accuracy check before a launch post (owner, 2026-11-28: "make sure … everything is accurate"): re-reads a sample of the
// store rows the site shows, on the store's own page, and says whether the price, the stock and the set still agree.
// Read-only: it writes only a report (data/cache/verify-report.json, git-ignored) and changes no price. Every request goes
// through polite-http (robots.txt, honest User-Agent, 1.5 s per host, a 401/403/429 stops that host).
//
//   VERIFY_SETS="21067,76354"  sets whose every in-stock row is checked (in VERIFY_REGION, default AU)
//   VERIFY_SAMPLE=50           random sets per region whose cheapest in-stock row is checked
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { politeGet } from "./polite-http";
import { parseBestBuy } from "./bigbox";

interface Row { s: string; p: number; st: boolean; u: string; t?: string }
interface PriceFile { stores: Record<string, { name: string; host: string }>; sets: Record<string, { o: Row[] }> }

const REGIONS = ["us", "au", "uk", "ca", "eu", "sg"];
const SAMPLE = Number(process.env.VERIFY_SAMPLE || 50);
const FOCUS = (process.env.VERIFY_SETS || "").split(/[\s,]+/).filter(Boolean);
const FOCUS_REGION = (process.env.VERIFY_REGION || "au").toLowerCase();

let seed = 20261128;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

type Verdict = "ok" | "price" | "stock" | "wrong-set" | "gone" | "unread";
interface Check { region: string; set: string; store: string; url: string; shown: number; inStock: boolean; seen?: string; live?: number; liveStock?: boolean; verdict: Verdict; note?: string }


// Shopify shows a visitor the price of the market their IP is in; the runner is in the US, so ask for the region's own market.
const MARKET: Record<string, string> = { us: "country=US&currency=USD", au: "country=AU&currency=AUD", uk: "country=GB&currency=GBP", ca: "country=CA&currency=CAD", eu: "country=DE&currency=EUR", sg: "country=SG&currency=SGD" };

async function readLive(url: string, set: string, region: string): Promise<Omit<Check, "region" | "set" | "store" | "url" | "shown" | "inStock" | "seen">> {
  const clean = url.split(/[?#]/)[0];
  if (/\/products\/[^/]+$/.test(clean)) {
    const r = await politeGet(`${clean}.js?${MARKET[region]}`);
    if ("refused" in r) return { verdict: "unread", note: r.refused };
    if (r.status === 404) return { verdict: "gone", note: "404" };
    if (r.status !== 200) return { verdict: "unread", note: `http ${r.status}` };
    try {
      const j = JSON.parse(r.text) as { title: string; price: number; available: boolean; variants: { price: number; available: boolean }[] };
      const other = [...j.title.matchAll(/(?<![\d.$])(\d{4,6})(?![\d.%])/g)].map((m) => m[1]).filter((x) => !/^(19|20)\d\d$/.test(x));
      if (other.length && !other.includes(set)) return { verdict: "wrong-set", live: j.price, liveStock: j.available, note: j.title.slice(0, 90) };
      const v = j.variants?.[0];
      return { verdict: "ok", live: v?.price ?? j.price, liveStock: v?.available ?? j.available };
    } catch {
      return { verdict: "unread", note: "not json" };
    }
  }
  // Best Buy: its own search page for the set number, the same customer price and add-to-cart state the import reads.
  const bb = /^https:\/\/www\.bestbuy\.com\/product\/.*\/sku\/(\d+)$/.exec(clean);
  if (bb) {
    const r = await politeGet(`https://www.bestbuy.com/site/searchpage.jsp?st=lego+${set}`);
    if ("refused" in r) return { verdict: "unread", note: r.refused };
    if (r.status !== 200) return { verdict: "unread", note: `http ${r.status}` };
    const hit = parseBestBuy(r.text).find((l) => l.u.endsWith(`/sku/${bb[1]}`));
    if (!hit) return { verdict: "unread", note: "not on the search page" };
    if (hit.n !== set) return { verdict: "wrong-set", live: hit.p, liveStock: hit.st, note: hit.n };
    return { verdict: "ok", live: hit.p, liveStock: hit.st };
  }
  const r = await politeGet(clean);
  if ("refused" in r) return { verdict: "unread", note: r.refused };
  if (r.status === 404 || r.status === 410) return { verdict: "gone", note: String(r.status) };
  if (r.status !== 200) return { verdict: "unread", note: `http ${r.status}` };
  const price = /"price"\s*:\s*"?([\d.]+)"?/.exec(r.text)?.[1];
  const avail = /"availability"\s*:\s*"(?:https?:\/\/schema\.org\/)?(\w+)"/i.exec(r.text)?.[1];
  if (!price) return { verdict: "unread", note: "no price on page" };
  return { verdict: "ok", live: Math.round(Number(price) * 100), liveStock: avail ? /InStock|LimitedAvailability|PreOrder/i.test(avail) : undefined };
}

async function main() {
  const jobs: Omit<Check, "verdict">[] = [];
  for (const region of REGIONS) {
    const f = `data/prices/${region}.json`;
    if (!existsSync(f)) continue;
    const d = JSON.parse(readFileSync(f, "utf8")) as PriceFile;
    const push = (set: string, o: Row) => jobs.push({ region, set, store: d.stores[o.s]?.name ?? o.s, url: o.u, shown: o.p, inStock: o.st, seen: o.t });
    if (region === FOCUS_REGION) for (const n of FOCUS) for (const o of d.sets[n]?.o ?? []) if (o.st) push(n, o);
    const pool = Object.entries(d.sets).filter(([n, s]) => !FOCUS.includes(n) && s.o.some((o) => o.st));
    for (let i = 0; i < SAMPLE && pool.length; i++) {
      const [n, s] = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
      push(n, s.o.filter((o) => o.st).sort((a, b) => a.p - b.p)[0]);
    }
  }
  // One worker per host keeps each host to one request at a time; hosts run side by side.
  const byHost = new Map<string, typeof jobs>();
  for (const j of jobs) {
    const h = new URL(j.url).host;
    byHost.set(h, [...(byHost.get(h) ?? []), j]);
  }
  const out: Check[] = [];
  await Promise.all(
    [...byHost.values()].map(async (list) => {
      for (const j of list) {
        const live = await readLive(j.url, j.set, j.region);
        let verdict = live.verdict;
        if (verdict === "ok" && live.liveStock === false && j.inStock) verdict = "stock";
        else if (verdict === "ok" && live.live != null && Math.abs(live.live - j.shown) > Math.max(1, j.shown * 0.005)) verdict = "price";
        out.push({ ...j, ...live, verdict });
      }
    }),
  );
  out.sort((a, b) => a.region.localeCompare(b.region) || a.verdict.localeCompare(b.verdict));
  const tally: Record<string, Record<string, number>> = {};
  for (const c of out) (tally[c.region] ??= {})[c.verdict] = (tally[c.region][c.verdict] ?? 0) + 1;
  mkdirSync("data/cache", { recursive: true });
  writeFileSync("data/cache/verify-report.json", JSON.stringify({ at: new Date().toISOString(), tally, checks: out }, null, 1));
  console.log("verdicts by region", JSON.stringify(tally));
  for (const c of out.filter((c) => c.verdict !== "ok"))
    console.log(`${c.region} ${c.set} ${c.store}: ${c.verdict} shown ${c.shown}${c.inStock ? "" : " (out)"} live ${c.live ?? "-"}${c.liveStock === false ? " (out)" : ""} ${c.note ?? ""} seen ${c.seen ?? "-"} ${c.url}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
