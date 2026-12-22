// The first line under a heading, and country links that never lead to a dead page (DECISIONS.md, 2026-12-22).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { homeSetLine, priceLabel, readDay, retiringLine, topSetLine } from "../src/lib/answer-lines";
import { homeAnswer } from "../src/lib/list-answer";
import { pathInMarket, PREFIXED, REGION, REGIONS } from "../src/lib/regions";
import { deals, mostStocked, prices, themes, themeStats } from "../src/lib/data";

const at = "2026-12-22T01:41:18.755Z";

test("the day is the market's own, in its own wording", () => {
  assert.equal(readDay(at, "AU"), "22 December 2026");
  assert.equal(readDay(at, "US"), "December 21, 2026", "still the 21st in New York");
  assert.equal(readDay(at, "EU"), "22 December 2026");
  assert.equal(readDay(null, "US"), "");
  assert.equal(readDay("soon", "US"), "");
});

test("the line over a set's price says the market, the day, our name and the stores", () => {
  assert.equal(priceLabel({ region: "AU", seen: at, stores: 7, inStock: true }), "Lowest price in Australia on 22 December 2026 · BrickCompare checked 7 stores");
  assert.equal(priceLabel({ region: "US", seen: undefined, stores: 1, inStock: true }), "Lowest price in the US · BrickCompare checked 1 store");
  assert.equal(priceLabel({ region: "UK", seen: at, stores: 3, inStock: false }), "BrickCompare checked 3 stores in the UK on 22 December 2026", "nothing in stock: no lowest price is claimed");
});

test("a list opens with its best discount against RRP, or its cheapest set", () => {
  const s = { n: "76444", name: "Diagon Alley Wizarding Shops", price: "A$224.00", store: "Hobby Warehouse", off: 25, seen: at };
  assert.equal(topSetLine("discount", "AU", s), "Biggest discount in Australia on 22 December 2026: 76444 Diagon Alley Wizarding Shops, A$224.00 at Hobby Warehouse, 25% under RRP.");
  assert.equal(topSetLine("cheapest", "AU", { ...s, off: null }), "Cheapest in stock in Australia on 22 December 2026: 76444 Diagon Alley Wizarding Shops, A$224.00 at Hobby Warehouse.");
  // A shop whose own name ends in a full stop ends the sentence with it.
  assert.match(topSetLine("cheapest", "AU", { ...s, off: null, store: "Geek & Co." }), / at Geek & Co\.$/);
  assert.equal(retiringLine("UK", { seen: at, sets: 103, underRrp: 56 }), "LEGO.com marks 103 sets “Retiring soon” in the UK as of 22 December 2026; BrickCompare finds 56 of them in stock under RRP today.");
});

test("the home page opens with a set, its price, a store and a day, inside the first 200 characters", () => {
  const s = { n: "72151", name: "Eevee", price: "US$47.99", store: "Best Buy", off: 20, seen: at };
  assert.equal(homeSetLine("US", s), "Cheapest LEGO Eevee (72151) in the US on December 21, 2026: US$47.99 at Best Buy, 20% under RRP.");
  assert.equal(homeSetLine("SG", { ...s, price: "S$47.99", store: "Geek & Co.", off: null }), "Cheapest LEGO Eevee (72151) in Singapore on 22 December 2026: S$47.99 at Geek & Co.");
  for (const r of REGIONS) {
    const line = homeAnswer(r);
    assert.ok(line, `${r} has a set in stock`);
    assert.match(line.slice(0, 200), /^Cheapest LEGO .+ in .+ on .*20\d\d: .*\d\.\d\d at \S/, r);
    const v = mostStocked(r).find((x) => line.includes(`(${x.set.n})`))!;
    assert.ok(v.bestRow!.inStock && v.bestRow!.price === v.best && line.includes(v.bestRow!.store.name), `${r}: ${line}`);
    // On sale when any widely stocked set is; a set at or over RRP never claims a discount.
    assert.ok((v.vsRrp ?? 0) >= 5 || !mostStocked(r).some((x) => (x.vsRrp ?? 0) >= 5), `${r}: ${line}`);
  }
});

test("the store named in the line has that set in stock at that price", () => {
  for (const r of REGIONS)
    for (const t of [undefined, ...themes(r).map((x) => x.theme)]) {
      const v = deals(r, t)[0] ?? (t ? themeStats(r).find((x) => x.theme === t)?.cheapest : null);
      if (!v) continue;
      assert.ok(v.bestRow?.inStock && v.bestRow.price === v.best, `${r} ${t ?? "deals"}: ${v.set.n}`);
      assert.ok(prices(r).stores[v.bestRow.store.id], `${v.bestRow.store.name} is one of the ${r} stores we count`);
    }
});

test("choosing a country goes to the same page there, or to that country's home when the page exists once", () => {
  assert.equal(pathInMarket("/set/75192-millennium-falcon", "UK"), "/uk/set/75192-millennium-falcon");
  assert.equal(pathInMarket("/au/themes/star-wars", "US"), "/themes/star-wars");
  assert.equal(pathInMarket("/au/themes/star-wars", "CA"), "/ca/themes/star-wars");
  assert.equal(pathInMarket("/", "EU"), "/eu");
  assert.equal(pathInMarket("/sg", "US"), "/");
  for (const p of ["/guides", "/guides/best-lego-sets", "/shortlist", "/our-sites", "/contact", "/list-your-store", "/collection", "/watches", "/about", "/settings"])
    for (const r of PREFIXED) assert.equal(pathInMarket(p, r), REGION[r].prefix, `${p} has no ${r} copy`);
});

test("the pages we call every market's own are the folders under src/app/[region]", () => {
  const dirs = readdirSync("src/app/[region]", { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  assert.ok(dirs.length >= 10);
  for (const d of dirs) assert.equal(pathInMarket(`/${d}/x`, "AU"), `/au/${d}/x`, d);
  const once = readdirSync("src/app", { withFileTypes: true }).filter((d) => d.isDirectory() && !dirs.includes(d.name) && d.name !== "[region]" && !/\.|^api$/.test(d.name)).map((d) => d.name);
  for (const d of once) assert.equal(pathInMarket(`/${d}`, "AU"), "/au", `${d} exists once`);
  // And each of those, asked for with a market in front, is sent to the one there is.
  const src = readFileSync("next.config.js", "utf8").match(/:page\(([^)]+)\)/)![1].split("|");
  assert.deepEqual([...src].sort(), [...once].sort());
});
