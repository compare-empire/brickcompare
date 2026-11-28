import test from "node:test";
import assert from "node:assert/strict";
import { isLegoHandle, legoSetOf, setFromTitle } from "../src/lib/import/lego-title";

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
