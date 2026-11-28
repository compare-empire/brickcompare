import type { Metadata } from "next";
import { globalAlternates } from "@/lib/seo";
import { SITE } from "@/site.config";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "About BrickCompare", description: "BrickCompare is an independent price comparison site for sealed LEGO sets, run by Bill and George.", alternates: globalAlternates("/about") };

export default function Page() {
  return (
    <main className="wrap prose">
      <h1>About BrickCompare</h1>
      <p>BrickCompare compares the price of sealed LEGO sets across the stores that sell them in the US, Australia, the UK, Canada, Europe and Singapore. It is free, and it is paid for by affiliate links: some stores and marketplaces pay us a small commission when you buy through us, at no cost to you. Commission never decides the order of a price table.</p>
      <p>It is run by {SITE.founders}, who also run a family of independent price comparison sites.</p>
      <p>{SITE.disclaimer}</p>
    </main>
  );
}
