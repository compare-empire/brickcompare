import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { amazonTitleIs } from "../scripts/amazon-asins";
import { isFreshAmazonPrice } from "../src/lib/amazon-live";

test("an Amazon title is a set only when it is that LEGO set and nothing else", () => {
  assert.equal(amazonTitleIs("75192", "LEGO Star Wars Millennium Falcon 75192 Building Set for Adults"), true);
  assert.equal(amazonTitleIs("75192", "LEGO Star Wars 75257 Millennium Falcon"), false, "another set");
  assert.equal(amazonTitleIs("75192", "Light Kit for LEGO 75192 Millennium Falcon"), false, "a light kit");
  assert.equal(amazonTitleIs("75192", "Acrylic Display Case for LEGO 75192"), false, "a display case");
  assert.equal(amazonTitleIs("75192", "Building Blocks Compatible with 75192 Falcon"), false, "not LEGO");
});

test("an Amazon price is shown for at most 24 hours", () => {
  const now = Date.parse("2026-11-29T12:00:00Z");
  assert.equal(isFreshAmazonPrice("2026-11-29T00:00:00Z", now), true);
  assert.equal(isFreshAmazonPrice("2026-11-28T11:59:00Z", now), false);
  assert.equal(isFreshAmazonPrice(undefined, now), false);
  assert.equal(isFreshAmazonPrice("garbage", now), false);
});

test("Amazon prices are never committed, and only the price table reads them", () => {
  assert.match(readFileSync(".gitignore", "utf8"), /^data\/amazon-live$/m);
  const users: string[] = [];
  const walk = (d: string) => {
    for (const f of readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) walk(p);
      else if (/\.tsx?$/.test(f.name) && /amazon-live/.test(readFileSync(p, "utf8"))) users.push(p);
    }
  };
  walk("src");
  assert.deepEqual(users.filter((u) => u !== "src/lib/amazon-live.ts").sort(), ["src/components/PriceTable.tsx"]);
  for (const f of ["src/app", "src/components", "src/views"]) {
    const hits: string[] = [];
    const w = (d: string) => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) w(p);
        else if (/amazon-creators/.test(readFileSync(p, "utf8"))) hits.push(p);
      }
    };
    w(f);
    assert.deepEqual(hits, [], "the Creators client is script-side only");
  }
});
