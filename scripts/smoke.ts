/**
 * Live smoke test (run by smoke.yml from GitHub Actions, which can reach the site): every region version of every page answers
 * 200, carries its own canonical and hreflang, set pages have a unique title, description, FAQ and JSON-LD, outbound eBay and
 * Amazon links carry our tags, wrong slugs 308, unknown sets 404, internal links resolve, and the JSON endpoints parse.
 * Prints a report and exits 1 on any failure.
 */
const BASE = (process.env.SITE_URL || "https://brickcompare.app").replace(/\/$/, "");
const PREFIX: Record<string, string> = { US: "", AU: "/au", UK: "/uk", CA: "/ca", EU: "/eu", SG: "/sg" };
const AMAZON_TAG: Record<string, string | null> = { US: "riftcompare-20", AU: "compareempire-22", UK: "compareempi03-21", CA: "compareempire-20", EU: "compareempire-21", SG: null };
const fails: string[] = [];
const warns: string[] = [];
const timings: { url: string; ms: number }[] = [];
const fail = (m: string) => fails.push(m);

async function get(path: string, redirect: RequestRedirect = "follow") {
  const url = path.startsWith("http") ? path : BASE + path;
  const t = Date.now();
  const res = await fetch(url, { redirect, headers: { "user-agent": "BrickCompare smoke test" } });
  const body = redirect === "manual" ? "" : await res.text();
  const ms = Date.now() - t;
  timings.push({ url, ms });
  return { res, body, ms, url };
}
const attr = (html: string, re: RegExp) => [...html.matchAll(re)].map((m) => m[1]);
const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

function checkHead(path: string, html: string, region: string, expectIndex: boolean | null) {
  const canon = attr(html, /<link rel="canonical" href="([^"]+)"/g);
  if (canon.length !== 1) fail(`${path}: ${canon.length} canonical tags`);
  else if (canon[0] !== BASE + (path === "" ? "/" : path) && canon[0] !== BASE + path) fail(`${path}: canonical ${canon[0]}`);
  const robots = attr(html, /<meta name="robots" content="([^"]+)"/g)[0] ?? "";
  const noindex = /noindex/.test(robots);
  const alts = attr(html, /<link rel="alternate" hrefLang="([^"]+)"/gi);
  if (!noindex && !alts.length) fail(`${path}: indexable but no hreflang`);
  if (!noindex && alts.length && !alts.includes("x-default")) fail(`${path}: hreflang without x-default`);
  if (expectIndex === true && noindex) warns.push(`${path}: noindex (fewer than 2 stores in stock?)`);
  const title = attr(html, /<title>([^<]*)<\/title>/g)[0];
  if (!title) fail(`${path}: no <title>`);
  const desc = attr(html, /<meta name="description" content="([^"]*)"/g)[0];
  if (!desc || desc.length < 50) fail(`${path}: missing or short description`);
  if (/RiftCompare/i.test(html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/(href|src|content)="[^"]*"/g, ""))) fail(`${path}: names RiftCompare (white label)`);
  if (/adsbygoogle|googlesyndication|mediavine/i.test(html)) fail(`${path}: display ad code`);
  void region;
  return { title: title ? decode(title) : "", desc: desc ? decode(desc) : "", noindex };
}

function checkLinks(path: string, html: string, region: string) {
  const hrefs = attr(html, /href="(https:\/\/[^"]+)"/g).map(decode);
  for (const h of hrefs) {
    const u = new URL(h);
    if (/(^|\.)ebay\./.test(u.hostname)) {
      if (u.searchParams.get("campid") !== "5339155912") fail(`${path}: eBay link without our campaign: ${h}`);
      if (!/^brick-/.test(u.searchParams.get("customid") ?? "")) fail(`${path}: eBay link without brick- customid`);
    }
    if (/(^|\.)amazon\./.test(u.hostname)) {
      if (u.searchParams.get("tag") !== AMAZON_TAG[region]) fail(`${path}: Amazon tag ${u.searchParams.get("tag")} in ${region}`);
      if (!/^brick-/.test(u.searchParams.get("ascsubtag") ?? "")) fail(`${path}: Amazon link without brick- ascsubtag`);
    }
  }
  const paid = (html.match(/data-paid="1"/g) ?? []).length;
  // The "link" rule is for the price table's store rows only (data-r = their rank). Promos, the sticky bar and the coloured
  // eBay/Amazon buttons carry their own owner-approved words (2026-11-28), and script payloads are not links at all.
  const visible = html.replace(/<script\b[\s\S]*?<\/script>/g, "");
  const linkText = attr(visible, /<a\b[^>]*\bdata-buy="(?!ebay"|amazon")[^"]+"[^>]*\bdata-r="\d+"[^>]*>([\s\S]*?)<\/a>/g).map((s) => s.replace(/<[^>]+>/g, "").trim());
  return { paid, linkText };
}

async function pool<T>(items: T[], n: number, fn: (x: T) => Promise<unknown>) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) await fn(items[i++]).catch((e) => fail(`${String(items[i - 1])}: ${e.message}`)); }));
}

async function main() {
  const internal = new Set<string>();
  const collect = (html: string) => { for (const h of attr(html, /href="(\/[^"#?]*)"/g)) if (!h.startsWith("/_next")) internal.add(h); };

  // 1. Every fixed page, every region.
  const pages = ["/", "/retiring-soon", "/deals", "/themes", "/minifigures", "/search", "/stats", "/years", "/price/under-25"];
  const plain = ["/collection", "/account", "/watches", "/about", "/methodology", "/disclosure", "/privacy", "/terms"];
  const jobs: string[] = [];
  for (const r of Object.keys(PREFIX)) for (const p of pages) jobs.push((PREFIX[r] + p).replace(/(.)\/$/, "$1") || "/");
  jobs.push(...plain);
  await pool(jobs, 6, async (p) => {
    const { res, body } = await get(p);
    if (res.status !== 200) return fail(`${p}: HTTP ${res.status}`);
    const r = Object.keys(PREFIX).find((k) => PREFIX[k] && (p === PREFIX[k] || p.startsWith(PREFIX[k] + "/"))) ?? "US";
    if (!plain.includes(p)) checkHead(p === "/" ? "" : p, body, r, null);
    checkLinks(p, body, r);
    collect(body);
  });

  // 2. Sitemap: every URL a 200; sample set pages deeply.
  const sm = await get("/sitemap.xml");
  const locs = attr(sm.body, /<loc>([^<]+)<\/loc>/g);
  console.log(`sitemap: ${locs.length} URLs`);
  if (locs.length < 100) fail(`sitemap has only ${locs.length} URLs`);
  const setLocs = locs.filter((u) => /\/set\//.test(u));
  const byRegion: Record<string, number> = {};
  for (const u of setLocs) { const r = Object.keys(PREFIX).find((k) => PREFIX[k] && u.startsWith(BASE + PREFIX[k] + "/")) ?? "US"; byRegion[r] = (byRegion[r] ?? 0) + 1; }
  console.log("indexable set pages by region:", JSON.stringify(byRegion));
  const sample = setLocs.filter((_, i) => i % Math.max(1, Math.floor(setLocs.length / 400)) === 0).slice(0, 400);
  const titles = new Map<string, string>();
  const descs = new Map<string, string>();
  let noPrice = 0, oneStore = 0, paidMissing = 0;
  await pool(sample, 8, async (u) => {
    const path = u.slice(BASE.length);
    const { res, body } = await get(u);
    if (res.status !== 200) return fail(`${path}: HTTP ${res.status}`);
    const r = Object.keys(PREFIX).find((k) => PREFIX[k] && path.startsWith(PREFIX[k] + "/")) ?? "US";
    const h = checkHead(path, body, r, true);
    if (h.noindex) fail(`${path}: in the sitemap but noindex`);
    if (titles.has(h.title)) fail(`duplicate title: ${path} and ${titles.get(h.title)}`); else titles.set(h.title, path);
    if (descs.has(h.desc)) fail(`duplicate description: ${path} and ${descs.get(h.desc)}`); else descs.set(h.desc, path);
    if (!/"@type":"FAQPage"/.test(body)) fail(`${path}: no FAQPage JSON-LD`);
    if (!/"@type":"Product"/.test(body)) fail(`${path}: no Product JSON-LD`);
    for (const j of attr(body, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(j); } catch { fail(`${path}: JSON-LD does not parse`); } }
    const rows = (body.match(/data-buy="(?!ebay|amazon)[^"]+"[^>]*data-r=/g) ?? []).length;
    if (!rows) noPrice++;
    else if (rows < 2) oneStore++;
    const { paid, linkText } = checkLinks(path, body, r);
    if (r !== "SG" && paid < 2) paidMissing++;
    for (const t of linkText) if (t !== "link") fail(`${path}: buy link text "${t}"`);
    if (!/class="chart"/.test(body) && !/started recording/.test(body)) warns.push(`${path}: no price chart`);
    collect(body);
  });
  console.log(`set pages checked: ${sample.length}; with no store row: ${noPrice}; one store: ${oneStore}; missing eBay/Amazon: ${paidMissing}`);
  if (noPrice) fail(`${noPrice} sitemap set pages have no store row`);

  // 3. Region versions of a set never 404 (even where unpriced), slugs redirect, unknown sets 404.
  for (const r of Object.keys(PREFIX)) {
    const p = `${PREFIX[r]}/set/75192-millennium-falcon`;
    const { res } = await get(p);
    if (res.status !== 200) fail(`${p}: HTTP ${res.status}`);
    const w = await get(`${PREFIX[r]}/set/75192-wrong-name`, "manual");
    if (w.res.status !== 308 || !(w.res.headers.get("location") ?? "").endsWith(`${PREFIX[r]}/set/75192-millennium-falcon`)) fail(`${PREFIX[r]}/set/75192-wrong-name: ${w.res.status} -> ${w.res.headers.get("location")}`);
  }
  const nf = await get("/set/99999999-nothing");
  if (nf.res.status !== 404) fail(`/set/99999999-nothing: HTTP ${nf.res.status} (expected 404)`);
  const nr = await get("/zz/set/75192-millennium-falcon");
  if (nr.res.status !== 404) fail(`/zz/set/...: HTTP ${nr.res.status} (expected 404)`);
  const us = await get("/us/deals", "manual");
  if (![301, 308].includes(us.res.status)) fail(`/us/deals: HTTP ${us.res.status} (expected a redirect to /deals)`);

  // 4. JSON endpoints.
  for (const p of ["/alert-feed.json", ...Object.keys(PREFIX).flatMap((r) => [`/api/index/${r.toLowerCase()}`, `/api/values/${r.toLowerCase()}`])]) {
    const { res, body } = await get(p);
    if (res.status !== 200) { fail(`${p}: HTTP ${res.status}`); continue; }
    try { const j = JSON.parse(body); if (p === "/alert-feed.json" && (j.v !== 1 || j.site !== "brick" || !Object.keys(j.items ?? {}).length)) fail("alert feed: wrong shape or empty"); } catch { fail(`${p}: not JSON`); }
  }
  const robots = await get("/robots.txt");
  if (!/Sitemap: https:\/\/brickcompare\.app\/sitemap\.xml/.test(robots.body)) fail("robots.txt does not name the sitemap");

  // 5. Every internal link found resolves (cap 1,500).
  const links = [...internal].slice(0, 1500);
  await pool(links, 8, async (p) => {
    const { res } = await get(p);
    if (res.status >= 400) fail(`internal link ${p}: HTTP ${res.status}`);
  });
  console.log(`internal links checked: ${links.length} of ${internal.size}`);

  const sorted = timings.map((t) => t.ms).sort((a, b) => a - b);
  const pct = (q: number) => sorted[Math.floor(sorted.length * q)];
  console.log(`requests: ${timings.length}; time p50 ${pct(0.5)} ms, p90 ${pct(0.9)} ms, max ${sorted[sorted.length - 1]} ms`);
  console.log(`slowest: ${timings.sort((a, b) => b.ms - a.ms).slice(0, 5).map((t) => `${t.url.slice(BASE.length)} ${t.ms}ms`).join(", ")}`);
  for (const w of [...new Set(warns)].slice(0, 40)) console.log(`WARN ${w}`);
  for (const f of [...new Set(fails)]) console.log(`FAIL ${f}`);
  console.log(fails.length ? `\n${new Set(fails).size} failures` : "\nALL PASS");
  process.exit(fails.length ? 1 : 0);
}
main();
