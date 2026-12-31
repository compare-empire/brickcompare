import "./helpers/no-css";
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { allMinifigs, pricedSets } from "../src/lib/data";
import { linkPhoto } from "../src/lib/images";
import { SHARE_IMAGE } from "../src/lib/seo";
import { themeMetadata } from "../src/views/Lists";
import { minifigMetadata } from "../src/views/Minifigs";
import { setMetadata } from "../src/views/SetPage";

// What Reddit, Discord, X and WhatsApp show with a link to the home page, and with every page that has no picture of its own
// (DECISIONS.md, 2026-12-23).

/** Width and height from a JPEG's own frame header. */
function jpegSize(file: Buffer): [number, number] {
  for (let i = 2; i < file.length; i += 2 + file.readUInt16BE(i + 2)) {
    if (file[i + 1] >= 0xc0 && file[i + 1] <= 0xc2) return [file.readUInt16BE(i + 7), file.readUInt16BE(i + 5)];
  }
  throw new Error("this JPEG has no frame header");
}

test("the home page's link picture is one file that every app can show", () => {
  const file = fs.readFileSync(`public${SHARE_IMAGE.url}`);
  assert.deepEqual(jpegSize(file), [SHARE_IMAGE.width, SHARE_IMAGE.height], "the size the pages declare");
  assert.ok(file.length < 600 * 1024, "WhatsApp shows no picture over 600 KB");
});

test("the old picture's address goes to the new one", async () => {
  const config = createRequire(import.meta.url)("../next.config.js");
  const redirects: { source: string; destination: string }[] = await config.redirects();
  assert.equal(redirects.find((r) => r.source === "/og.png")?.destination, SHARE_IMAGE.url);
});

test("a link to a set, a minifigure or a theme shows a photo of it, on X too", () => {
  const picture = (m: { openGraph?: unknown }) => (m.openGraph as { images: { url: string }[] }).images[0].url;
  const set = pricedSets("US").find((v) => v.best && v.image && v.set.theme === "Star Wars")!;
  assert.equal(picture(setMetadata(set.slug, "US")), linkPhoto(set.image!));
  const fig = allMinifigs().find((f) => f.img && f.sets.includes(set.set.n)) ?? allMinifigs().find((f) => f.img)!;
  assert.equal(picture(minifigMetadata(fig.id, "US")), linkPhoto(fig.img!));
  assert.match(picture(themeMetadata("star-wars", "US")), /^https:/);
  // X takes a page's openGraph picture only while the layout names none of its own.
  assert.match(fs.readFileSync("src/app/layout.tsx", "utf8"), /twitter: \{ card: "summary_large_image" \}/);
});
