import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { SITE } from "@/site.config";
import { change, figIndex, getSet, history, isIndexable, pricedSets, setStats, setView, type SetView } from "@/lib/data";
import { inRegion, money, perPiece, REGION, regionPath, REGIONS, type Region } from "@/lib/regions";
import { priceLabel, readDay } from "@/lib/answer-lines";
import { jsonLd, regionAlternates } from "@/lib/seo";
import { setNumberFromSlug, setSlug, themeSlug } from "@/lib/themes";
import { PriceTable } from "@/components/PriceTable";
import { CheckElsewhere } from "@/components/CheckElsewhere";
import { PriceChart } from "@/components/PriceChart";
import { SetGrid } from "@/components/SetCard";
import { AlertForm } from "@/components/member/AlertForm";
import { AddToCollection } from "@/components/member/Collection";
import { TrackRecent } from "@/components/Recent";
import { ShareButton } from "@/components/Share";
import { storeUrl } from "@/lib/affiliate";
import { PromoCard } from "@/components/Promos";
import { ShortlistButton } from "@/components/Shortlist";
import { themeColor } from "@/lib/themes";
import { BuyBarReveal } from "@/components/BuyBarReveal";

function load(slug: string, region: Region): SetView {
  const n = setNumberFromSlug(slug);
  const set = n ? getSet(n) : null;
  if (!set) notFound();
  const canonical = setSlug(set.n, set.name);
  if (slug !== canonical) permanentRedirect(regionPath(region, `/set/${canonical}`));
  return setView(set.n, region)!;
}

const indexableIn = (n: string) => (r: Region) => {
  const v = setView(n, r);
  return !!v && isIndexable(v);
};

function title(v: SetView): string {
  const base = `LEGO ${v.set.n} ${v.set.name}`;
  if (v.best) return `${base} price: from ${money(v.best, v.region)}${v.inStockStores > 1 ? ` at ${v.inStockStores} stores` : ""} (${REGION[v.region].short})`;
  return `${base}: prices and value (${REGION[v.region].short})`;
}

export function setMetadata(slug: string, region: Region): Metadata {
  const n = setNumberFromSlug(slug);
  const set = n ? getSet(n) : null;
  if (!set) return {};
  const v = setView(set.n, region)!;
  const path = `/set/${setSlug(set.n, set.name)}`;
  const bits = [
    v.best ? `Cheapest in-stock price today ${money(v.best, region)}` : "No store has it in stock today",
    v.rrp ? `RRP ${money(v.rrp, region)}` : null,
    `${set.pieces.toLocaleString("en-US")} pieces, ${set.year}`,
    v.retiringSoon ? "retiring soon" : null,
  ].filter(Boolean);
  return {
    title: { absolute: title(v) },
    description: `Compare ${set.theme} ${set.n} ${set.name} prices across ${REGION[region].name} stores. ${bits.join(", ")}. Price history and alerts.`,
    alternates: regionAlternates(path, region, indexableIn(set.n)),
    robots: isIndexable(v) ? undefined : { index: false, follow: true },
    openGraph: { title: title(v), images: [{ url: v.image ?? "/og.png" }], url: `${SITE.url}${regionPath(region, path)}` },
  };
}

export function SetPage({ slug, region }: { slug: string; region: Region }) {
  const v = load(slug, region);
  const { set } = v;
  const pts = history(set.n, region);
  const c30 = change(set.n, region, 30, v.best);
  const c90 = change(set.n, region, 90, v.best);
  const c365 = change(set.n, region, 365, v.best);
  const figs = (set.figs ?? []).map((id) => figIndex().get(id)).filter(Boolean);
  const path = `/set/${v.slug}`;
  const elsewhere = REGIONS.filter((r) => r !== region)
    .map((r) => setView(set.n, r))
    .filter((x): x is SetView => !!x && x.best != null);
  const related = pricedSets(region)
    .filter((x) => x.set.theme === set.theme && x.set.n !== set.n && x.best)
    .sort((a, b) => b.set.year - a.set.year || (b.rrp ?? 0) - (a.rrp ?? 0))
    .slice(0, 8);
  const ppp = v.best && set.pieces ? v.best / set.pieces : null;
  const R = REGION[region];
  const st = setStats(v);
  const lastSeen = v.rows.map((r) => r.seen).sort().at(-1);

  const faq: [string, string][] = [
    [
      `What is the cheapest price for LEGO ${set.n} ${set.name} in ${inRegion(region)}?`,
      v.bestRow ? `${money(v.best, region)} at ${v.bestRow.store.name}, checked ${readDay(v.bestRow.seen, region)}. We compare ${v.rows.length} store${v.rows.length === 1 ? "" : "s"} in ${R.name}.` : `No store we track has it in stock in ${R.name} right now. Set an alert and we will email you when it is back.`,
    ],
    [`What is the RRP of LEGO ${set.n}?`, v.rrp ? `LEGO's own list price in ${R.name} is ${money(v.rrp, region)}${v.vsRrp != null && v.vsRrp > 0 ? `, so today's best price is ${v.vsRrp}% under RRP` : ""}.` : `LEGO.com does not list it in ${R.name} right now, so we do not show an RRP rather than guess one.`],
    [`How many pieces are in LEGO ${set.n} ${set.name}?`, `${set.pieces.toLocaleString("en-US")} pieces${figs.length ? ` and ${figs.length} minifigure${figs.length === 1 ? "" : "s"}` : ""}. It was released in ${set.year}${set.sub ? ` in the ${set.theme} ${set.sub} line` : ` in the ${set.theme} theme`}.`],
    [`Is LEGO ${set.n} retiring?`, v.retiringSoon ? `Yes. LEGO.com marks it "Retiring soon" in ${R.name}, which usually means it leaves LEGO's shelves within months. Retired sets often rise in price, but that is not guaranteed.` : `LEGO.com does not mark it "Retiring soon" in ${R.name} today. We check LEGO.com twice a day.`],
  ];
  if (ppp) faq.push([`Is LEGO ${set.n} good value?`, `At ${money(v.best, region)} it works out at ${money(Math.round(ppp * 100), region)} per 100 pieces. Our deals page ranks every set in ${inRegion(region)} by price per piece and by how far under RRP it is.`]);

  const offers = v.rows.filter((r) => r.inStock);
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: `LEGO ${set.n} ${set.name}`,
      sku: set.n,
      mpn: set.n,
      brand: { "@type": "Brand", name: "LEGO" },
      category: `${set.theme} sets`,
      ...(v.image ? { image: v.image } : {}),
      description: `${set.theme} set ${set.n}, ${set.pieces} pieces, released ${set.year}.`,
      ...(offers.length
        ? {
            offers: {
              "@type": "AggregateOffer",
              priceCurrency: R.currency,
              lowPrice: (Math.min(...offers.map((o) => o.price)) / 100).toFixed(2),
              highPrice: (Math.max(...offers.map((o) => o.price)) / 100).toFixed(2),
              offerCount: offers.length,
              availability: "https://schema.org/InStock",
            },
          }
        : {}),
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE.name, item: `${SITE.url}${regionPath(region, "/")}` },
        { "@type": "ListItem", position: 2, name: set.theme, item: `${SITE.url}${regionPath(region, `/themes/${themeSlug(set.theme)}`)}` },
        { "@type": "ListItem", position: 3, name: `${set.n} ${set.name}`, item: `${SITE.url}${regionPath(region, path)}` },
      ],
    },
  ];

  return (
    <main className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <p className="breadcrumbs">
        <a href={regionPath(region, "/")}>Home</a> / <a href={regionPath(region, `/themes/${themeSlug(set.theme)}`)}>{set.theme}</a> / {set.n}
      </p>
      <div className="set-top">
        <div className="set-photo">{v.image ? <img src={v.image} alt={`LEGO ${set.n} ${set.name} box`} width={480} height={360} fetchPriority="high" /> : <span className="noimg">{set.n}</span>}</div>
        <div>
          <a className="theme-pill" href={regionPath(region, `/themes/${themeSlug(set.theme)}`)} style={{ ["--tc" as string]: themeColor(set.theme) }}>
            {set.theme}
            {set.sub ? ` · ${set.sub}` : ""}
          </a>
          <h1>
            LEGO {set.theme} {set.n} {set.name}
          </h1>
          <div className="best">
            {/* Country, day and our name with the price: often all an AI answer sees of the page (lib/answer-lines.ts). */}
            {v.rows.length ? <span className="best-when">{priceLabel({ region, seen: v.bestRow?.seen ?? lastSeen, stores: v.rows.length, inStock: !!v.bestRow })}</span> : null}{" "}
            {v.best ? <span className="price">{money(v.best, region)}</span> : <span className="muted">Not in stock at any store we track in {inRegion(region)}</span>}{" "}
            {v.bestRow ? <span className="muted">at {v.bestRow.store.name}</span> : null}{" "}
            {v.vsRrp != null && v.vsRrp >= 1 ? <span className="badge save">{v.vsRrp}% under RRP</span> : null}{" "}
            {v.retiringSoon ? <span className="badge retiring">Retiring soon</span> : null}
          </div>
          <CheckElsewhere region={region} n={set.n} name={set.name} placement="hero" />
          {v.rows.length ? (
            <a className="jump-prices" href="#prices">
              See all {v.rows.length} store prices ↓
            </a>
          ) : null}
          <ul className="facts">
            <li>
              <span>Set number</span>{" "}
              {set.n}
            </li>
            <li>
              <span>Theme</span>{" "}
              {set.theme}
            </li>
            <li>
              <span>Released</span>{" "}
              {set.year}
            </li>
            <li>
              <span>Pieces</span>{" "}
              {set.pieces.toLocaleString("en-US")}
            </li>
            <li>
              <span>Minifigures</span>{" "}
              {figs.length || "—"}
            </li>
            <li>
              <span>RRP ({R.short})</span>{" "}
              {v.rrp ? money(v.rrp, region) : "—"}
            </li>
            <li>
              <span>Per 100 pieces</span>{" "}
              {ppp ? money(Math.round(ppp * 100), region) : "—"}
            </li>
            <li>
              <span>Retirement</span>{" "}
              {v.retiringSoon ? "Retiring soon" : "Not announced"}
            </li>
          </ul>
          <div className="set-actions">
            <AddToCollection n={set.n} market={region} name={`${set.n} ${set.name}`} href={regionPath(region, path)} img={v.image} best={v.best} />
            <ShortlistButton n={set.n} m={region} name={set.name} />
            <ShareButton title={`LEGO ${set.n} ${set.name}`} />
          </div>
          <TrackRecent n={set.n} name={set.name} href={regionPath(region, path)} img={v.image} price={v.best ? money(v.best, region) : undefined} />
        </div>
      </div>

      <div id="promo-ctx" data-n={set.n} data-name={set.name} hidden />
      <h2 id="prices">Prices in {R.name}</h2>
      <PriceTable v={v} />

      <AlertForm n={set.n} region={region} symbol={R.symbol} best={v.best} inStock={v.inStockStores > 0} />

      <h2>Set stats</h2>
      <ul className="stat-tiles set-stats">
        <li>
          <span>Today&rsquo;s best price</span>
          <b>{v.best ? money(v.best, region) : "—"}</b>
          {v.vsRrp != null ? <em className={v.vsRrp >= 0 ? "up" : "down"}>{v.vsRrp >= 0 ? `${v.vsRrp}% under RRP` : `${-v.vsRrp}% over RRP`}</em> : null}
        </li>
        <li>
          <span>Price per piece</span>
          <b>{perPiece(st.perPiece, region)}</b>
          {st.valueRank ? <em>#{st.valueRank.rank} of {st.valueRank.of} in {set.theme}</em> : null}
        </li>
        <li>
          <span>Price per minifigure</span>
          <b>{st.perFig ? money(st.perFig, region) : "—"}</b>
          {figs.length ? <em>{figs.length} minifigure{figs.length === 1 ? "" : "s"}</em> : null}
        </li>
        <li>
          <span>Lowest price we have seen</span>
          <b>{st.low ? money(st.low.p, region) : "—"}</b>
          {st.low ? <em>on {st.low.d}</em> : <em>tracking from today</em>}
        </li>
        <li>
          <span>Highest daily low</span>
          <b>{st.high ? money(st.high.p, region) : "—"}</b>
          {st.high ? <em>on {st.high.d}</em> : null}
        </li>
        <li>
          <span>Store price spread</span>
          <b>{st.spread ? money(st.spread.save, region) : "—"}</b>
          {st.spread ? <em>between the cheapest and dearest store</em> : <em>needs 2+ stores in stock</em>}
        </li>
        <li>
          <span>Size in {set.theme}</span>
          <b>{set.pieces.toLocaleString("en-US")} pcs</b>
          {st.piecesRank ? <em>#{st.piecesRank.rank} biggest of {st.piecesRank.of}</em> : null}
        </li>
        <li>
          <span>Stores tracking it</span>
          <b>{st.listed}</b>
          <em>{v.inStockStores} in stock today</em>
        </li>
        <li>
          <span>On shelves since</span>
          <b>{set.year}</b>
          <em>{st.age ? `${st.age} year${st.age === 1 ? "" : "s"} ago` : "this year"}</em>
        </li>
        <li>
          <span>Retirement</span>
          <b>{v.retiringSoon ? "Retiring soon" : "Not announced"}</b>
          {v.retiringSoon && v.lego?.rsSince ? <em>flagged by LEGO.com since {v.lego.rsSince.slice(0, 10)}</em> : <em>LEGO publishes no dates</em>}
        </li>
      </ul>
      <p className="muted small">Our own figures from {st.days ? `${st.days} day${st.days === 1 ? "" : "s"} of` : "today's"} store prices in {R.name}. Ranks compare the {set.theme} sets we price here.</p>

      <h2>Price history and value</h2>
      <p className="muted small">
        Estimated value today: {v.best ? <b>{money(v.best, region)}</b> : "no store price today"}, the lowest in-stock new price in {R.name}. An estimate of what it costs to buy now, not a guarantee of
        what it will sell for.
      </p>
      <ul className="changes">
        {[
          ["30 days", c30],
          ["90 days", c90],
          ["12 months", c365],
        ].map(([label, c]) => {
          const ch = c as ReturnType<typeof change>;
          return (
            <li key={label as string}>
              {label as string}: {ch ? <b className={ch.pct <= 0 ? "up" : "down"}>{`${ch.pct > 0 ? "+" : ""}${ch.pct}%`}</b> : <span className="muted">not enough history</span>}
              {ch && !ch.full ? <span className="muted"> (since {ch.from})</span> : null}
            </li>
          );
        })}
      </ul>
      <PriceChart points={pts} region={region} rrp={v.rrp} />
      <PromoCard region={region} placement="set-mid" n={set.n} name={set.name} wide />

      {elsewhere.length ? (
        <>
          <h2>In other markets</h2>
          <ul className="changes">
            {elsewhere.map((x) => (
              <li key={x.region}>
                <a href={regionPath(x.region, path)}>
                  {REGION[x.region].name}: {money(x.best, x.region)}
                </a>
              </li>
            ))}
          </ul>
          <p className="muted small">Each market in its own currency, never converted.</p>
        </>
      ) : null}

      {figs.length ? (
        <>
          <h2>Minifigures in this set</h2>
          <div className="chips">
            {figs.map((f) => (
              <a key={f!.id} href={regionPath(region, `/minifig/${f!.id}`)}>
                {f!.name}
              </a>
            ))}
          </div>
        </>
      ) : null}

      <PromoCard region={region} placement="set-theme" theme={set.theme} wide />

      <h2>Questions</h2>
      <div className="faq">
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>

      {related.length ? (
        <>
          <h2>More {set.theme} sets</h2>
          <SetGrid items={related} theme={set.theme} promo="set-related" />
        </>
      ) : null}
      {v.bestRow ? (
        // Slid in only once the visitor has scrolled past the price table (owner, 2026-12-22: calmer pages).
        <BuyBarReveal anchor="#prices + .table-wrap" className="sticky-buy">
          <span>
            <b>{money(v.best, region)}</b> <span className="muted">at {v.bestRow.store.name}</span>
          </span>
          <a className="btn" href={storeUrl(v.bestRow.url)} rel="nofollow noopener" target="_blank" data-buy={v.bestRow.store.id} data-m={region} data-p={set.n} data-r="sticky">
            Go to store
          </a>
        </BuyBarReveal>
      ) : null}
    </main>
  );
}
