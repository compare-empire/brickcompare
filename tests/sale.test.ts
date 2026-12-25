import { test } from "node:test";
import assert from "node:assert/strict";
import { SALE, salePhase, saleWords, hatOn } from "../src/lib/sale";

test("sale phases follow the weekend, then the calendar", () => {
  assert.equal(salePhase(Date.parse("2026-11-28T09:00:00Z")), "blackFriday");
  assert.equal(salePhase(Date.parse("2026-11-29T00:00:00Z")), "cyberWeekend");
  assert.equal(salePhase(Date.parse("2026-11-30T12:00:00Z")), "cyberMonday");
  assert.equal(salePhase(SALE.end), "christmas");
  assert.equal(salePhase(Date.parse("2026-12-20T12:00:00Z")), "lastOrders");
  assert.equal(salePhase(Date.parse("2026-12-28T12:00:00Z")), "afterChristmas");
  assert.equal(salePhase(Date.parse("2026-12-24T12:00:00Z")), "afterChristmas");
  assert.equal(salePhase(Date.parse("2026-12-23T12:00:00Z")), "lastOrders");
  assert.equal(salePhase(Date.parse("2027-01-03T12:00:00Z")), "newYear");
  assert.equal(salePhase(Date.parse("2027-03-03T12:00:00Z")), "everyday");
});

test("the bar never invents a discount or a deadline", () => {
  for (const p of ["blackFriday", "christmas", "lastOrders", "everyday"] as const) {
    const w = saleWords(p, 335, "Australia");
    assert.doesNotMatch(w, /\d+%|ends|hurry|code/i);
  }
  assert.equal(hatOn(Date.parse("2026-12-28T00:00:00Z")), false);
});
