import type { Metadata } from "next";
import { globalAlternates } from "@/lib/seo";
import { SITE } from "@/site.config";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "Affiliate disclosure", description: "How BrickCompare earns money.", alternates: globalAlternates("/disclosure") };

export default function Page() {
  return (
    <main className="wrap prose">
      <h1>Affiliate disclosure</h1>
      <p>Some links on BrickCompare are affiliate links: eBay Partner Network, Amazon Associates and, as they approve us, other stores. If you buy after clicking one, we may earn a commission at no extra cost to you. Paid rows are labelled &ldquo;Ad&rdquo;. Commission never changes the order of a price table or which price is called the cheapest, and we show no display ads.</p>
      <p>As an Amazon Associate we earn from qualifying purchases.</p>
    </main>
  );
}
