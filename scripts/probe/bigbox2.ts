// Probe 2: how each readable big store lists LEGO and prices it (sitemaps, JSON-LD), through polite-http only.
import { politeGet } from "../polite-http";
const ex = (t: string, re: RegExp, n = 3, w = 300) => [...t.matchAll(re)].slice(0, n).map((m) => t.slice(Math.max(0, m.index! - 40), m.index! + w).replace(/\s+/g, " "));
async function get(u: string) { const r = await politeGet(u, 1500); return "refused" in r ? { s: r.refused, t: "" } : { s: String(r.status), t: r.text }; }
async function sitemapWalk(index: string, want: RegExp, max = 25): Promise<string[]> {
  const out: string[] = []; const q = [index]; let n = 0;
  while (q.length && n < max && out.length < 20) {
    const u = q.shift()!; n++;
    const r = await get(u); const locs = [...r.t.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
    console.log(`  sitemap ${u} ${r.s} locs=${locs.length}`);
    for (const l of locs) { if (/\.xml(\.gz)?$/.test(l)) { if (/product|pdp|item|p_/i.test(l) || q.length < 3) q.push(l); } else if (want.test(l)) out.push(l); }
  }
  return out;
}
async function product(u: string) {
  const r = await get(u);
  const ld = ex(r.t, /application\/ld\+json/g, 4, 900);
  console.log(`  product ${u} ${r.s} ${r.t.length}b\n    ${ld.join("\n    ")}`);
  if (!ld.length) console.log("    no ld; price bits:", ex(r.t, /"price"|itemprop="price"|data-price/g, 3, 200).join(" || "));
}
async function main() {
  const bb = await get("https://www.bestbuy.com/site/searchpage.jsp?st=lego+75192");
  console.log("== bestbuy search", bb.s, bb.t.length, "\n  ", ex(bb.t, /75192/g, 4, 400).join("\n   "), "\n  price:", ex(bb.t, /"price"/g, 3, 250).join(" || "));
  const sams = await get("https://www.samsclub.com/s/lego");
  console.log("== sams", sams.s, "\n  ", ex(sams.t, /"price"/g, 3, 300).join("\n   "), "\n  links:", [...new Set([...sams.t.matchAll(/\/ip\/[^"?]+/g)].map((m) => m[0]))].slice(0, 5).join(" "));
  for (const [name, idx, want] of [
    ["gamestop", "https://www.gamestop.com/sitemap_index.xml", /lego/i],
    ["barnesandnoble", "https://www.barnesandnoble.com/sitemap.xml", /lego/i],
    ["michaels", "https://www.michaels.com/sitemap_index.xml", /lego/i],
    ["academy", "https://www.academy.com/sitemap.xml", /lego/i],
    ["belk", "https://www.belk.com/sitemap_index.xml", /lego/i],
    ["boscovs", "https://www.boscovs.com/sitemap-index.xml", /lego/i],
    ["costco", "https://www.costco.com/sitemap_lw_index.xml", /lego/i],
  ] as [string, string, RegExp][]) {
    console.log("==", name);
    const urls = await sitemapWalk(idx, want);
    console.log("  lego urls:", urls.length, urls.slice(0, 4).join(" "));
    if (urls[0]) await product(urls[0]);
  }
  const fao = await get("https://faoschwarz.com/collections/lego/products.json?limit=250");
  console.log("== fao", fao.s, fao.t.slice(0, 600));
  const meta = await get("https://faoschwarz.com/meta.json"); console.log("  meta", meta.s, meta.t.slice(0, 300));
}
main();
