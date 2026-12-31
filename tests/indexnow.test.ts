// The Bing ping (scripts/indexnow-submit.ts, scripts/wait-release.sh; DECISIONS.md, 2026-12-22): every page once, again when it says
// something new, and never before the release is live.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { changed, MAX_URLS, pages, pick, setWords, stillKnown } from "../scripts/indexnow-submit";
import { allPages } from "../src/lib/all-pages";
import { deals, inBand, BANDS, pricedSets } from "../src/lib/data";
import { listAnswer } from "../src/lib/list-answer";
import { SITE } from "../src/site.config";

test("a page is news when it was never sent, moved 5% or more, or says something else", () => {
  assert.equal(changed(undefined, null), true, "never sent");
  assert.equal(changed(1000, 1049), false, "4.9%");
  assert.equal(changed(1000, 1050), true, "5%");
  assert.equal(changed(1000, 950), true, "5% down");
  assert.equal(changed(1000, null), false, "sold out: sent again when a new price comes");
  assert.equal(changed(null, 1000), true, "its first price");
  assert.equal(changed("a1", "a1"), false, "the same words");
  assert.equal(changed("a1", "b2"), true, "other words");
  assert.equal(changed(null, null), false, "nothing to compare: once");
});

test("a run is capped: lists and guides first, then sets, dearest first", () => {
  const sets = Array.from({ length: MAX_URLS + 50 }, (_, i) => ({ url: `u/${i}`, is: i + 1 }));
  const got = pick([...sets, { url: "u/theme", is: "a1" }, { url: "u/about", is: null }], {});
  assert.equal(got.length, MAX_URLS);
  assert.deepEqual(got.slice(0, 2), ["u/theme", `u/${MAX_URLS + 49}`]);
  assert.equal(pick([{ url: "u/a", is: 1000 }], { "u/a": 1000 }).length, 0);
});

test("the list is the sitemap, each page once: lists and guides by their words, sets by their price", () => {
  const all = pages();
  const is = new Map(all.map((p) => [p.url.slice(SITE.url.length) || "/", p.is]));
  assert.equal(is.size, all.length, "no address twice");
  assert.deepEqual(all.map((p) => p.url), [...new Set(allPages().map((e) => e.url))]);
  for (const [p, v] of is) {
    if (p.includes("/set/")) assert.equal(typeof v, "number", `${p} is compared by its price`);
    else if (!/^\/(about|contact|methodology|list-your-store)$/.test(p)) assert.equal(typeof v, "string", `${p} is compared by its words`);
  }
  assert.deepEqual(pages(), all, "the same data says the same thing: nothing is sent twice for it");
});

test("a line that only grew a day older is the same line", () => {
  const list = inBand("US", BANDS[0]);
  const dated = listAnswer("US", list)!;
  const bare = listAnswer("US", list, { dated: false })!;
  assert.match(dated, / on [A-Z][a-z]+ \d{1,2}, \d{4}:/);
  assert.equal(bare, dated.replace(/ on [A-Z][a-z]+ \d{1,2}, \d{4}:/, ":"));
});

test("a list opens with its biggest discount, else its cheapest set in stock, else nothing", () => {
  const top = deals("US")[0];
  assert.ok(listAnswer("US", pricedSets("US"))!.startsWith("Biggest discount in the US") && listAnswer("US", pricedSets("US"))!.includes(`${top.set.n} ${top.set.name}`));
  const plain = pricedSets("US").filter((v) => v.best && !(v.vsRrp != null && v.vsRrp >= 5));
  const low = Math.min(...plain.map((v) => v.best!));
  assert.ok(listAnswer("US", plain)!.startsWith("Cheapest in stock in the US") && listAnswer("US", plain)!.includes(`US$${(low / 100).toFixed(2)}`));
  assert.equal(listAnswer("US", []), null);
});

test("new words on set pages send every set again; the first record, all of it sent before Bing knew the site, starts over", () => {
  const sent = { [`${SITE.url}/set/1-a`]: 999, [`${SITE.url}/au/set/1-a`]: 999, [`${SITE.url}/themes/city`]: "a1" };
  assert.match(setWords(), /^[0-9a-f]{8}$/);
  assert.deepEqual(stillKnown({ sent, words: "same" }, "same"), sent);
  assert.deepEqual(stillKnown({ sent, words: "old" }, "new"), { [`${SITE.url}/themes/city`]: "a1" });
  assert.deepEqual(stillKnown({ sent: { [`${SITE.url}/about`]: "2026-11-28" } }, "new"), {});
});

test("the ping waits for the release, and keeps its record", () => {
  const wf = readFileSync(".github/workflows/refresh-prices.yml", "utf8");
  const at = ["statuses: read", "name: Commit\n", "run: bash scripts/wait-release.sh", "if: steps.live.outcome == 'success'", "run: npx tsx scripts/indexnow-submit.ts", "name: Commit IndexNow record"].map((x) => wf.indexOf(x));
  assert.ok(at.every((x) => x > 0) && at.every((x, i) => !i || x > at[i - 1]), "commit, wait, ping only when live, keep the record");
  assert.doesNotMatch(wf.slice(wf.indexOf("name: Commit IndexNow record")), /\[deploy\]/, "the record never releases the site");
});
