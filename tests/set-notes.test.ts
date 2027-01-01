import test from "node:test";
import assert from "node:assert/strict";
import { SET_NOTES, setNotes } from "@/content/set-notes";

test("a set's note shows only between its days, and only in the markets its source covers", () => {
  const texts = (region: "US" | "AU", day: string) => setNotes("11391", region, day).map((x) => x.text).join(" ");
  assert.match(texts("US", "2027-01-01"), /Insiders.*Ticket Booth/);
  assert.doesNotMatch(texts("AU", "2027-01-01"), /Insiders/);
  assert.doesNotMatch(texts("US", "2027-01-04"), /Insiders/);
  assert.equal(setNotes("11391", "US", "2027-01-15").length, 0);
  assert.equal(setNotes("75467", "US", "2027-01-01").length, 0);
});

test("every note names its source and ends within a month", () => {
  for (const x of Object.values(SET_NOTES).flat()) {
    assert.match(x.source.url, /^https:\/\//);
    assert.ok(x.from <= x.to && Date.parse(x.to) - Date.parse(x.from) <= 31 * 86400_000, x.text);
  }
});
