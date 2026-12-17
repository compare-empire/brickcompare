import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GUIDES, SET_PHOTOS } from "../src/views/Guides";

const sets = JSON.parse(readFileSync(new URL("../data/catalog/sets.json", import.meta.url), "utf8")) as { n: string; img: string | null }[];

test("guide index thumbnails use real set photos from the catalogue", () => {
  for (const g of GUIDES) {
    assert.ok(g.photoSets.length >= 1 && g.photoSets.length <= 3, g.slug);
    for (const n of g.photoSets) assert.equal(SET_PHOTOS[n], sets.find((s) => s.n === n)?.img, `${g.slug}: ${n}`);
  }
});
