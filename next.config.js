/** @type {import('next').NextConfig} */
// Cost rules (the family's, DECISIONS.md): every catalogue page is force-dynamic and Vercel's CDN keeps ONE copy per URL for six
// hours, serving it stale for a day while one render refreshes it. No ISR write, no page prerendered at build, nothing reads the
// request. The data ships with every function (outputFileTracingIncludes).
const CDN = "public, s-maxage=21600, stale-while-revalidate=86400";
const R = ":region(au|uk|ca|eu|sg)";
const PAGES = ["/", "/set/:slug", "/retiring-soon", "/deals", "/themes", "/themes/:theme", "/minifigures", "/minifig/:id", "/search", "/stats", "/years", "/years/:year", "/price/:band", "/sitemap.xml"];
const CDN_PAGES = ["/boxing-day", "/api/quick/:region/:n", "/api/history/:region/:n", "/guides", "/guides/:slug", "/premium/:tool", ...PAGES, ...PAGES.filter((p) => p !== "/sitemap.xml").map((p) => `/${R}${p === "/" ? "" : p}`)];

module.exports = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  experimental: {
    outputFileTracingIncludes: { "/**": ["./data/catalog/*.json", "./data/prices/*.json", "./data/history/**/*.json", "./data/meta.json", "./public/gold/*.json", "./data/amazon/*.json", "./data/amazon-live/*.json"] },
    outputFileTracingExcludes: { "/**": ["./data/cache/**", "./data/lego/**"] },
  },
  async redirects() {
    // The shared alert service links "/{r}/set/…" with the market lowercased; the US is the root, so /us/… goes there.
    return [
      // The Vercel project alias brickcompare.vercel.app 308s to https://brickcompare.app (2026-12-14, AEO research: Google listed mtgcompare.vercel.app beside
      // mtgcompare.app). Only the project's own alias: deployment URLs keep serving for the deploy probes, and /api/* is left
      // alone so a webhook or eBay POST is never sent through a redirect.
      { source: "/", has: [{ type: "host", value: "brickcompare.vercel.app" }], destination: "https://brickcompare.app/", permanent: true },
      { source: "/:path((?!api/).+)", has: [{ type: "host", value: "brickcompare.vercel.app" }], destination: "https://brickcompare.app/:path", permanent: true },
      { source: "/us/:path*", destination: "/:path*", permanent: true }, { source: "/us", destination: "/", permanent: true },
      // Pages that exist once, asked for with a market in front (our own country links sent people to /uk/guides until 2026-12-22).
      { source: `/${R}/:page(boxing-day|guides|shortlist|our-sites|list-your-store|contact|about|methodology|collection|watches|account|premium|disclosure|privacy|terms)/:rest*`, destination: "/:page/:rest*", permanent: true },
      // AI readers ask for the long version of llms.txt by name.
      { source: "/llms-full.txt", destination: "/llms.txt", permanent: true },
      // The link picture until 2026-12-23: apps that kept its address get the new one.
      { source: "/og.png", destination: "/og.jpg", permanent: true },
    ];
  },
  // The shared account and alert service on THIS site's own address: the browser's address bar never leaves the site.
  async rewrites() {
    return [{ source: "/account-service/alerts/:path(confirm|manage|unsubscribe)", destination: "https://riftcompare.com/api/sister-alerts/:path" }];
  },
  async headers() {
    return [
      ...CDN_PAGES.map((source) => ({ source, headers: [{ key: "Vercel-CDN-Cache-Control", value: CDN }] })),
      { source: "/:path*", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] },
    ];
  },
};

// Traffic gate (owner, 19 Dec 2026): ads and pop-ups by consistent daily visitors, read once at build (traffic-gate.cjs).
const { trafficGateEnv } = require("./traffic-gate.cjs");
const trafficGateBase = module.exports;
module.exports = async (...args) => {
  const base = typeof trafficGateBase === "function" ? await trafficGateBase(...args) : trafficGateBase;
  const env = await trafficGateEnv("brick");
  return { ...base, env: { ...(base.env || {}), ...env } };
};
// Tests and scripts that read the config's fields directly (redirects, headers) still find them.
if (typeof trafficGateBase === "object") Object.assign(module.exports, trafficGateBase);
