import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/react";
import { SITE } from "@/site.config";
import { BuyClickTracker } from "@/components/BuyClickTracker";
import { BottomNav, Header } from "@/components/Header";
import { RegionSuggest } from "@/components/RegionSuggest";
import { PromoPop } from "@/components/Promos";
import { QuickView } from "@/components/QuickView";
import { retiringCounts } from "@/lib/data";
import "@fontsource-variable/nunito/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: compare sealed LEGO set prices`, template: `%s | ${SITE.name}` },
  description: "Compare sealed LEGO set prices across stores in the US, Australia, the UK, Canada, Europe and Singapore. Retiring soon, best deals, price history and your collection's value.",
  openGraph: { siteName: SITE.name, type: "website", locale: "en", images: [{ url: "/og.png", width: 1200, height: 630, alt: "BrickCompare: sealed LEGO set prices, compared" }] },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header retiring={retiringCounts()} />
        <RegionSuggest />
        <div id="main">{children}</div>
        <footer className="site-foot">
          <div className="wrap">
            <nav aria-label="Footer">
              <a href="/stats">LEGO stats</a>
              <a href="/years">Sets by year</a>
              <a href="/price/under-25">Sets under $25</a>
              <a href="/themes">All themes</a>
              <a href="/about">About</a>
              <a href="/methodology">How we compare</a>
              <a href="/disclosure">Affiliate disclosure</a>
              <a href="/privacy">Privacy</a>
              <a href="/terms">Terms</a>
              <a href="/account">Sign in</a>
            </nav>
            <p className="kid-note">Under 18? Ask a parent or guardian before you buy anything online. We never sell anything ourselves: every price is a real store&rsquo;s.</p>
            <p>{SITE.disclaimer}</p>
            <p>
              Set facts from <a href={SITE.catalogCredit.url}>{SITE.catalogCredit.name}</a>. Prices are each store&rsquo;s own, in its own currency, never converted. Some links earn us a commission at no cost to you.
            </p>
          </div>
        </footer>
        <BottomNav />
        <QuickView />
        <PromoPop />
        <BuyClickTracker />
        <Analytics />
      </body>
    </html>
  );
}
