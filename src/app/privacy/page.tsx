import type { Metadata } from "next";
import { globalAlternates } from "@/lib/seo";
import { SITE } from "@/site.config";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "Privacy", description: "What BrickCompare keeps about you: as little as possible.", alternates: globalAlternates("/privacy") };

export default function Page() {
  return (
    <main className="wrap prose">
      <h1>Privacy</h1>
      <p>We use privacy-friendly page analytics (Vercel Web Analytics: no cookies, no personal data) and count clicks on buy links. Your collection lives in your own browser. If you sign in or set a price alert, your email address is kept by our shared account service so we can send you the sign-in link and the alerts you asked for; every email has a one-click unsubscribe. We never sell or share your address.</p>
    </main>
  );
}
