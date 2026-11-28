import type { Metadata } from "next";
import { globalAlternates } from "@/lib/seo";
import { SITE } from "@/site.config";

// "List your store" (the family's page, Dex ListYourStore): what a LEGO shop gets, what we need, and the one thing we ask
// in return, a link back (owner, 2026-11-24 and 28: every listing request gets a yes and a backlink ask). No form and no
// database: it is an email to the family's inbox.
export const dynamic = "force-static";
export const metadata: Metadata = {
  title: "List your LEGO store on BrickCompare",
  description: "Free listing for LEGO shops: your prices beside every other store, read from your shop every day. No fee, no contract, sorted by price only.",
  alternates: globalAlternates("/list-your-store"),
};

const EMAIL = "compareempire@gmail.com";
const BADGE = `<a href="https://brickcompare.app/" rel="noopener">Our LEGO prices on BrickCompare</a>`;

export default function Page() {
  const subject = encodeURIComponent("List my LEGO store on BrickCompare");
  const body = encodeURIComponent("Store name:\nWebsite:\nCountry we ship from:\nPlatform (Shopify, WooCommerce, other):\n");
  return (
    <main className="wrap prose">
      <h1>List your LEGO store on BrickCompare</h1>
      <p>
        BrickCompare shows the price of every sealed LEGO set across the stores that sell it in the US, Australia, the UK, Canada,
        Europe and Singapore, and sends buyers straight to the shop with the best price. Listing is free, with no contract and no fee,
        and nobody pays to rank: store rows are sorted by price only.
      </p>
      <h2>What your store gets</h2>
      <ul>
        <li><strong>Buyers ready to order.</strong> Each set you stock shows your price beside the others, linking to your own product page.</li>
        <li><strong>Nothing to maintain.</strong> We read your prices and stock from your shop twice a day. No feed, no account, no plugin.</li>
        <li><strong>A fair table.</strong> The cheapest in-stock price gets the badge, whoever it is.</li>
      </ul>
      <h2>What we need</h2>
      <ul>
        <li>A real shop with a business name, contact details and your own shipping and refund policies.</li>
        <li>New, sealed LEGO sets with the set number in the product title.</li>
        <li>A shop our reader can see: Shopify works out of the box; tell us your platform otherwise. We obey your robots.txt.</li>
      </ul>
      <h2>One thing we ask</h2>
      <p>Once you are listed, please add a link to BrickCompare somewhere on your site (a footer is fine). It helps buyers find you through us. You can paste this:</p>
      <pre className="code">{BADGE}</pre>
      <p>
        <a className="btn" href={`mailto:${EMAIL}?subject=${subject}&body=${body}`}>
          Email us to get listed
        </a>
      </p>
      <p className="muted">Or write to {EMAIL} with your store&rsquo;s address. {SITE.name} is run by {SITE.founders}.</p>
    </main>
  );
}
