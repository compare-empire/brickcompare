// The set page in the quick view's order (owner, 2026-12-30: "I want that structure for our item pages as well. Right now we have
// the best price on the item page. I don't like that").
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const page = readFileSync("src/views/SetPage.tsx", "utf8");
const css = readFileSync("src/app/globals.css", "utf8");

test("left: the set, its facts and the alert; right: eBay, price history, then the price rows", () => {
  let at = page.indexOf("data-item-page");
  assert.ok(at > 0);
  for (const k of ["head", "facts", "alert", "ebay", "history", "rows"]) {
    const i = page.indexOf(`data-item="${k}"`, at);
    assert.ok(i > at, `${k} in its place`);
    at = i;
  }
  ["head", "ebay", "history", "alert", "rows", "facts"].forEach((k, i) => assert.match(css, new RegExp(`\\[data-item="${k}"\\] \\{ order: ${i + 1}; \\}`), `a phone reads ${k} as block ${i + 1}`));
});

test("no best-price box and no jump link; the price is one line under the name", () => {
  assert.doesNotMatch(page, /className="best"|jump-prices|CheckElsewhere/);
  assert.match(page, /<p className="set-line">/);
});

test("eBay is a labelled, tagged search with no price; a market without a programme shows nothing", () => {
  const block = page.slice(page.indexOf('data-item="ebay"'), page.indexOf('data-item="history"'));
  assert.match(block, /className="tag">Ad</);
  assert.match(block, /rel="sponsored nofollow noopener"/);
  assert.doesNotMatch(block, /money\(/);
  assert.match(page, /\{ebay \? \(\s*<section className="qv-ebay"/);
});

test("the phone buy bar still waits for the price table", () => {
  assert.match(page, /<h2 id="prices">[^\n]*\n\s*<RegionLine place="prices" \/>\n\s*<PriceTable v=\{v\} \/>/);
  assert.match(page, /anchor="#prices \+ \.table-wrap"/);
});
