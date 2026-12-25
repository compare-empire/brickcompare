import type { Metadata } from "next";
import { SitePlans } from "@/components/premium/SitePlans";
import { planPhotos } from "@/lib/plan-photos";
import { PREMIUM_PRICE_LINE } from "@/lib/premium-member";
import { globalAlternates } from "@/lib/seo";
import { SITE } from "@/site.config";

// Premium (owner, 2026-12-25: Bronze, Silver, Gold and Diamond, one page of plans; DECISIONS.md). Static; the browser asks the shared
// account service who is signed in. Every price stays free. Only what really ships is listed (lib/plan-config.ts).
export const dynamic = "force-static";
export const metadata: Metadata = {
  title: "Premium: Silver, Gold and Diamond plans",
  description: `Premium for ${SITE.name}: more price alerts, no pop-ups, and Gold tools that show what is moving in price or selling out. ${PREMIUM_PRICE_LINE}.`,
  alternates: globalAlternates("/premium"),
  robots: { index: false, follow: true },
};

export default function PremiumPage() {
  return (
    <main className="wrap plan-page">
      <SitePlans photos={planPhotos()} />
      <p className="plan-foot">
        Free for everyone: every price, today&rsquo;s deals and your collection. Premium does not change which stores are shown or in what order. <a href="/contact">Questions?</a>
      </p>
    </main>
  );
}
