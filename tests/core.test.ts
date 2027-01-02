import "./helpers/no-css";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "fs";
import { join } from "path";
import { plausible, tooCheap } from "../src/lib/import/guards";
import { parseListingPage, legoInStock, looksBlocked } from "../src/lib/import/lego-com";
import { setNumberFromSlug, setSlug } from "../src/lib/themes";
import { ebaySearchUrl, amazonSearchUrl, subId } from "../src/lib/affiliate";
import { regionFromParam } from "../src/lib/regions";

const o = (p: number, s = "a") => ({ s, p, st: true, u: "https://x", t: "2026-11-28T00:00:00Z" });

test("prices far from RRP are refused, never kept", () => {
  assert.deepEqual(plausible([o(10000), o(3000), o(30000)], 10000).map((x) => x.p), [10000]);
  // no RRP: the median band applies only with 3+ stores
  assert.equal(plausible([o(10000), o(100)], null).length, 2);
  assert.deepEqual(plausible([o(10000), o(11000), o(100)], null).map((x) => x.p), [10000, 11000]);
});

test("a store whose shelf sits far under RRP is left out whole", () => {
  assert.deepEqual([...tooCheap(new Map([["cheap", [0.5, 0.5, 0.55, 0.4, 0.5]], ["ok", [0.9, 1, 0.8, 0.95, 1]], ["few", [0.3]]]))], ["cheap"]);
});

test("LEGO.com listings: set codes only, list price is the RRP", () => {
  const apollo = {
    "SingleVariantProduct:75192": { productCode: "75192", name: "Millennium Falcon™", brandCategory: { name: "Star Wars™" }, slug: "millennium-falcon-75192", pdpPath: "/en-us/product/millennium-falcon-75192", primaryImage: "https://www.lego.com/x.png", variant: { __ref: "ProductVariant:1" } },
    "ProductVariant:1": { attributes: { availabilityStatus: "E_AVAILABLE", pieceCount: 7541, featuredFlags: [{ key: "retiringSoon" }] }, price: { centAmount: 79999 }, listPrice: { centAmount: 84999 } },
    "SingleVariantProduct:gift": { productCode: "GIFTCARD", variant: { __ref: "ProductVariant:1" } },
  };
  const html = `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify({ props: { pageProps: { __APOLLO_STATE__: apollo } } })}</script>`;
  const r = parseListingPage(html, "en-us");
  assert.equal(r.length, 1);
  assert.equal(r[0].rrp, 84999);
  assert.equal(r[0].price, 79999);
  assert.equal(r[0].name, "Millennium Falcon");
  assert.equal(r[0].retiringSoon, true);
  assert.ok(legoInStock("E_AVAILABLE") && !legoInStock("K_SOLD_OUT"));
  assert.ok(looksBlocked(403, "") && looksBlocked(200, "<html>captcha</html>") && !looksBlocked(200, html));
});

test("set slugs lead with the number, so any slug for a number resolves", () => {
  assert.equal(setSlug("75192", "Millennium Falcon"), "75192-millennium-falcon");
  assert.equal(setNumberFromSlug("75192-millennium-falcon"), "75192");
  assert.equal(setNumberFromSlug("75192"), "75192");
  assert.equal(setNumberFromSlug("falcon"), null);
});

test("affiliate tags: one EPN campaign, brick-<market>-<placement>-<set>", () => {
  const e = new URL(ebaySearchUrl("AU", "75192", "Millennium Falcon", "row")!);
  assert.equal(e.hostname, "www.ebay.com.au");
  assert.equal(e.searchParams.get("campid"), "5339155912");
  assert.equal(e.searchParams.get("customid"), "brick-au-row-75192");
  assert.equal(ebaySearchUrl("SG", "75192", "x", "row"), null);
  assert.match(amazonSearchUrl("UK", "75192", "row")!, /tag=compareempi03-21/);
  assert.equal(amazonSearchUrl("SG", "75192", "row"), null);
  assert.equal(subId("US", "row", "10316"), "brick-us-row-10316");
});

test("only the five prefixed markets are region paths", () => {
  assert.equal(regionFromParam("au"), "AU");
  assert.equal(regionFromParam("us"), null);
  assert.equal(regionFromParam("set"), null);
});

function walk(d: string): string[] {
  return readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
}

test("cost rules: no ISR timer, no prerendering, no database, nothing reads the request", () => {
  for (const f of walk("src")) {
    if (!/\.tsx?$/.test(f)) continue;
    const s = readFileSync(f, "utf8");
    assert.doesNotMatch(s, /export const revalidate/, `${f}: no ISR timers`);
    assert.doesNotMatch(s, /generateStaticParams/, `${f}: no prerendering`);
    assert.doesNotMatch(s, /from ["'](next\/headers|@prisma\/client|pg|@neondatabase)/, `${f}: no request or database reads`);
    assert.doesNotMatch(s, /adsbygoogle|googlesyndication|mediavine/i, `${f}: no display ads`);
  }
});

test("every catalogue page has hreflang alternates", () => {
  for (const f of walk("src/app").filter((x) => x.endsWith("page.tsx"))) {
    const s = readFileSync(f, "utf8");
    const viaView = /Metadata\(/.test(s) && /from "@\/views\//.test(s);
    assert.ok(viaView || /Alternates\(/.test(s), `${f} sets alternates`);
  }
});

test("price tables: eBay and Amazon first, then the stores (labelled Ad) one button, green for those two (owner, 2027-01-02)", () => {
  const s = readFileSync("src/components/PriceTable.tsx", "utf8");
  const anchors = [...s.matchAll(/<a ([^>]*)>\s*(.+?)\s*<\/a>/g)].map((m) => ({ attrs: m[1], text: m[2] }));
  assert.deepEqual(
    anchors.map((a) => a.text),
    ['{checkButtonLabel("ebay")}', '{live?.cents && live.at ? DEAL_LABEL : checkButtonLabel("amazon")}', "{DEAL_LABEL}"],
  );
  assert.match(anchors[0].attrs, /buyButtonClass\("ebay"\)/);
  assert.match(anchors[1].attrs, /buyButtonClass\("amazon"\)/);
  assert.match(anchors[2].attrs, /buyButtonClass\(r\.store\.id\)/);
  for (const a of anchors.slice(0, 2)) assert.match(a.attrs, /rel="sponsored/);
  assert.ok(s.indexOf('data-buy="ebay"') < s.indexOf("v.rows.map"), "eBay and Amazon lead the table as rows (owner, 2026-12-02)");
});

test("promos: tagged, labelled Ad, sponsored, one pop-up a visit", () => {
  const s = readFileSync("src/components/Promos.tsx", "utf8");
  for (const m of s.matchAll(/<a [^>]*>/g)) assert.match(m[0], /rel="sponsored nofollow noopener"/);
  assert.match(s, /sessionStorage\.setItem\(PROMPTED/);
  assert.ok((s.match(/className="tag">Ad</g) ?? []).length >= 3);
  assert.doesNotMatch(s, />\s*Cheapest\s*</);
});

test("Amazon's Operating Agreement: Amazon only for one named set, in a quick view the visitor opened and never in a pop-up, not in Amazon's orange", () => {
  // Owner, 2027-01-02: Amazon is always the second price row, in the quick view too. It opens only on a visitor's click on that one set.
  for (const f of ["src/components/Search.tsx"]) assert.doesNotMatch(readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, ""), /amazon/i, f);
  const promos = readFileSync("src/components/Promos.tsx", "utf8");
  const pop = promos.slice(promos.indexOf("export function PromoPop"));
  assert.doesNotMatch(pop.replace(/\/\/.*$/gm, ""), /amazonSearchUrl/);
  const strip = promos.slice(promos.indexOf("export function DealStrip"), promos.indexOf("export function PromoCard"));
  assert.doesNotMatch(strip, /amazonSearchUrl/);
  assert.match(readFileSync("src/lib/affiliate.ts", "utf8"), /if \(!a \|\| !\/\^\\d\{3,7\}\$\/\.test\(n\)\) return null;/);
  assert.doesNotMatch(readFileSync("src/app/globals.css", "utf8"), /#ffa41c|#ff9900/i);
  assert.match(readFileSync("src/app/layout.tsx", "utf8"), /As an Amazon Associate we earn from qualifying purchases/);
});

test("phones see the eBay strip under the header, without scrolling (owner, 2026-12-10)", () => {
  const p = readFileSync("src/components/Promos.tsx", "utf8");
  assert.match(p, /export const DEAL_STRIP_PHONE_ON: boolean = false && ADS_ON;/, "the top banner ad is gone for good (owner, 2026-12-21)");
  assert.match(p, /<DealStripOn tag="phone-strip" className="deal-strip-phone" \/>/);
  const strip = p.slice(p.indexOf("function DealStripOn"), p.indexOf("export const PROMO_CARD_ON"));
  assert.doesNotMatch(strip.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, ""), /amazon|position:\s*fixed|sticky/i, "eBay only, never floating");
  assert.match(strip, /<span className="tag">Ad<\/span>/);
  assert.match(strip, /rel="sponsored nofollow noopener"/);
  assert.match(readFileSync("src/app/globals.css", "utf8"), /@media \(min-width: 768px\) \{ \.deal-strip-phone \{ display: none; \} \}/);
  assert.match(readFileSync("src/components/Header.tsx", "utf8"), /<DealStrip \/>/);
});

test("fonts are bundled and never swapped in after the text is drawn (layout shift, 2026-12-22)", () => {
  const layout = readFileSync("src/app/layout.tsx", "utf8");
  assert.ok(!/import ["']@fontsource/.test(layout), "@fontsource's CSS swaps the font in late and the hero jumps");
  const fonts = layout.match(/localFont\(\{[^}]*\}\)/g) ?? [];
  assert.equal(fonts.length, 2);
  for (const f of fonts) assert.ok(/display: "optional"/.test(f) && /adjustFontFallback: "Arial"/.test(f), f);
});

test("a price page's title and description print the currency as its heading does (2026-12-26: 'us$25')", async () => {
  const { bandMetadata } = await import("../src/views/More");
  const { bandLabel } = await import("../src/views/Lists");
  const { BANDS } = await import("../src/lib/data");
  for (const b of BANDS) for (const region of ["US", "AU", "UK"] as const) {
    const m = bandMetadata(b.slug, region);
    const label = bandLabel(b, region).replace(/^Under/, "under");
    const title = (m.title as { absolute: string }).absolute;
    assert.ok(title.startsWith(`LEGO sets ${label} in `), title);
    assert.ok(m.description!.includes(`for ${label} in `), m.description!);
  }
});
