import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "fs";
import { estimateBelowLowest } from "../src/lib/estimate";

const row = (price: number, inStock = true) => ({ price, inStock }) as never;

test("the estimate is 2.5% under the cheapest in-stock store price, rounded down to the cent", () => {
  assert.deepEqual(estimateBelowLowest({ rows: [row(4999), row(5249), row(9999, false), row(5999)] }), { cents: 4874, n: 3 });
  assert.deepEqual(estimateBelowLowest({ rows: [row(10000), row(13000)] }), { cents: 9750, n: 2 });
});

test("with no in-stock store there is no estimate (never invented, never above the lowest)", () => {
  assert.equal(estimateBelowLowest({ rows: [row(4000, false)] }), null);
  assert.equal(estimateBelowLowest({ rows: [] }), null);
  assert.equal(estimateBelowLowest({ rows: [row(1)] }), null);
});

test("the estimate never sits on the Amazon row and is always labelled", () => {
  const src = readFileSync("src/components/PriceTable.tsx", "utf8");
  const amazonRow = src.slice(src.indexOf('paid-amazon'), src.indexOf("v.rows.map"));
  assert.ok(!/est\b|Estimate/.test(amazonRow), "Amazon row must not show our estimate (Associates Program Policies 2(b))");
  const ebayRow = src.slice(src.indexOf("paid-ebay"), src.indexOf("paid-amazon"));
  assert.ok(ebayRow.includes("Estimate") && ebayRow.includes("≈"));
  // the Cheapest badge stays on the real cheapest store row only
  assert.ok(!ebayRow.includes("Cheapest"));
});

test("the estimate is always under the cheapest real store", () => {
  for (const p of [5049, 401, 402, 99999]) {
    const e = estimateBelowLowest({ rows: [row(p), row(p + 100)] });
    assert.ok(e && e.cents < p && e.cents > 0, `${p} -> ${e?.cents}`);
  }
});
