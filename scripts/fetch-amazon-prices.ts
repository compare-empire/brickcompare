// Runs first in every Vercel build (package.json "build"): Amazon.com's own price for the US sets whose ASIN
// scripts/amazon-asins.ts found, into data/amazon-live/us.json (git-ignored, never committed). Amazon's licence lets a price be
// kept 24 hours and shown with its time, so each build fetches its own and the page shows it only while under 24 hours old
// (lib/amazon-live.ts; the browser hides it after that). New, in stock, USD, the buy box first. A price under 60% or over 160%
// of the set's reference (LEGO's RRP, else the store median) is dropped. AMAZON_BUILD_CALLS getItems calls (ten ASINs each, one
// a second; 30 by default). Without credentials, or on any error, it writes nothing and never fails the build.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { AmazonRefused, credentialsFor, creatorsClient, MARKETS, pickListing, PRICE_RESOURCES } from "../src/lib/amazon-creators";
import type { AsinFile, LiveFile } from "../src/lib/amazon-live";
import { REGION } from "../src/lib/regions";
import { amazonCandidates } from "./amazon-shared";

async function main() {
  rmSync("data/amazon-live", { recursive: true, force: true });
  const r = "US" as const;
  const creds = credentialsFor(r);
  const tag = REGION[r].amazon?.tag;
  if (!creds || !tag || !existsSync("data/amazon/asins-us.json")) return console.log("Amazon prices US: no credentials or no ASINs yet, skipped.");
  const known = JSON.parse(readFileSync("data/amazon/asins-us.json", "utf8")) as AsinFile;
  const todo = amazonCandidates(r).filter((c) => known[c.n]?.asin).slice(0, Math.min(60, Number(process.env.AMAZON_BUILD_CALLS || 30)) * 10);
  if (!todo.length) return console.log("Amazon prices US: no ASINs yet.");
  const api = await creatorsClient(r, tag, creds);
  const fetchedAt = new Date().toISOString();
  const prices: LiveFile["prices"] = {};
  for (let i = 0; i < todo.length; i += 10) {
    const batch = todo.slice(i, i + 10);
    let items;
    try {
      items = await api.call("getItems", { itemIds: batch.map((c) => known[c.n].asin!), itemIdType: "ASIN", resources: PRICE_RESOURCES });
    } catch (e) {
      console.log(`Amazon prices US: ${(e as Error).message}`);
      if (e instanceof AmazonRefused) break;
      continue;
    }
    for (const c of batch) {
      const asin = known[c.n].asin!;
      const it = items.find((x) => x.asin === asin);
      const pick = it && pickListing(it, MARKETS[r]!.currency);
      if (!pick) continue;
      const cents = Math.round(pick.amount * 100);
      if (c.ref && (cents < c.ref * 0.6 || cents > c.ref * 1.6)) continue;
      prices[c.n] = { asin, cents };
    }
  }
  if (!Object.keys(prices).length) return console.log(`Amazon prices US: none (${api.calls()} calls).`);
  mkdirSync("data/amazon-live", { recursive: true });
  writeFileSync("data/amazon-live/us.json", JSON.stringify({ fetchedAt, prices } satisfies LiveFile) + "\n");
  console.log(`Amazon prices US: ${Object.keys(prices).length} of ${todo.length} priced in ${api.calls()} calls.`);
}

main().catch((e) => console.log(`Amazon prices skipped: ${(e as Error).message}`));
