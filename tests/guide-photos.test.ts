import "./helpers/no-css";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GUIDES, SET_PHOTOS } from "../src/views/Guides";

const sets = JSON.parse(readFileSync(new URL("../data/catalog/sets.json", import.meta.url), "utf8")) as { n: string; img: string | null }[];

test("guide index thumbnails use real set photos from the catalogue", () => {
  for (const g of GUIDES) {
    assert.ok(g.photoSets.length >= 1 && g.photoSets.length <= 3, g.slug);
    for (const n of g.photoSets) {
      assert.ok(SET_PHOTOS[n], `${g.slug}: ${n}`);
      // The catalogue swaps LEGO.com's photo for Rebrickable's once it has one; both are the set itself.
      if (SET_PHOTOS[n].includes("rebrickable")) assert.equal(SET_PHOTOS[n], sets.find((s) => s.n === n)?.img, `${g.slug}: ${n}`);
    }
  }
});

// Owner, 2026-12-18: every guide's picture is a real product photo, its link preview and header included.
test("guide link previews, JSON-LD and page headers are the set photos, never a drawn cover", () => {
  const src = readFileSync(new URL("../src/views/Guides.tsx", import.meta.url), "utf8");
  assert.match(src, /images: \[\{ url: linkPhoto\(SET_PHOTOS\[g\.photoSets\[0\]\]\)/);
  assert.match(src, /twitter: \{ card: "summary_large_image", images: \[linkPhoto\(SET_PHOTOS\[g\.photoSets\[0\]\]\)\] \}/);
  assert.match(src, /image: g\.photoSets\.map\(\(n\) => SET_PHOTOS\[n\]\)/);
  assert.doesNotMatch(src, /g\.cover/);
  for (const g of GUIDES) assert.match(SET_PHOTOS[g.photoSets[0]] ?? "", /^https:\/\/(cdn\.rebrickable\.com\/media\/sets|www\.lego\.com\/cdn\/cs\/set)\//, g.slug);
});

// Owner, 2026-12-20: guides are the biggest visitor lever; the home page shows them right after the first product row.
test("the home page shows the guides row right after the first product row", () => {
  const src = readFileSync(new URL("../src/views/Lists.tsx", import.meta.url), "utf8");
  const guides = src.indexOf("<GuidesRow");
  assert.ok(guides > src.indexOf('<Row id="r-retiring"'), "guides before the first product row");
  assert.ok(guides < src.indexOf('<Row id="r-deals"'), "guides after the deals row");
});
