import { politeGet } from "../polite-http";
(async () => {
  const idx = await politeGet("https://www.boscovs.com/sitemap-index.xml");
  if ("refused" in idx) return console.log("refused", idx.refused);
  const maps = [...idx.text.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]).filter((u) => /product-sitemap/i.test(u));
  let urls: string[] = [];
  for (const s of maps) {
    const r = await politeGet(s);
    if ("refused" in r) continue;
    urls.push(...[...r.text.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]).filter((u) => /\/product\/lego-/i.test(u)));
    if (urls.length > 5) break;
  }
  for (const u of urls.slice(0, 3)) {
    const r = await politeGet(u);
    if ("refused" in r) { console.log(u, "refused", r.refused); continue; }
    console.log("URL", u, r.status, r.text.length);
    const lds = [...r.text.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    console.log("ld count", lds.length);
    for (const l of lds) console.log(l.slice(0, 1500));
    for (const m of r.text.matchAll(/(itemprop="price"[^>]{0,200}|"price"\s*:\s*"?[\d.]+|data-price[^>]{0,80}|\$\d+\.\d\d)/g)) { console.log("P", m[0].slice(0, 200)); }
  }
})();
(async () => {
  const r = await fetch("https://www.bestbuy.com/robots.txt", { headers: { "User-Agent": "BrickCompareBot/1.0 (+https://brickcompare.app)" } });
  const t = await r.text();
  console.log("BB robots", r.status, t.split("\n").filter((l) => /user-agent|search|cp=|\?|\*/i.test(l)).slice(0, 60).join("\n"));
})();
