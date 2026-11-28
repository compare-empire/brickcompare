// One-off probe (owner, 2026-11-28: the US needs big-store prices): can BrickCompare read each big US store politely?
// robots.txt, the home page and a LEGO page, through polite-http only. Walmart, Target, Amazon and BrickLink are never asked.
import { politeGet } from "../polite-http";
const HOSTS: [string, string[]][] = [
  ["https://www.bestbuy.com", ["/site/searchpage.jsp?st=lego", "/site/lego-star-wars-millennium-falcon-75192/6203509.p"]],
  ["https://www.kohls.com", ["/search.jsp?search=lego", "/catalog/lego-toys.jsp?CN=Brand:LEGO+Department:Toys"]],
  ["https://www.barnesandnoble.com", ["/b/toys-games/lego/_/N-1z0za54Z1z13z2t"]],
  ["https://www.gamestop.com", ["/search/?q=lego"]],
  ["https://www.costco.com", ["/lego.html"]],
  ["https://www.dickssportinggoods.com", ["/search/SearchDisplay?searchTerm=lego"]],
  ["https://www.meijer.com", ["/shopping/search.html?text=lego"]],
  ["https://www.michaels.com", ["/search?q=lego"]],
  ["https://www.jcpenney.com", ["/s/lego"]],
  ["https://www.zavvi.com", ["/brands/lego.list"]],
  ["https://www.entertainmentearth.com", ["/s/?query1=lego"]],
  ["https://www.bjs.com", ["/search/lego"]],
  ["https://www.macys.com", ["/shop/search?keyword=lego"]],
  ["https://www.fredmeyer.com", ["/search?query=lego"]],
  ["https://www.heb.com", ["/search/?q=lego"]],
  ["https://www.bigbadtoystore.com", ["/Search?SearchText=lego"]],
  ["https://www.fao.com", ["/collections/lego", "/products.json"]],
  ["https://www.legoland.com", ["/"]],
  ["https://www.qvc.com", ["/catalog/search.html?keyword=lego"]],
  ["https://www.samsclub.com", ["/s/lego"]],
  ["https://www.academy.com", ["/search?query=lego"]],
  ["https://www.belk.com", ["/search/?q=lego"]],
  ["https://www.hsn.com", ["/search?query=lego"]],
  ["https://www.boscovs.com", ["/search?q=lego"]],
  ["https://www.scheels.com", ["/search?q=lego"]],
];
async function main() {
  await Promise.all(HOSTS.map(async ([origin, paths]) => {
    const lines: string[] = [];
    for (const p of ["/robots.txt", "/", ...paths]) {
      const r = await politeGet(origin + p, 1500);
      if ("refused" in r) { lines.push(`${p} REFUSED ${r.refused}`); continue; }
      const sm = p === "/robots.txt" ? (r.text.match(/^sitemap:.*$/gim) ?? []).slice(0, 6).join(" | ") : "";
      const ld = /"@type"\s*:\s*"Product"/.test(r.text) ? " jsonld-product" : "";
      const price = /"price"\s*:\s*"?[\d.]+/.test(r.text) ? " has-price" : "";
      lines.push(`${p} ${r.status} ${r.text.length}b${ld}${price} ${sm}`);
    }
    console.log(`== ${origin}\n  ${lines.join("\n  ")}`);
  }));
}
main();
