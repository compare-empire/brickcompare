// The quick view's order (owner, 2026-12-28: the listings "should be at the very, very top of the quick view").
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const qv = readFileSync("src/components/QuickView.tsx", "utf8");

test("the quick view: the set and its cheapest price, then eBay, the price history, the rows, then the shortlist", () => {
  const at = ['className="qv-top"', 'className="qv-ebay"', "<PriceChart", 'className="qv-rows"', "<ShortlistButton"].map((x) => qv.indexOf(x));
  assert.ok(at.every((n, i) => n > 0 && (i === 0 || n > at[i - 1])), at.join());
});

test("the eBay block is a tagged search labelled Ad and claims no price", () => {
  const b = qv.slice(qv.indexOf('className="qv-ebay"'), qv.indexOf("d.history &&"));
  assert.match(b, /className="tag">Ad</);
  assert.match(b, /rel="sponsored nofollow noopener"/);
  assert.doesNotMatch(b, /money\(/);
});
