import { KEEP_PAGE_SCRIPT } from "@/lib/keep-page";
import type { Metadata, Viewport } from "next";
import { VercelPageViews } from "@/components/VercelPageViews";
import { SITE } from "@/site.config";
import { BuyClickTracker } from "@/components/BuyClickTracker";
import { BottomNav, Header } from "@/components/Header";
import { RegionSuggest } from "@/components/RegionSuggest";
import { PromoPop } from "@/components/Promos";
import { SiteTakeover } from "@/components/SiteTakeover";
import { QuickView } from "@/components/QuickView";
import { dealCounts, retiringCounts } from "@/lib/data";
import { GA4_ID, ga4BootScript, ga4ScriptSrc } from "@/lib/ga4";
import { PHOTO_RETRY } from "@/lib/images";
import { SHARE_IMAGE } from "@/lib/seo";
import localFont from "next/font/local";
import "./globals.css";
import "@/styles/story.css";
import "@/components/plans/plans.css";
import "@/components/plans/member.css";
import "@/components/premium/header-premium.css";
import "@/components/plans/day-bar.css";
import { NoPopupsForPremium } from "@/components/premium/NoPopupsForPremium";
import { AdSeenTracker } from "@/components/AdSeenTracker";
import { SuggestedForYou, TopAds } from "@/components/MoreAds";
import { RegionLine } from "@/components/RegionLine";

// Fonts (2026-12-22, the family's way since 18 Nov): the latin files of the same two variable fonts, bundled through next/font (OFL,
// src/fonts) instead of @fontsource's CSS. next/font preloads them and draws the first paint in a fallback sized to match, and
// "optional" never swaps a face in after the text is laid out: with @fontsource's swap the hero re-wrapped when the font landed and
// moved by up to 86 pixels (layout shift 0.128 on the live home page at 1280 x 800; Google's limit is 0.1).
const inter = localFont({ src: "../fonts/Inter-latin.woff2", weight: "100 900", style: "normal", display: "optional", variable: "--font-inter", adjustFontFallback: "Arial" });
const bricolage = localFont({ src: "../fonts/BricolageGrotesque-latin.woff2", weight: "200 800", style: "normal", display: "optional", variable: "--font-bricolage", adjustFontFallback: "Arial" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  // Bing Webmaster Tools ownership (the owner's Bing account), added 2026-12-14 so Bing and Copilot index the site.
  verification: { other: { "msvalidate.01": "9E3EA64D3A88B952B09C8768AA04AECE" } },
  title: { default: `${SITE.name}: compare sealed LEGO set prices`, template: `%s | ${SITE.name}` },
  description: "Compare sealed LEGO set prices across stores in the US, Australia, the UK, Canada, Europe and Singapore. Retiring soon, best deals, price history and your collection's value.",
  openGraph: { siteName: SITE.name, type: "website", locale: "en", images: [SHARE_IMAGE] },
  // No picture here: X then takes each page's own openGraph picture. A set page's link showed the home page's picture on X until 2026-12-23.
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${bricolage.variable}`}>
      <head>
        {/* A script file that fails to load never blanks the page (lib/keep-page.ts): first, so it hears every failure. */}
        <script dangerouslySetInnerHTML={{ __html: KEEP_PAGE_SCRIPT }} />
        {GA4_ID ? (
          <>
            <script async src={ga4ScriptSrc(GA4_ID)} />
            <script dangerouslySetInnerHTML={{ __html: ga4BootScript(GA4_ID) }} />
          </>
        ) : null}
      </head>
      <body>
        {/* Before the first photo: a photo can fail before the rest of the page's code runs. */}
        <script dangerouslySetInnerHTML={{ __html: PHOTO_RETRY }} />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header retiring={retiringCounts()} deals={dealCounts()} />
        <RegionSuggest />
        {/* The slim eBay row under the header and the "Suggested for you" panel (owner, 2026-12-28; components/MoreAds.tsx). */}
        <TopAds />
        <div id="main">{children}</div>
        <footer className="site-foot">
          <div className="wrap">
            <nav aria-label="Footer">
              <a href="/stats">LEGO stats</a>
              <a href="/guides">Buying guides</a>
              <a href="/years">Sets by year</a>
              <a href="/price/under-25">Sets under $25</a>
              <a href="/themes">All themes</a>
              <a href="/about">About</a>
              <a href="/contact">Contact</a>
              <a href="/methodology">How we compare</a>
              <a href="/disclosure">Affiliate disclosure</a>
              <a href="/privacy">Privacy</a>
              <a href="/terms">Terms</a>
              <a href="/list-your-store">List your store</a>
              <a href="/shortlist">My shortlist</a>
              <a href="/our-sites">Our other sites</a>
              <a href="/premium">Premium</a>
              <a href="/account">Sign in</a>
            </nav>
            <RegionLine place="footer" />
            <p className="kid-note">Under 18? Ask a parent or guardian before you buy anything online. We never sell anything ourselves: every price is a real store&rsquo;s.</p>
            <p>{SITE.disclaimer}</p>
            <p>As an Amazon Associate we earn from qualifying purchases. Amazon and the Amazon logo are trademarks of Amazon.com, Inc. or its affiliates. eBay links are eBay Partner Network ads.</p>
            <p>
              Set facts from <a href={SITE.catalogCredit.url}>{SITE.catalogCredit.name}</a>. Prices are each store&rsquo;s own, in its own currency, never converted. Some links earn us a commission at no cost to you.
            </p>
          </div>
        </footer>
        <BottomNav />
        <QuickView />
        <NoPopupsForPremium>
          <PromoPop />
          {/* The takeover pop-up (owner, 2026-12-16): eBay only, browser only (SiteTakeover.tsx, lib/takeover-kit.ts). */}
          <SiteTakeover />
        </NoPopupsForPremium>
        <SuggestedForYou />
        <BuyClickTracker />
        <VercelPageViews />
        <AdSeenTracker />
      </body>
    </html>
  );
}
