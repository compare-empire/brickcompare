// Guides (owner, 2026-12-17: "add a couple more guides and blog posts on all of our websites"): a few buyer questions answered
// from today's US store prices. Every figure is computed at render from the same data as the set pages; nothing is typed in,
// estimated or forecast. US only (the root market); each guide is one page, in the sitemap, with its own 1200x630 cover.
import type { Metadata } from "next";
import { BANDS, inBand, pricedSets, type SetView } from "@/lib/data";
import { linkPhoto, photoAt } from "@/lib/images";
import { money } from "@/lib/regions";
import { jsonLd } from "@/lib/seo";
import { SetGrid } from "@/components/SetCard";
import { SITE } from "@/site.config";

const R = "US" as const;

export interface GuideMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  alt: string;
  /** Rebrickable set photos (set numbers in data/catalog/sets.json) shown as the index thumbnail, owner 2026-12-17: real products. */
  photoSets: string[];
}

export const GUIDES: GuideMeta[] = [
  {
    slug: "new-lego-sets-january-2027",
    title: "New LEGO sets for January 2027: dates, prices, what to buy",
    description: "153 new LEGO sets arrive on January 1, 2027. US list prices, the dates still to come, and whether last year's sets show it pays to wait.",
    date: "2026-12-29",
    photoSets: ["42248", "75482", "11394"],
    alt: "Three new LEGO sets for January 2027: the Technic Ferrari F80, an up-scaled Luke Skywalker and a French Bulldog puppy",
  },
  {
    slug: "is-lego-cheaper-on-lego-com",
    title: "Is LEGO cheaper on LEGO.com or at other stores?",
    description: "We compared LEGO.com with every US store we track, set by set. How often LEGO.com is the cheapest, how often a store beats it, and when to look elsewhere.",
    date: "2026-12-17",
    photoSets: ["10316", "75192", "21330"],
    alt: "Is LEGO cheaper on LEGO.com? How often LEGO.com is the cheapest store, from today's US prices",
  },
  {
    slug: "lego-gifts-under-50-on-sale",
    title: "LEGO gifts under $50 that are actually on sale today",
    description: "LEGO sets under $25 and $25 to $50 that sell below LEGO's own price at three or more US stores today, ranked by the discount. Updated with every price check.",
    date: "2026-12-17",
    photoSets: ["75398", "40747", "31161"],
    alt: "LEGO gifts under $50 on sale today, with the biggest discounts under LEGO's price",
  },
];

/** Rebrickable's photo of each set used above (data/catalog/sets.json `img`; tests/guide-photos.test.ts checks them). */
export const SET_PHOTOS: Record<string, string> = {
  // Sets so new that Rebrickable has no photo yet: LEGO.com's own.
  "42248": "https://www.lego.com/cdn/cs/set/assets/blt50ebd32a24448a77/blt4f7bd136473578c7-42248_Prod_en-gb.png",
  "75482": "https://www.lego.com/cdn/cs/set/assets/bltad938d02845366a6/blt5c672d3e13bb2b76-75482_Prod_en-gb.png",
  "11394": "https://www.lego.com/cdn/cs/set/assets/blt85b51e679e191e20/blt2712d663103b59cf-11394_Prod_en-gb.png",
  "76487": "https://www.lego.com/cdn/cs/set/assets/blt77c2cd356b83a71d/blt6e5340cbfb03d74d-76487_Prod_en-gb.png",
  "31222": "https://www.lego.com/cdn/cs/set/assets/bltac0e7a406f42cbb9/blt0d5776dc12a7ebcb-31222_Prod_en-gb.png",
  "11392": "https://www.lego.com/cdn/cs/set/assets/blt4a37e54f44355843/blta852dcb789f04003-11392_Prod_en-gb.png",
  "11391": "https://www.lego.com/cdn/cs/set/assets/bltd6fa9ddfd7582555/blt54cb90d1b34c7f80-11391_Prod.png",
  "77267": "https://www.lego.com/cdn/cs/set/assets/blt8b67f593f57bf045/bltcda16d3b3a82f5f4-77267_Prod_en-gb.png",
  "10316": "https://cdn.rebrickable.com/media/sets/10316-1/132394.jpg",
  "75192": "https://cdn.rebrickable.com/media/sets/75192-1/30881.jpg",
  "21330": "https://cdn.rebrickable.com/media/sets/21330-1/94025.jpg",
  "75398": "https://cdn.rebrickable.com/media/sets/75398-1/142250.jpg",
  "40747": "https://cdn.rebrickable.com/media/sets/40747-1/134657.jpg",
  "31161": "https://cdn.rebrickable.com/media/sets/31161-1/149707.jpg",
};

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug) ?? null;

export function guideMetadata(g: GuideMeta): Metadata {
  return {
    title: { absolute: `${g.title} | ${SITE.name}` },
    description: g.description,
    alternates: { canonical: `/guides/${g.slug}` },
    openGraph: { siteName: SITE.name, type: "article", title: g.title, description: g.description, url: `/guides/${g.slug}`, images: [{ url: linkPhoto(SET_PHOTOS[g.photoSets[0]]), alt: g.alt }] },
    // A real set photo (owner, 2026-12-18), not the drawn cover.
    twitter: { card: "summary_large_image", images: [linkPhoto(SET_PHOTOS[g.photoSets[0]])] },
  };
}

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
};
const legoRow = (v: SetView) => v.rows.find((r) => r.isLego && r.inStock) ?? null;

/** The LEGO.com comparison, from sets two or more sellers have in stock today. */
export function legoComStats() {
  const sets = pricedSets(R).filter((v) => v.best != null && v.inStockStores >= 2);
  const withLego = sets.filter((v) => legoRow(v));
  const legoCheapest = withLego.filter((v) => legoRow(v)!.price <= v.best!);
  const beaten = withLego
    .map((v) => ({ v, lego: legoRow(v)!.price }))
    .filter((x) => x.v.best! < x.lego)
    .map((x) => ({ ...x, save: x.lego - x.v.best!, pct: Math.round(((x.lego - x.v.best!) / x.lego) * 100) }))
    .sort((a, b) => b.pct - a.pct || b.save - a.save);
  const withRrp = sets.filter((v) => v.vsRrp != null);
  const atOrOver = withRrp.filter((v) => v.vsRrp! <= 0).length;
  const notAtLego = sets.filter((v) => !legoRow(v)).length;
  const cheapestBy = new Map<string, number>();
  for (const v of sets) cheapestBy.set(v.bestRow!.store.name, (cheapestBy.get(v.bestRow!.store.name) ?? 0) + 1);
  return { sets, withLego, legoCheapest, beaten, withRrp, atOrOver, notAtLego, cheapestBy: [...cheapestBy].sort((a, b) => b[1] - a[1]) };
}

export function Shell({ g, children, faq }: { g: GuideMeta; children: React.ReactNode; faq: { q: string; a: string }[] }) {
  const ld = [
    { "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description, datePublished: g.date, image: g.photoSets.map((n) => SET_PHOTOS[n]), mainEntityOfPage: `${SITE.url}/guides/${g.slug}`, publisher: { "@type": "Organization", name: SITE.name } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <main className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <p className="breadcrumbs">
        <a href="/">Home</a> / <a href="/guides">Guides</a>
      </p>
      <h1>{g.title}</h1>
      {/* The sets the guide is about, photographed (owner, 2026-12-18: a real product photo, never a drawn cover). */}
      <div className="guide-photo">
        {g.photoSets.map((n, i) => (
          <img key={n} src={photoAt(SET_PHOTOS[n], "trioLarge")} alt={i === 0 ? g.alt : ""} />
        ))}
      </div>
      <div className="prose">{children}</div>
      <h2>Questions</h2>
      <div className="prose">
        {faq.map((f) => (
          <p key={f.q}>
            <b>{f.q}</b>
            <br />
            {f.a}
          </p>
        ))}
      </div>
      <p className="muted">
        Prices are each store&rsquo;s own US price today, before delivery, updated twice a day. <a href="/methodology">How we compare</a>.
      </p>
    </main>
  );
}

export function LegoComGuide() {
  const g = guideBySlug("is-lego-cheaper-on-lego-com")!;
  const s = legoComStats();
  const top = s.beaten.slice(0, 12);
  const share = pct(s.legoCheapest.length, s.withLego.length);
  const faq = [
    { q: "Is LEGO cheaper on LEGO.com?", a: `Often, but not always. Of the ${s.withLego.length} sets LEGO.com had in stock alongside another US store today, LEGO.com was the cheapest or tied for cheapest on ${s.legoCheapest.length} (${share}%).` },
    { q: "Does LEGO go on sale at other stores?", a: `Some sets do. ${s.withRrp.length - s.atOrOver} of the ${s.withRrp.length} sets with a LEGO price sold below it at the cheapest US store today; most sold at LEGO's price.` },
  ];
  return (
    <Shell g={g} faq={faq}>
      <p>
        <b>Short answer:</b> for most sets LEGO.com is as cheap as anywhere. Of the <b>{s.withLego.length}</b> sets LEGO.com had in stock today alongside at least one other US store, it was the cheapest or tied on <b>{s.legoCheapest.length}</b> ({share}%). The rest, {s.beaten.length} sets, were cheaper somewhere else, and those are worth knowing about.
      </p>
      <h2>What we compared</h2>
      <p>
        Every sealed set that two or more sellers have in stock in the US today: {s.sets.length} sets across {s.cheapestBy.length} sellers, LEGO.com included. A set&rsquo;s price is each store&rsquo;s own item price before delivery. Of those sets, {s.notAtLego} were not in stock at LEGO.com at all, which is the other reason to look beyond it: retired and sold-out sets live on at other stores.
      </p>
      <h2>Most sets sell at LEGO&rsquo;s price</h2>
      <p>
        Of the {s.withRrp.length} sets with a LEGO list price, {s.atOrOver} ({pct(s.atOrOver, s.withRrp.length)}%) cost the same as LEGO&rsquo;s price or more at the cheapest store today. LEGO sets rarely sell far below list, so a &ldquo;sale&rdquo; of a few dollars is normal, and a big discount is the exception.
      </p>
      <h2>Where a store beats LEGO.com today</h2>
      {top.length ? (
        <>
          <p>The biggest gaps between LEGO.com and the cheapest other store today:</p>
          <div className="table-wrap" style={{ overflowX: "auto" }}>
            <table className="price-table">
              <thead>
                <tr>
                  <th scope="col">Set</th>
                  <th scope="col">LEGO.com</th>
                  <th scope="col">Cheapest elsewhere</th>
                  <th scope="col">You save</th>
                </tr>
              </thead>
              <tbody>
                {top.map((x) => (
                  <tr key={x.v.set.n}>
                    <td>
                      <a href={`/set/${x.v.slug}`}>
                        {x.v.set.n} {x.v.set.name}
                      </a>
                    </td>
                    <td>{money(x.lego, R)}</td>
                    <td>
                      {money(x.v.best, R)}
                      <br />
                      <span className="muted">{x.v.bestRow!.store.name}</span>
                    </td>
                    <td>
                      {money(x.save, R)} ({x.pct}%)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p>Today no store is cheaper than LEGO.com on a set LEGO.com has in stock.</p>
      )}
      <h2>How to get the best price</h2>
      <ul>
        <li>
          <b>Check the set page, not one store.</b> Every <a href="/">set page</a> lists LEGO.com and every store side by side, cheapest in stock first.
        </li>
        <li>
          <b>Count delivery.</b> A store a few dollars cheaper can cost more once shipping is added. LEGO.com&rsquo;s own shipping and VIP points also count for something if you buy there often.
        </li>
        <li>
          <b>Buying a set that has only just come out?</b> See <a href="/guides/new-lego-sets-january-2027">the new sets for January 2027</a> and whether it pays to wait.
        </li>
        <li>
          <b>Look elsewhere for sets LEGO.com no longer sells.</b> <a href="/retiring-soon">Sets retiring soon</a> leave LEGO.com first; other stores keep them for a while.
        </li>
        <li>
          <b>Watch for real discounts.</b> <a href="/deals">Today&rsquo;s deals</a> lists every set selling under LEGO&rsquo;s price, biggest discount first. Or read <a href="/guides/lego-gifts-under-50-on-sale">LEGO gifts under $50 on sale</a>.
        </li>
      </ul>
    </Shell>
  );
}

export function giftPicks() {
  const pick = (b: (typeof BANDS)[number]) => inBand(R, b).filter((v) => v.inStockStores >= 3 && v.vsRrp != null && v.vsRrp > 0);
  return { under25: pick(BANDS[0]), to50: pick(BANDS[1]) };
}

export function GiftsGuide() {
  const g = guideBySlug("lego-gifts-under-50-on-sale")!;
  const { under25, to50 } = giftPicks();
  const best = [...under25, ...to50].sort((a, b) => b.vsRrp! - a.vsRrp!)[0];
  const faq = [
    { q: "What is a good LEGO gift under $50?", a: `Pick a set from a theme the person already likes, then buy it where it is cheapest. Today ${to50.length} sets between $25 and $50 sell below LEGO's price at three or more US stores.` },
    { q: "Are these LEGO prices real?", a: "Yes: each is a store's own US price today, read twice a day, and the discount is against LEGO's own list price for the set." },
  ];
  return (
    <Shell g={g} faq={faq}>
      <p>
        <b>Short answer:</b> most LEGO sells at LEGO&rsquo;s own price, so a gift that is genuinely on sale is worth picking out. These sets cost under $50, sell <b>below LEGO&rsquo;s list price</b> at the cheapest US store today, and are in stock at <b>three or more stores</b>, so you are not chasing one shop&rsquo;s last box.
        {best ? (
          <>
            {" "}
            The biggest discount right now: <a href={`/set/${best.slug}`}>{best.set.name}</a> at {money(best.best, R)}, {best.vsRrp}% under {money(best.rrp, R)}.
          </>
        ) : null}
      </p>
      <h2>Under $25: stocking fillers ({under25.length} on sale)</h2>
      <SetGrid items={under25.slice(0, 12)} ranked promo={false} />
      <h2>$25 to $50 ({to50.length} on sale)</h2>
      <SetGrid items={to50.slice(0, 12)} ranked promo={false} />
      <h2>Before you buy</h2>
      <ul>
        <li>
          <b>Check delivery dates.</b> If it is for a holiday, check each store&rsquo;s last delivery date before you order.
        </li>
        <li>
          <b>Compare the delivered price.</b> A small saving disappears if one store charges for delivery and another does not.
        </li>
        <li>
          <b>Want more choice?</b> All sets <a href="/price/under-25">under $25</a> and <a href="/price/25-to-50">$25 to $50</a>, on sale or not, and every set on sale on <a href="/deals">today&rsquo;s deals</a>. Not sure where to buy? See <a href="/guides/is-lego-cheaper-on-lego-com">is LEGO cheaper on LEGO.com</a>.
        </li>
      </ul>
    </Shell>
  );
}

export function GuidesIndex() {
  return (
    <main className="wrap">
      <p className="breadcrumbs">
        <a href="/">Home</a> / Guides
      </p>
      <h1>LEGO buying guides</h1>
      <p className="muted prose">Buyer questions answered from today&rsquo;s US store prices.</p>
      <div className="feature-grid">
        {GUIDES.map((g) => (
          <a key={g.slug} href={`/guides/${g.slug}`} className="card" style={{ display: "block", textDecoration: "none" }}>
            <div aria-hidden style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center", aspectRatio: "1200 / 630", padding: 10, borderRadius: 10, background: "#fff", border: "1px solid rgba(0,0,0,.08)" }}>
              {g.photoSets.map((n) => (
                <img key={n} src={photoAt(SET_PHOTOS[n], "trio")} alt="" loading="lazy" style={{ flex: "1 1 0", minWidth: 0, height: "100%", objectFit: "contain" }} />
              ))}
            </div>
            <h2 style={{ fontSize: "1.15rem", margin: "10px 0 4px" }}>{g.title}</h2>
            <p className="muted" style={{ margin: 0 }}>
              {g.description}
            </p>
          </a>
        ))}
      </div>
    </main>
  );
}

export function guidesIndexMetadata(): Metadata {
  return {
    title: { absolute: `LEGO buying guides | ${SITE.name}` },
    description: "LEGO buyer questions answered from today's US store prices: where LEGO is cheapest, and which gifts are really on sale.",
    alternates: { canonical: "/guides" },
  };
}

/**
 * The home page's guides row (owner, 2026-12-20: "blogs and guides are our biggest lever to get visitors ... I see a lot of sites
 * putting it on the homepage"): every guide as a photo card, right after the first product row. The guides read US prices, so
 * the kicker says so on the other regions' homes. A sideways row on a phone (globals.css .guide-row).
 */
export function GuidesRow({ us }: { us: boolean }) {
  return (
    <section className="store-row" aria-labelledby="r-guides">
      <div className="store-row-head">
        <div>
          <p className="store-row-kicker">{us ? "Read before you buy" : "Read before you buy · US prices"}</p>
          <h2 id="r-guides" className="store-row-title">
            LEGO buying guides
          </h2>
        </div>
        <a href="/guides" className="store-row-all">
          All guides <span aria-hidden="true">→</span>
        </a>
      </div>
      <div className="guide-row">
        {[...GUIDES].sort((a, b) => b.date.localeCompare(a.date)).map((g) => (
          <a key={g.slug} href={`/guides/${g.slug}`} className="guide-tile">
            <span className="guide-tile-img">
              {g.photoSets.map((n, i) => (
                <img key={n} src={photoAt(SET_PHOTOS[n], "trio")} alt={i === 0 ? g.alt : ""} loading="lazy" decoding="async" />
              ))}
            </span>
            <span className="guide-tile-name">{g.title}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
