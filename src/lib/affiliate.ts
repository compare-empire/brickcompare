// Every outbound link is tagged here (the family's accounts, DECISIONS.md). The tag is `brick-<market>-<placement>-<set>`, in
// EPN's `customid` and Amazon's `ascsubtag`, so RiftCompare's earnings dashboard splits BrickCompare by site, product and set
// (owner, 2026-11-28). Stores pay nothing yet; they get a utm_source so they can see who sent them.
import { SITE } from "@/site.config";
import { REGION, type Region } from "./regions";

/** One EPN campaign for every Compare site, hard-coded (owner, 2026-10-30). */
export const EBAY_CAMPAIGN_ID = "5339155912";
const EBAY_ROTATION: Record<string, string> = {
  "ebay.com": "711-53200-19255-0",
  "ebay.co.uk": "710-53481-19255-0",
  "ebay.com.au": "705-53470-19255-0",
  "ebay.ca": "706-53473-19255-0",
  "ebay.de": "707-53477-19255-0",
};

export function subId(region: Region, placement: string, set?: string): string {
  return [SITE.key, region, placement, set]
    .filter(Boolean)
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .slice(0, 60);
}

/** A tagged eBay search for a set in the market's own eBay (new, Buy It Now), or null where EPN has no programme (Singapore). */
export function ebaySearchUrl(region: Region, n: string, name: string, placement: string, query?: string): string | null {
  const host = REGION[region].ebayHost;
  const rot = EBAY_ROTATION[host.replace(/^www\./, "")];
  if (!rot) return null;
  const u = new URL(`https://${host}/sch/i.html`);
  u.searchParams.set("_nkw", (query ?? `LEGO ${n} ${name}`).slice(0, 80));
  if (!query) u.searchParams.set("LH_ItemCondition", "1000");
  u.searchParams.set("LH_BIN", "1");
  u.searchParams.set("mkevt", "1");
  u.searchParams.set("mkcid", "1");
  u.searchParams.set("mkrid", rot);
  u.searchParams.set("campid", EBAY_CAMPAIGN_ID);
  u.searchParams.set("toolid", "10001");
  u.searchParams.set("customid", subId(region, placement, n));
  return u.toString();
}

/** eBay's own Deals page in the market, tagged (it runs every day, so the link is always true; no price or discount named). */
export function ebayDealsUrl(region: Region, placement: string): string | null {
  const host = REGION[region].ebayHost;
  const rot = EBAY_ROTATION[host.replace(/^www\./, "")];
  if (!rot) return null;
  const u = new URL(`https://${host}/deals`);
  u.searchParams.set("mkevt", "1");
  u.searchParams.set("mkcid", "1");
  u.searchParams.set("mkrid", rot);
  u.searchParams.set("campid", EBAY_CAMPAIGN_ID);
  u.searchParams.set("toolid", "10001");
  u.searchParams.set("customid", subId(region, placement));
  return u.toString();
}

/** A tagged Amazon search in the market's own Amazon, or null where the family has no Associates account (Singapore). */
export function amazonSearchUrl(region: Region, n: string, placement: string): string | null {
  const a = REGION[region].amazon;
  // Amazon's Operating Agreement: a link names one specific product, so a set number is required (never a generic search).
  if (!a || !/^\d{3,7}$/.test(n)) return null;
  return `https://${a.host}/s?k=${encodeURIComponent(`LEGO ${n}`)}&tag=${encodeURIComponent(a.tag)}&ascsubtag=${encodeURIComponent(subId(region, placement, n))}`;
}

/** A store or LEGO.com link: the page itself, with a referral the store can see. */
export function storeUrl(url: string): string {
  try {
    const u = new URL(url);
    if (!u.searchParams.has("utm_source")) {
      u.searchParams.set("utm_source", SITE.domain);
      u.searchParams.set("utm_medium", "referral");
    }
    return u.toString();
  } catch {
    return url;
  }
}
