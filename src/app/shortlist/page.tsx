import type { Metadata } from "next";
import { ShortlistPage } from "@/components/Shortlist";
import { globalAlternates } from "@/lib/seo";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "My LEGO shortlist", description: "The sets you saved, and the cheapest way to buy them all.", robots: { index: false }, alternates: globalAlternates("/shortlist") };

export default function Page() {
  return (
    <main className="wrap">
      <h1>My shortlist</h1>
      <p className="muted">The cheapest way to buy every set you saved: each at its cheapest store, or as much as possible from one store.</p>
      <ShortlistPage />
    </main>
  );
}
