import test from "node:test";
import assert from "node:assert/strict";
import { isLegoHandle, legoSetOf, refuseListing, setFromTitle } from "../src/lib/import/lego-title";

const p = (title: string, vendor = "LEGO", sku = "", variants = 1) => ({ title, vendor, variants: Array.from({ length: variants }, () => ({ sku })) });

test("a listing is a set only by its one set number, made by LEGO", () => {
  assert.equal(legoSetOf(p("LEGO Star Wars 75192 Millennium Falcon")), "75192");
  assert.equal(legoSetOf(p("Millennium Falcon 75192", "LEGO")), "75192");
  assert.equal(legoSetOf(p("LEGO® Icons 10316 Rivendell™ (6,167 pieces) 18+")), "10316");
  assert.equal(legoSetOf(p("Millennium Falcon 75192", "Bricks Ltd")), undefined, "not LEGO-made");
  assert.equal(legoSetOf(p("LEGO 75192 and 75257 Falcon pair")), undefined, "two numbers");
  assert.equal(legoSetOf(p("LEGO 2024 Advent Calendar")), undefined, "a year is not a set number");
  assert.equal(legoSetOf(p("LEGO 75192 Millennium Falcon", "LEGO", "LEG-75257")), undefined, "SKU and title disagree");
  assert.equal(legoSetOf(p("LEGO 75192 Millennium Falcon", "LEGO", "", 2)), undefined, "a multi-variant product");
});

test("everything that is not a sealed set is refused", () => {
  for (const t of [
    "LEGO 75192 Millennium Falcon Light Kit",
    "LEGO 75192 Millennium Falcon (Pre-owned)",
    "LEGO 75192 Millennium Falcon - Damaged Box",
    "LEGO 75192 Display Case",
    "LEGO 42115 Lamborghini compatible LED kit",
    "LEGO 75192 Millennium Falcon Bundle",
    "LEGO Star Wars Minifigure sw1234 Luke",
    "LEGO 71045 Minifigures Series 25 Full Box",
    "LEGO 10497 Galaxy Explorer (no box)",
  ])
    assert.equal(legoSetOf(p(t)), undefined, t);
});

test("piece counts, ages and prices are not set numbers", () => {
  assert.equal(setFromTitle("LEGO Technic 42171 Mercedes-AMG F1 W14 1,642 pcs 18+"), "42171");
  assert.equal(setFromTitle("LEGO City 60337 Train $1599.99"), "60337");
});

test("only LEGO collections, never compatible or used stock", () => {
  assert.ok(isLegoHandle("lego"));
  assert.ok(isLegoHandle("lego-star-wars"));
  assert.ok(isLegoHandle("all-lego-sets", "All LEGO"));
  assert.ok(!isLegoHandle("lego-compatible-bricks"));
  assert.ok(!isLegoHandle("used-lego"));
  assert.ok(!isLegoHandle("lego-light-kits"));
  assert.ok(!isLegoHandle("legolas-figures"));
});

test("refuseListing: second-hand, part-only and reused pages are left out; real titles stay", () => {
  // Real store rows found in the 2026-11-28 accuracy pass.
  assert.equal(refuseListing("75403", "", "https://www.brickville.com.au/products/pre-loved-lego-star-wars-the-mandalorian-grogu-with-hover-pram-75403-no-box"), "not new");
  assert.equal(refuseListing("31011", "", "https://www.brickville.com.au/products/pre-loved-lego-creator-3-in-1-aviation-adventures-31011"), "not new");
  assert.equal(refuseListing("4993", "LEGO Creator Cool Convertible Set #4993 As Pictured", "https://www.brickresales.com.au/products/lego-creator-cool-convertible-set-4993-as-pictured"), "not new");
  assert.equal(refuseListing("10261", "LEGO Creator Instructions ONLY for #10261 Roller Coaster", "https://x.com/products/a"), "not new");
  assert.equal(refuseListing("42119", "LEGO Technic: Monster Jam Max-D (42119) - New Sealed", "https://x.co.uk/products/lego-technic-monster-jam-max-d-42119-complete-used-48-99"), "not new");
  assert.equal(refuseListing("8078", "", "https://x.de/products/lego®-sortiment-1x-minifigur-atlantis-portal-kaiser-8078"), "not new");
  assert.equal(refuseListing("75416", "LEGO Star Wars - Chopper (C1-10P) Astromech Droid (75416)", "https://www.toottoottoys.com.au/products/star-wars-star-wars-jango-fett-helmet-75408"), "other set number");
  assert.equal(refuseListing("21044", "LEGO Architecture Paris 21044", "https://x.com.au/products/lego-architecture-paris-21045"), "other set number");
  // A duplicated Shopify page keeps its old handle: the title decides.
  assert.equal(refuseListing("10327", "LEGO 10327 DUNE ATREIDES ROYAL ORNITHOPTER", "https://x.com/products/copy-of-10331-kingfisher-bird"), "other set number");
  assert.equal(refuseListing("40809", "LEGO #40809 Festive Gingerbread House", "https://x.co.uk/products/lego®-star-wars™-40806-gingerbread-at-at™-walker-copy"), null);
  assert.equal(refuseListing("4712", "LEGO Harry Potter Troll on the Loose 4712", "https://x.co.uk/products/lego®-harry-potter-troll-on-the-loose-4712"), null);
  assert.equal(refuseListing("30012", "", "https://x.de/products/lego-city-microlight-mini-flugzeug-minifigur-polybag-30012"), null);
  assert.equal(refuseListing("21067", "LEGO Architecture Tower Bridge 21067 (4,617 pieces) 18+", "https://x.com.au/products/lego-21067-tower-bridge"), null);
  assert.equal(refuseListing("77077", "LEGO Fortnite Klombo Set #77077 Brand New in Box", "https://www.brickresales.com.au/products/lego-fortnite-klombo-set-77077-brand-new-in-box"), null);
});
