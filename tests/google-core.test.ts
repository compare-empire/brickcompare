import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { allPages } from "../src/lib/all-pages";
import { NOT_FOR_GOOGLE, googleRobots, listInGoogleCore, setInGoogleCore } from "../src/lib/google-core";
import { regionAlternates } from "../src/lib/seo";
import sitemap from "../src/app/sitemap";

// The owner, 31 December 2026: "lets cut down on stuff to make our SEO better - less is more".

test("Google's list is short and part of the full list, which IndexNow keeps", () => {
  const full = new Set(allPages().map((e) => e.url));
  const google = sitemap().map((e) => e.url);
  assert.ok(google.length > 50 && google.length < 1000, `${google.length} addresses for Google`);
  assert.ok(google.length < full.size);
  for (const u of google) assert.ok(full.has(u), u);
  assert.match(readFileSync("scripts/indexnow-submit.ts", "utf8"), /allPages\(\)/);
});

test("a set is in by its pieces and year in the US and UK, or because somebody reached it from Google", () => {
  const set = (n: string, pieces: number, year: number) => ({ n, pieces, year });
  assert.equal(setInGoogleCore("US", set("1", 500, 2024)), true);
  assert.equal(setInGoogleCore("UK", set("1", 499, 2026)), false);
  assert.equal(setInGoogleCore("UK", set("1", 900, 2023)), false);
  assert.equal(setInGoogleCore("AU", set("1", 900, 2026)), false);
  assert.equal(setInGoogleCore("AU", set("72039", 10, 2020)), true);
});

test("every market keeps its home page; the other lists are the US's and the UK's", () => {
  assert.equal(listInGoogleCore("SG", "/"), true);
  assert.equal(listInGoogleCore("UK", "/themes/star-wars"), true);
  assert.equal(listInGoogleCore("AU", "/deals"), false);
  for (const p of ["/years", "/years/2024", "/minifig/fig-1"]) assert.equal(listInGoogleCore("US", p), false, p);
});

test("a page kept from Google stays open to every other engine, and a kept page says nothing of its own", () => {
  assert.deepEqual(googleRobots(true), {});
  assert.deepEqual(googleRobots(false), { robots: NOT_FOR_GOOGLE });
  assert.deepEqual(NOT_FOR_GOOGLE, { index: true, follow: true, googleBot: "none" });
});

test("hreflang names only copies Google may read", () => {
  const langs = Object.keys(regionAlternates("/deals", "US")!.languages!);
  assert.deepEqual(langs.sort(), ["en-GB", "en-US", "x-default"]);
  for (const f of ["Lists", "More", "Minifigs", "SetPage"]) {
    const src = readFileSync(`src/views/${f}.tsx`, "utf8");
    assert.equal(src.split("alternates: regionAlternates(").length, src.split("googleRobots(").length, f);
  }
});

test("the Google-only tag never spells out noindex: Brave (Claude's search) drops a page whose <head> holds the word", () => {
  const files = ["src/lib/google-core.ts"];
  for (const f of files) {
    const code = readFileSync(f, "utf8").split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    assert.match(code, /googleBot: "none"/, f);
    assert.doesNotMatch(code, /googleBot: \{ index: false|name="googlebot" content="noindex/, f);
  }
});
