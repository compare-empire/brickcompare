import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "fs";
import { typicalPrice } from "../src/lib/estimate";

const row = (price: number, inStock = true) => ({ price, inStock }) as never;

test("the estimate is the median of in-stock store prices, rounded to a whole unit", () => {
  assert.deepEqual(typicalPrice({ rows: [row(4999), row(5249), row(9999, false), row(5999)], rrp: 5999 }), { cents: 5200, basis: "stores", n: 3 });
  assert.deepEqual(typicalPrice({ rows: [row(4999), row(5999)], rrp: null }), { cents: 5500, basis: "stores", n: 2 });
});

test("with fewer than two in-stock stores it falls back to RRP, else nothing (never invented)", () => {
  assert.deepEqual(typicalPrice({ rows: [row(4000)], rrp: 4999 }), { cents: 4999, basis: "rrp", n: 0 });
  assert.equal(typicalPrice({ rows: [row(4000)], rrp: null }), null);
  assert.equal(typicalPrice({ rows: [], rrp: null }), null);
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

test("rounding never puts the estimate under the cheapest real store", () => {
  const e = typicalPrice({ rows: [row(5049), row(5049)], rrp: null });
  assert.equal(e?.cents, 5049);
  assert.equal(typicalPrice({ rows: [row(401), row(402)], rrp: null })?.cents, 401);
});
