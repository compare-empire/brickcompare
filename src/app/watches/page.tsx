import type { Metadata } from "next";
import { WatchesView } from "@/components/member/Watches";
import { globalAlternates } from "@/lib/seo";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "My price alerts", alternates: globalAlternates("/watches"), robots: { index: false, follow: false } };

export default function Page() {
  return (
    <main className="wrap">
      <h1>My price alerts</h1>
      <WatchesView />
    </main>
  );
}
