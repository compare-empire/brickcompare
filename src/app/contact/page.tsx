import type { Metadata } from "next";
import { globalAlternates } from "@/lib/seo";
import { SITE } from "@/site.config";

// Contact (AEO review, 2026-12-18: the audit flagged no /contact). The family's inbox, the same one /list-your-store uses.
export const dynamic = "force-static";
export const metadata: Metadata = {
  title: "Contact BrickCompare",
  description: "How to reach the people behind BrickCompare: a wrong price, a missing LEGO set, a store to add or a partnership.",
  alternates: globalAlternates("/contact"),
};

const EMAIL = "compareempire@gmail.com";

export default function Page() {
  return (
    <main className="wrap prose">
      <h1>Contact BrickCompare</h1>
      <p>
        Email <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(SITE.name)}`}>{EMAIL}</a>. We read every message, usually within a few
        days.
      </p>
      <h2>Good reasons to write</h2>
      <ul>
        <li>A price looks wrong (tell us the set number and the store).</li>
        <li>A LEGO set or a store is missing. Stores can also see <a href="/list-your-store">List your store</a>.</li>
        <li>You want to work with us.</li>
      </ul>
      <p>How prices are read and compared is on <a href="/methodology">How we compare</a>.</p>
    </main>
  );
}
