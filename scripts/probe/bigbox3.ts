import { politeGet } from "../polite-http";
async function get(u: string) { const r = await politeGet(u, 1500); return "refused" in r ? { s: r.refused, t: "" } : { s: String(r.status), t: r.text }; }
async function main() {
  const bb = await get("https://www.bestbuy.com/site/searchpage.jsp?st=lego&cp=2");
  const i = bb.t.indexOf('"skuId"');
  console.log("== bestbuy", bb.s, bb.t.length, "skuIds", (bb.t.match(/"skuId":"\d+"/g) ?? []).length, "names", (bb.t.match(/"short":"LEGO[^"]*"/g) ?? []).slice(0, 30).join(" | "));
  console.log("  states", [...new Set(bb.t.match(/"(buttonState|availability|fulfillmentState|purchasable|soldOut|isSoldOut|addToCart)[A-Za-z]*":"?[A-Za-z_]+/g) ?? [])].slice(0, 30).join(" "));
  const j = bb.t.indexOf('"short":"LEGO');
  console.log("  around name:", bb.t.slice(Math.max(0, j - 2500), j + 2500).replace(/\s+/g, " "));
  console.log("  pager:", (bb.t.match(/"totalCount":\d+|"totalPages":\d+|"pageSize":\d+/g) ?? []).slice(0, 5).join(" "));
  // GameStop toys LEGO urls
  const idx = await get("https://www.gamestop.com/sitemap_index.xml");
  const sms = [...idx.t.matchAll(/<loc>([^<]+product[^<]*)<\/loc>/g)].map((m) => m[1]);
  let gs: string[] = [];
  for (const s of sms.slice(0, 40)) { const r = await get(s); gs.push(...[...r.t.matchAll(/<loc>([^<]*lego[^<]*)<\/loc>/gi)].map((m) => m[1]).filter((u) => !/video-games|ps-vita|nintendo|xbox|playstation|switch|---/i.test(u))); }
  console.log("== gamestop product sitemaps", sms.length, "lego toys", gs.length, gs.slice(0, 8).join(" "));
  if (gs[0]) { const p = await get(gs[0]); const k = p.t.indexOf('"offers"'); console.log("  pdp", p.s, p.t.slice(Math.max(0, k - 600), k + 700).replace(/\s+/g, " ")); }
  const bidx = await get("https://www.boscovs.com/sitemap-index.xml");
  const bs = [...bidx.t.matchAll(/<loc>([^<]+product-sitemap[^<]*)<\/loc>/g)].map((m) => m[1]);
  let bl: string[] = [];
  for (const s of bs) { const r = await get(s); bl.push(...[...r.t.matchAll(/<loc>([^<]*\/product\/lego-[^<]*)<\/loc>/gi)].map((m) => m[1])); }
  console.log("== boscovs product sitemaps", bs.length, "lego", bl.length);
  const fao = await get("https://faoschwarz.com/collections.json?limit=250");
  console.log("== fao collections", (fao.t.match(/"handle":"[^"]*lego[^"]*"/gi) ?? []).join(" "));
  const fp = await get("https://faoschwarz.com/products.json?limit=250");
  console.log("  fao products lego vendor:", (fp.t.match(/"vendor":"LEGO[^"]*"/g) ?? []).length);
}
main();
