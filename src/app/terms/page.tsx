import type { Metadata } from "next";
import { globalAlternates } from "@/lib/seo";
import { SITE } from "@/site.config";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "Terms", description: "The terms of using BrickCompare.", alternates: globalAlternates("/terms") };

export default function Page() {
  return (
    <main className="wrap prose">
      <h1>Terms</h1>
      <p>BrickCompare is provided as is. Prices and stock change quickly: always check the price at the store before you buy. Estimated values are estimates, not financial advice and not a guarantee of any resale price.</p>
      <p>{SITE.disclaimer}</p>
    </main>
  );
}
