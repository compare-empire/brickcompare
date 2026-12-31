// What the plan page, the Premium menu and the Gold tools say on THIS site (lib/plans.ts holds what every site shares).
// Only what really ships is listed.
import { SITE } from "@/site.config";
import type { CompareGroup, PlanFeature } from "./plans";
import { REGION, type Region } from "./regions";

const code = (region?: string) => (region && region !== "US" && region in REGION ? (region as Region) : null);

export const PLAN_SITE = {
  key: "brick",
  name: SITE.name,
  headline: "Know when to buy, and when to wait",
  subline: "Daily price tools and more alerts for LEGO sets, built from the real prices of the stores that sell them.",
  plansHref: "/premium",
  /** One page per tool; the market rides behind the # so the CDN keeps one copy. */
  toolHref: (id: string, region?: string) => `/premium/${id}${code(region) ? `#${region!.toLowerCase()}` : ""}`,
  dataUrl: (market: string) => `/gold/gold-${market}.json`,
  itemHref: (href: string, region?: string) => `${code(region) ? REGION[code(region)!].prefix : ""}${href}`,
  kinds: ["sealed"] as const,
  silver: [
    { name: "Full Price History", line: "Every price we have on record, not just the last 7 days", icon: "chart", href: "" },
    { name: "Price Alerts", line: "200 sets watched, an email when one drops", icon: "bell", href: "/watches" },
    { name: "No Pop-ups", line: "Not one pop-up ad on any of our sites", icon: "shield", href: "/premium" },
    { name: "One Membership", line: "Silver counts on every one of our sites with Premium", icon: "star", href: "/account" },
  ] satisfies PlanFeature[] as PlanFeature[],
  bullets: {
    bronze: ["Compare prices at every store", "Your collection, valued today", "25 price alerts", "Top rows of every Premium tool"],
    silver: ["Full price history on every product", "200 price alerts", "No pop-up ads", "One membership for all our sites with Premium", "Supports a free, independent site"],
    gold: ["Everything in Silver", "Every price move, by day, week or month", "What is selling out, and what is at its lowest", "Stores priced well below the rest", "CSV download of every list"],
    diamond: ["Everything in Gold", "Your prices ranked against every rival", "Stock Gaps: what you should be selling", "Refreshed after every price import", "Verified mark on your store"],
  },
  compare: [
    {
      title: "Prices and alerts",
      rows: [
        { name: "Compare prices at every store", cells: [true, true, true, true] },
        { name: "Price history", cells: ["7 days", "Full", "Full", "Full"] },
        { name: "Deals and retiring soon", cells: [true, true, true, true] },
        { name: "Your collection and its value", cells: [true, true, true, true] },
        { name: "Price alerts", cells: ["25", "200", "200", "200"] },
        { name: "No pop-up ads", cells: [false, true, true, true] },
      ],
    },
  ] as CompareGroup[],
};
