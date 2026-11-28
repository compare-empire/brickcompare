// Finds each US set's ASIN on Amazon.com with the Creators API's searchItems ("LEGO <set number>"), in refresh-prices.yml after
// the import. A result counts ONLY when its title is LEGO's and names this set number and no other (lib/import/lego-title.ts),
// and is not an accessory (light kits, display cases, "compatible with"). A wrong match is worse than none. ASINs and misses go in
// data/amazon/asins-us.json (ASINs may be stored; prices never are); a miss is retried after 30 days. Without credentials it does
// nothing; a refused account (401/403/429) ends the run quietly. data/amazon/status-us.json says what the last run did.
//   npx tsx scripts/amazon-asins.ts     AMAZON_SEARCH_BUDGET (default 100 a run: the network's Amazon allowance is shared)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { AmazonRefused, credentialsFor, creatorsClient } from "../src/lib/amazon-creators";
import type { AsinFile } from "../src/lib/amazon-live";
import { legoSetOf, refuseListing } from "../src/lib/import/lego-title";
import { REGION } from "../src/lib/regions";
import { amazonCandidates } from "./amazon-shared";

const DIR = "data/amazon";
const RECHECK_MISS_DAYS = 30;
const NOT_A_SET = /\b(compatible|light(ing)? kit|led kit|display (case|box|stand)|acrylic|dust ?proof|for lego|lights? for|stickers?|replacement|bulk bricks?|minifigures? only)\b/i;

/** Whether an Amazon title is LEGO set `n` itself. */
export function amazonTitleIs(n: string, title: string): boolean {
  if (!/\bLEGO\b/i.test(title) || NOT_A_SET.test(title)) return false;
  return legoSetOf({ title, vendor: "LEGO", variants: [{ sku: null }] }) === n && !refuseListing(n, title, "");
}

async function main() {
  const r = "US" as const;
  const tag = REGION[r].amazon?.tag;
  mkdirSync(DIR, { recursive: true });
  const status = (o: object) => writeFileSync(`${DIR}/status-us.json`, JSON.stringify({ at: new Date().toISOString(), ...o }) + "\n");
  const creds = credentialsFor(r);
  if (!creds || !tag) {
    status({ state: "off" });
    return console.log("Amazon ASINs US: no AMAZON_CREATORS_* credentials yet, skipped.");
  }
  const FILE = `${DIR}/asins-us.json`;
  const known: AsinFile = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {};
  const today = new Date().toISOString().slice(0, 10);
  const cands = amazonCandidates(r);
  const todo = cands.filter(({ n }) => {
    const k = known[n];
    return !k || (!k.asin && (Date.parse(today) - Date.parse(k.checked)) / 864e5 >= RECHECK_MISS_DAYS);
  });
  const budget = Math.max(0, Math.min(200, Number(process.env.AMAZON_SEARCH_BUDGET || 100)));
  const api = await creatorsClient(r, tag, creds).catch((e) => {
    status({ state: "refused", note: (e as Error).message.slice(0, 120) });
    console.log(`Amazon ASINs US: ${(e as Error).message}, skipped.`);
    return null;
  });
  if (!api) return;
  let searched = 0, found = 0, refused = "";
  for (const { n } of todo.slice(0, budget)) {
    try {
      const items = await api.call("searchItems", { keywords: `LEGO ${n}`, resources: ["itemInfo.title"], itemCount: 10 });
      searched++;
      const hits = items.filter((it) => amazonTitleIs(n, it.itemInfo?.title?.displayValue ?? ""));
      // Two different ASINs that both read as the set (a reissue, a bundle) are no match: we cannot tell which is the box.
      const asins = [...new Set(hits.map((h) => h.asin))];
      known[n] = { asin: asins.length === 1 ? asins[0] : null, checked: today };
      if (asins.length === 1) found++;
    } catch (e) {
      console.log(`Amazon ASINs US: stopped at ${n}: ${(e as Error).message}`);
      if (e instanceof AmazonRefused) {
        refused = (e as Error).message.slice(0, 120);
        break;
      }
    }
  }
  const out = Object.fromEntries(Object.entries(known).sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true })));
  writeFileSync(FILE, JSON.stringify(out).replace(/},"/g, '},\n"') + "\n");
  const asins = Object.values(out).filter((e) => e.asin).length;
  status({ state: refused && !searched ? "refused" : "ok", searched, found, known: asins, waiting: Math.max(0, todo.length - searched), ...(refused ? { note: refused } : {}) });
  console.log(`Amazon ASINs US: ${searched} searched, ${found} found, ${asins} known, ${Math.max(0, todo.length - searched)} waiting.`);
}

if (process.argv[1] && /amazon-asins\.ts$/.test(process.argv[1])) main().catch((e) => console.log(`Amazon ASINs skipped: ${(e as Error).message}`));
