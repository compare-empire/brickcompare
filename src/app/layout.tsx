import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/react";
import { SITE } from "@/site.config";
import { NavLinks, RegionSwitch } from "@/components/RegionNav";
import { BuyClickTracker } from "@/components/BuyClickTracker";
import { Logo } from "@/components/Logo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: compare sealed LEGO set prices`, template: `%s | ${SITE.name}` },
  description: "Compare sealed LEGO set prices across stores in the US, Australia, the UK, Canada, Europe and Singapore. Retiring soon, best deals, price history and your collection's value.",
  openGraph: { siteName: SITE.name, type: "website", locale: "en", images: [{ url: "/og.png", width: 1200, height: 630, alt: "BrickCompare: sealed LEGO set prices, compared" }] },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#17202e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-head">
          <div className="wrap">
            <a href="/" className="logo">
              <Logo />
              <span>
                Brick<span className="logo-accent">Compare</span>
              </span>
            </a>
            <NavLinks />
            <RegionSwitch />
          </div>
        </header>
        {children}
        <footer className="site-foot">
          <div className="wrap">
            <nav aria-label="Footer">
              <a href="/about">About</a>
              <a href="/methodology">How we compare</a>
              <a href="/disclosure">Affiliate disclosure</a>
              <a href="/privacy">Privacy</a>
              <a href="/terms">Terms</a>
              <a href="/account">Sign in</a>
            </nav>
            <p>{SITE.disclaimer}</p>
            <p>
              Set facts from <a href={SITE.catalogCredit.url}>{SITE.catalogCredit.name}</a>. Prices are each store&rsquo;s own, in its own currency, never converted. Some links earn us a commission at no cost to you.
            </p>
          </div>
        </footer>
        <BuyClickTracker />
        <Analytics />
      </body>
    </html>
  );
}
