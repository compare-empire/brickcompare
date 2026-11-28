import type { Metadata } from "next";
import { CollectionView } from "@/components/member/Collection";
import { globalAlternates } from "@/lib/seo";

export const dynamic = "force-static";
export const metadata: Metadata = {
  title: "My LEGO collection",
  description: "Track the sealed LEGO sets you own: what they are worth today at real store prices, what you paid, and the change over 30 days. Free.",
  alternates: globalAlternates("/collection"),
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <main className="wrap">
      <h1>My LEGO collection</h1>
      <CollectionView />
    </main>
  );
}
