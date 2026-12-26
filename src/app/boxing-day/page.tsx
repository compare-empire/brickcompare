import type { Metadata } from "next";
import { BoxingLanding } from "@/components/boxing/BoxingLanding";
import "@/components/boxing/boxing.css";
import { withLivePrices, type BoxingItem } from "@/components/boxing/types";
import content from "@/content/boxing-day.json";
import { setView } from "@/lib/data";
import { regionPath, type Region } from "@/lib/regions";
import { globalAlternates } from "@/lib/seo";
import { SITE } from "@/site.config";

// Every country's Boxing Day prices on one address (owner, 2026-12-26), for a link that people in any country open. One CDN copy
// (next.config.js), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

const TITLE = "LEGO on Boxing Day 2026: the cheapest shop for each set, against RRP";
const DESCRIPTION = "Ten LEGO sets at their cheapest shop with stock in the UK, US, Canada, Europe and Australia, each beside LEGO's own retail price.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: globalAlternates("/boxing-day"),
  openGraph: {
    type: "website",
    siteName: SITE.name,
    url: `${SITE.url}/boxing-day`,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/bd26/link.jpg", width: 1200, height: 630, alt: "Boxing Day: LEGO set prices, shop by shop" }],
  },
};

const number = (slug: string) => slug.split("-")[0];
const live = (cents: number | null | undefined): number | null => (cents ? cents / 100 : null);

export default function Page() {
  return (
    <BoxingLanding
      game="LEGO"
      rrpIs="LEGO’s own list price in that country"
      items={withLivePrices(content.items as unknown as BoxingItem[], (slug, r) => (r === "NZ" ? null : live(setView(number(slug), r)?.best)))}
      poster={content.poster}
      lights={content.lights as [string, string, string]}
      href={(i, r) => regionPath(r as Region, `/set/${i.slug}`)}
      more={(r) => ({ href: regionPath(r as Region, "/deals"), label: "See every set under RRP today" })}
    />
  );
}
