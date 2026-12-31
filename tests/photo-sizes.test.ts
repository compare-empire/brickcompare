import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { linkPhoto, photoAt, PHOTO_RETRY } from "../src/lib/images";
import { parseListingPage } from "../src/lib/import/lego-com";
import { drawnPhotos, photoCheck } from "../src/lib/photo-check";

// Photos at the size they are drawn (DECISIONS.md, 2026-12-23). Every form below was asked of the live server that day.

const LEGO = "https://www.lego.com/cdn/cs/set/assets/blt0170a939282f26c5/blt3dfb4222a2ab70e8-80122_Prod_en-gb.png";
const SHOP = "https://cdn.shopify.com/s/files/1/0733/8953/9594/files/42102-1-large.jpg?v=1791197946";
const SET = "https://cdn.rebrickable.com/media/sets/10316-1/132394.jpg";
const FIG = "https://cdn.rebrickable.com/media/sets/fig-010997/139482.jpg";
const BOSCOVS = "https://img.boscovs.com/30471-51049/cms/51049/files/f706a9a3-5888-4c35-8e22-4973b2b11ace";

test("each photo server is asked for a copy of the size drawn", () => {
  assert.equal(photoAt(LEGO, "tile"), `${LEGO}?format=webply&quality=75&fit=bounds&width=500&height=500`);
  assert.equal(photoAt(SHOP, "tile"), `${SHOP}&width=500`);
  assert.equal(photoAt(SET, "tile"), "https://cdn.rebrickable.com/media/thumbs/sets/10316-1/132394.jpg/480x360p.jpg");
  assert.equal(photoAt(FIG, "tile"), "https://cdn.rebrickable.com/media/thumbs/sets/fig-010997/139482.jpg/500x500p.jpg");
  assert.equal(photoAt(BOSCOVS, "thumb"), `${BOSCOVS}?width=250`);
  assert.equal(photoAt(SHOP, "page"), `${SHOP}&width=1000`);
  // Beside two others on a guide's card the room is upright: a 4:3 cut there drew a tall photo at under half its size.
  assert.equal(photoAt(SET, "trio"), "https://cdn.rebrickable.com/media/thumbs/sets/10316-1/132394.jpg/240x360p.jpg");
  assert.equal(photoAt(SET, "trioLarge"), "https://cdn.rebrickable.com/media/thumbs/sets/10316-1/132394.jpg/480x720p.jpg");
});

test("a photo whose smaller copy fails comes from the file itself, asked for once", () => {
  let failed: (e: { target: unknown }) => void = () => {};
  new Function("document", PHOTO_RETRY)({ addEventListener: (type: string, fn: typeof failed, capture: boolean) => type === "error" && capture && (failed = fn) });
  const photo = (src: string) => ({ tagName: "IMG", src, dataset: {} as Record<string, string> });
  for (const url of [LEGO, SHOP, SHOP.split("?")[0], SET, FIG, BOSCOVS])
    for (const size of ["thumb", "tile", "page", "trio", "trioLarge"] as const) {
      const img = photo(photoAt(url, size));
      assert.notEqual(img.src, url);
      failed({ target: img });
      assert.equal(img.src, url);
      failed({ target: img });
      assert.equal(img.src, url);
    }
  const whole = photo("https://media.gamestop.com/i/gamestop/11155093?$pdp$");
  failed({ target: whole });
  assert.deepEqual([whole.src, whole.dataset], ["https://media.gamestop.com/i/gamestop/11155093?$pdp$", {}]);
  for (const target of [null, {}, { tagName: "SCRIPT", src: photoAt(SHOP, "tile"), dataset: {} }]) assert.doesNotThrow(() => failed({ target }));
  assert.match(readFileSync("src/app/layout.tsx", "utf8"), /<body>[^<]*<script dangerouslySetInnerHTML=\{\{ __html: PHOTO_RETRY \}\} \/>/);
});

test("a photo never sets the height of its box: names and prices line up along a row", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  for (const box of ["set-img", "theme-tile-img", "fig-tile-img", "qv-img"]) {
    assert.match(css, new RegExp(`\\.${box}[ ,][^{}]*\\{ position: relative; aspect-ratio: 1;`), box);
    assert.match(css, new RegExp(`\\.${box} img[ ,][^{}]*\\{ position: absolute; inset: 0; width: 100%; height: 100%;`), box);
  }
});

test("a link's photo is the whole photo, light enough for WhatsApp", () => {
  assert.equal(linkPhoto(SHOP), `${SHOP}&width=900&height=472&pad_color=ffffff`);
  assert.match(linkPhoto(LEGO), /\?format=jpg&quality=80&fit=bounds&width=1200&height=630&canvas=1200%2C630&bg-color=ffffff$/);
  assert.equal(linkPhoto(SET), "https://cdn.rebrickable.com/media/thumbs/sets/10316-1/132394.jpg/800x600p.jpg");
});

test("an address that no rule knows is left as it is", () => {
  for (const url of [
    "https://media.gamestop.com/i/gamestop/11155093?$pdp$",
    "https://www.toybricks.com.au/wp-content/uploads/2026/08/21582-b.png",
    "https://cdn.rebrickable.com/media/thumbs/sets/10316-1/132394.jpg/250x250p.jpg",
    "not an address",
  ]) {
    assert.equal(photoAt(url, "tile"), url);
    assert.equal(linkPhoto(url), url);
  }
});

test("no page draws a photo at the size it was uploaded", () => {
  const files = (dir: string): string[] => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? files(join(dir, name)) : [join(dir, name)]));
  let drawn = 0;
  for (const file of files("src").filter((f) => f.endsWith(".tsx"))) {
    // The takeover, the top shelf and "Suggested for you" are the same files on every site: their tiles come from /api/takeover, already cut.
    // The home page's scroll story is one too: home/HomeStory.tsx cuts its photos.
    // So are the plan page and the Premium tools: their photos come from public/gold, cut by lib/gold-source.ts.
    if (/(?:TakeoverKit|SuggestPanel|TopShelf|PriceStory)\.tsx$/.test(file) || file.includes("components/plans/")) continue;
    for (const [img] of readFileSync(file, "utf8").matchAll(/<img\b[^>]*>/g)) {
      assert.match(img, /\ssrc=\{photoAt\(/, `${file}: ${img}`);
      drawn++;
    }
  }
  assert.ok(drawn >= 12, `only ${drawn} photos found`);
  assert.match(readFileSync("src/app/api/takeover/[region]/route.ts", "utf8"), /image: photoAt\(v\.image, "tile"\)/);
  assert.match(readFileSync("src/components/home/HomeStory.tsx", "utf8"), /photoAt\(v\.image, "thumb"\)/);
  assert.match(readFileSync("src/lib/gold-source.ts", "utf8"), /photoAt\(v\.image, "thumb"\)/);
});

test("LEGO.com's photo address: none without its folder or its file, and a lost first letter put back", () => {
  const photo = (primaryImage: string) => {
    const apollo = {
      "SingleVariantProduct:75478": { productCode: "75478", name: "Rebel Y-Wing Starfighter", slug: "rebel-y-wing-starfighter-75478", primaryImage, variant: { __ref: "ProductVariant:1" } },
      "ProductVariant:1": { attributes: { availabilityStatus: "E_AVAILABLE" }, price: { centAmount: 6999 }, listPrice: { centAmount: 6999 } },
    };
    const html = `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify({ props: { pageProps: { __APOLLO_STATE__: apollo } } })}</script>`;
    return parseListingPage(html, "en-us")[0].img;
  };
  const folder = "https://www.lego.com/cdn/cs/set/assets/";
  assert.equal(photo(folder), undefined);
  assert.equal(photo(`${folder}bltf428a3fd30088124-71888_Prod_en-gb.png`), undefined);
  assert.equal(photo(`${folder}blt8f1bd63e9fbf53e1/lt8c0c79883d631ab6-75478_Prod_en-gb.png`), `${folder}blt8f1bd63e9fbf53e1/blt8c0c79883d631ab6-75478_Prod_en-gb.png`);
  assert.equal(photo(LEGO), LEGO);
});

test("the monitor sees a photo server that stopped cutting", () => {
  const html = `<img src="${SHOP.replace("&", "&amp;")}&amp;width=500" alt="" loading="lazy"/><img alt="" src="${LEGO}?width=500&amp;height=500"/><img src="/og.jpg" alt=""/>`;
  assert.deepEqual(drawnPhotos(html), [`${SHOP}&width=500`, `${LEGO}?width=500&height=500`]);
  const small = { url: photoAt(SHOP, "tile"), kb: 32 };
  assert.equal(photoCheck([small, small, small, small, { ...small, kb: 0 }])[0], true);
  assert.equal(photoCheck([small, small, { ...small, kb: 0 }])[0], false);
  assert.deepEqual(photoCheck([small, { url: LEGO, kb: 14000 }]), [false, "2 asked, 0 missing, 1 over 1 MB (www.lego.com)"]);
  assert.equal(photoCheck([])[0], false);
});
