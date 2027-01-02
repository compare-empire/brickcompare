import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buyButtonClass, checkButtonLabel, DEAL_LABEL } from "../src/lib/buy-button";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

// Owner, 2 January 2027: "ALL OTHER VIEW DEALS SHOULD BE GREY - BUT THE EBAY AND TCG PLAYER AND AMAZON ONES ARE GREEN ... EVEN IF THERE ISNT A PRICE
// - THE TOP THREE ROWS SHOULD BE 1. TCGPLAYER, 2. EBAY, 3. AMAZON - AND IF THERE IS NO PRICE JUST MAKE THE BUTTON SAY "CHECK ON XXX"".
// This site has no TCGplayer, so eBay and then Amazon open the rows.
test("two green buttons, every other store grey, and the no-price words", () => {
  for (const s of ["ebay", "amazon"]) assert.equal(buyButtonClass(s), "pbtn deal");
  assert.equal(buyButtonClass("some-store"), "pbtn store");
  assert.equal(DEAL_LABEL, "View deal");
  assert.deepEqual(["ebay", "amazon"].map(checkButtonLabel), ["Check on eBay", "Check on Amazon"]);
  const css = read("src/app/globals.css");
  assert.match(css, /\.pbtn\.deal[^{]*\{[^}]*#15803d/);
  assert.match(css, /\.pbtn\.store[^{]*\{/);
});

test("the quick view's rows open with eBay, then Amazon, then the stores", () => {
  const s = read("src/components/QuickView.tsx");
  const rows = s.slice(s.indexOf('<ul className="qv-rows">'));
  const at = ["{d.ebay ?", "{d.amazon ?", "{d.rows.map("].map((x) => rows.indexOf(x));
  assert.ok(at.every((n, i) => n > 0 && (i === 0 || n > at[i - 1])), at.join());
  assert.doesNotMatch(s, /Search eBay|Check eBay|>\s*link\s*</);
});
