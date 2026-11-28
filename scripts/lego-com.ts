// Read LEGO.com's own listings into data/lego/<region>.json (src/lib/import/lego-com.ts parses them).
//   tsx scripts/lego-com.ts quick   the "Retiring soon" and "New" pages of every market (twice a day)
//   tsx scripts/lego-com.ts full    those plus every theme page (once a day: LEGO's list price for every set on sale)
// A listing not seen again is kept 72 hours after its last read, then dropped (never shown older than that).
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "fs";
import { REGION, REGIONS, type Region } from "../src/lib/regions";
import { looksBlocked, parseListingPage, themeLinks } from "../src/lib/import/lego-com";
import type { LegoListing } from "../src/lib/types";
import { politeGet, stopHost } from "./polite-http";

const mode = process.argv[2] === "full" ? "full" : "quick";
const KEEP_MS = 72 * 3600 * 1000;
const MAX_PAGES = 25;
const BASE = "https://www.lego.com";

interface LegoFile {
  region: Region;
  updatedAt: string;
  run: { mode: string; pages: number; listings: number; stopped?: string; at: string };
  sets: Record<string, LegoListing>;
}

async function listing(path: string, locale: string, into: Map<string, LegoListing>, now: string, counter: { pages: number }): Promise<string | null> {
  const seen = new Set<string>();
  // LEGO.com's category pages take "?page=N&offset=0" (a bare "?page=N" can serve page 1 again, which ended the read after
  // one page: 20 "Retiring soon" sets a market where LEGO lists far more). The bare form is the fallback.
  let form = 0;
  for (let page = 1; page <= MAX_PAGES; page++) {
    const q = page === 1 ? "" : form === 0 ? `?page=${page}&offset=0` : `?page=${page}`;
    const r = await politeGet(`${BASE}${path}${q}`);
    if ("refused" in r) return r.refused;
    if (looksBlocked(r.status, r.text)) {
      stopHost("www.lego.com", "challenge page");
      return "challenge page";
    }
    if (r.status !== 200) return page === 1 ? `http ${r.status}` : null;
    counter.pages++;
    const items = parseListingPage(r.text, locale);
    let fresh = 0;
    for (const it of items) {
      if (seen.has(it.code)) continue;
      seen.add(it.code);
      fresh++;
      const { code, ...rest } = it;
      const prev = into.get(code);
      // A set on two pages keeps the flags from either ("Retiring soon" is only set on its own page).
      into.set(code, { ...rest, retiringSoon: rest.retiringSoon || (prev?.t === now && prev.retiringSoon) || false, isNew: rest.isNew || (prev?.t === now && prev.isNew) || false, t: now });
    }
    console.log(`  ${path} page ${page}${q ? ` (${q})` : ""}: ${items.length} items, ${fresh} new`);
    if (fresh === 0 && page === 2 && form === 0) {
      form = 1;
      page--;
      continue;
    }
    if (fresh === 0 || items.length < 12) break;
  }
  return null;
}

async function main() {
  mkdirSync("data/lego", { recursive: true });
  const now = new Date().toISOString();
  for (const region of REGIONS) {
    const locale = REGION[region].legoLocale;
    if (!locale) continue;
    const file = `data/lego/${region.toLowerCase()}.json`;
    const prev: LegoFile | null = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
    const into = new Map<string, LegoListing>();
    const counter = { pages: 0 };
    let stopped: string | null = null;
    const paths = [`/${locale}/categories/retiring-soon`, `/${locale}/categories/new-sets-and-products`];
    if (mode === "full") {
      const t = await politeGet(`${BASE}/${locale}/themes`);
      if (!("refused" in t) && t.status === 200) paths.push(...themeLinks(t.text, locale));
      else stopped = "refused" in t ? t.refused : `themes http ${t.status}`;
    }
    for (const p of paths) {
      if (stopped) break;
      stopped = await listing(p, locale, into, now, counter);
    }
    // Carry anything read in the last 72 hours that this run did not reach, flags and all. A "Retiring soon" flag is LEGO's own
    // (featuredFlags on the product) and is cleared only when the set is read again without it: the retiring-soon category
    // page can stop paging early (2026-11-28: a quick run read 20 of 320 AU flags and cleared the other 300).
    for (const [code, l] of Object.entries(prev?.sets ?? {})) {
      if (into.has(code)) continue;
      if (Date.now() - Date.parse(l.t) > KEEP_MS) continue;
      into.set(code, { ...l });
    }
    // When LEGO.com first flagged each set "Retiring soon" (kept across runs): the retiring-soon page ranks by it, oldest first.
    for (const [code, l] of into) {
      if (!l.retiringSoon) {
        delete l.rsSince;
        continue;
      }
      const was = prev?.sets?.[code];
      l.rsSince = was?.retiringSoon && was.rsSince ? was.rsSince : now.slice(0, 10);
    }
    const out: LegoFile = {
      region,
      updatedAt: counter.pages > 0 ? now : prev?.updatedAt ?? now,
      run: { mode, pages: counter.pages, listings: into.size, ...(stopped ? { stopped } : {}), at: now },
      sets: Object.fromEntries([...into.entries()].sort(([a], [b]) => a.localeCompare(b))),
    };
    writeFileSync(file, JSON.stringify(out, null, 0) + "\n");
    console.log(`${region}: ${counter.pages} pages, ${into.size} listings${stopped ? `, stopped: ${stopped}` : ""}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
