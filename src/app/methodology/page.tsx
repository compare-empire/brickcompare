import type { Metadata } from "next";
import { globalAlternates } from "@/lib/seo";
import { SITE } from "@/site.config";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "How we compare LEGO prices", description: "Where BrickCompare's prices come from, how a listing is matched to a set, and what we leave out.", alternates: globalAlternates("/methodology") };

export default function Page() {
  return (
    <main className="wrap prose">
      <h1>How we compare LEGO prices</h1>
      <h2>Where the prices come from</h2>
      <p>We read the LEGO shelves of independent toy and hobby stores in each market once or twice a day, and LEGO.com&rsquo;s own listings twice a day. We never visit a page a store&rsquo;s robots.txt asks us not to, and a store that blocks us is simply left out.</p>
      <h2>One listing, one set</h2>
      <p>A listing is matched to a set only by its LEGO set number, never by its title. A price under 40% or over 250% of LEGO&rsquo;s own list price (RRP) is left out, and a store whose whole shelf sits far under RRP is left out entirely: too cheap to be true.</p>
      <h2>Prices, currency and time</h2>
      <p>Every price is the store&rsquo;s own, in its own currency, with the time we read it. We never convert currencies. Shipping is not included unless a row says so.</p>
      <h2>RRP, retiring soon and value</h2>
      <p>RRP is LEGO&rsquo;s own list price on LEGO.com in that market; where LEGO.com does not list a set we show none rather than guess. &ldquo;Retiring soon&rdquo; is LEGO.com&rsquo;s own flag. A set&rsquo;s &ldquo;estimated value&rdquo; is today&rsquo;s lowest in-stock new price: an estimate of what it costs to buy now, never a promise of what it will sell for. We make no price predictions.</p>
      <h2>Set facts</h2>
      <p>Set numbers, names, themes, years, piece counts and minifigures come from <a href={SITE.catalogCredit.url}>Rebrickable</a>&rsquo;s free catalogue download.</p>
    </main>
  );
}
