import { PromoCard } from "@/components/Promos";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allMinifigs, isIndexable, minifigView, pricedSets } from "@/lib/data";
import { ebaySearchUrl } from "@/lib/affiliate";
import { photoAt } from "@/lib/images";
import { inRegion, money, regionPath, type Region } from "@/lib/regions";
import { jsonLd, linkCard, regionAlternates } from "@/lib/seo";
import { FigTiles } from "@/components/FigTiles";
import { ListHead } from "@/components/list/ListHead";
import { SetGrid } from "@/components/SetCard";
import { googleRobots, listInGoogleCore } from "@/lib/google-core";
import { RegionLine } from "@/components/RegionLine";

/** Minifigures that come in a set we price in this market, the rarest (fewest sets) first. */
function figsIn(region: Region) {
  const priced = new Set(pricedSets(region).filter((v) => v.best).map((v) => v.set.n));
  return allMinifigs()
    .filter((f) => f.sets.some((n) => priced.has(n)) && !/^(minifig|torso|legs)\b/i.test(f.name))
    .sort((a, b) => a.sets.length - b.sets.length || a.name.localeCompare(b.name));
}

export function minifigsMetadata(region: Region): Metadata {
  return {
    title: { absolute: `LEGO minifigures: which sets they come in and the cheapest way to get them (${inRegion(region)})` },
    description: `LEGO minifigures from sets on sale in ${inRegion(region)}: how many sets each comes in, and the cheapest set to buy for it today.`,
    alternates: regionAlternates("/minifigures", region),
    ...googleRobots(listInGoogleCore(region, "/minifigures")),
  };
}

export function Minifigures({ region }: { region: Region }) {
  const list = figsIn(region);
  const exclusive = list.filter((f) => f.sets.length === 1).slice(0, 60);
  return (
    <main className="wrap">
      <ListHead photos={exclusive.filter((f) => f.img).slice(0, 3).map((f) => f.img!)}>
        <h1>LEGO minifigures in {inRegion(region)}</h1>
        <p className="prose muted">
          {list.length.toLocaleString("en-US")} minifigures come in sets stores sell in {inRegion(region)} today. Rarity here is how many sets a figure comes in: one set means the only way to get it new is that box.
          A figure&rsquo;s value is shown as the cheapest set that contains it, a real store price, until we have enough real sold prices for loose figures.
        </p>
        <RegionLine />
      </ListHead>
      <h2>Only in one set</h2>
      <FigTiles
        region={region}
        figs={exclusive.map((f) => {
          const c = minifigView(f.id, region)?.cheapest;
          return { id: f.id, name: f.name, img: f.img, sub: c ? `Set ${c.set.n} · ${money(c.best, region)}` : undefined };
        })}
      />
      <PromoCard region={region} placement="minifigs" wide />
    </main>
  );
}

export function minifigMetadata(id: string, region: Region): Metadata {
  const m = minifigView(id, region);
  if (!m) return {};
  const ok = m.sets.some(isIndexable);
  return {
    title: { absolute: `${m.fig.name} LEGO minifigure: sets and cheapest price (${inRegion(region)})` },
    description: `${m.fig.name} comes in ${m.fig.sets.length} LEGO set${m.fig.sets.length === 1 ? "" : "s"}. ${m.cheapest ? `The cheapest way to get it new in ${inRegion(region)} today is set ${m.cheapest.set.n} at ${money(m.cheapest.best, region)}.` : ""}`,
    alternates: regionAlternates(`/minifig/${id}`, region, (r) => !!minifigView(id, r)?.sets.some(isIndexable)),
    ...(ok ? googleRobots(listInGoogleCore(region, `/minifig/${id}`)) : { robots: { index: false, follow: true } }),
    openGraph: linkCard(m.fig.img, region, `/minifig/${id}`),
  };
}

export function MinifigPage({ id, region }: { id: string; region: Region }) {
  const m = minifigView(id, region);
  if (!m) notFound();
  const ebay = ebaySearchUrl(region, "minifigure", m.fig.name, "minifig");
  const ld = { "@context": "https://schema.org", "@type": "Product", name: `LEGO minifigure ${m.fig.name}`, sku: m.fig.id, brand: { "@type": "Brand", name: "LEGO" }, ...(m.fig.img ? { image: m.fig.img } : {}) };
  return (
    <main className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <p className="breadcrumbs">
        <a href={regionPath(region, "/")}>Home</a> / <a href={regionPath(region, "/minifigures")}>Minifigures</a> / {m.fig.name}
      </p>
      <div className="set-top">
        <div className="set-photo">{m.fig.img ? <img src={photoAt(m.fig.img, "page")} alt={m.fig.name} width={320} height={320} /> : null}</div>
        <div>
          <h1>{m.fig.name}</h1>
          <ul className="facts">
            <li>
              <span>Rarity</span>
              {m.rarity}
            </li>
            <li>
              <span>Parts</span>
              {m.fig.parts || "—"}
            </li>
            <li>
              <span>Cheapest way to get it new</span>
              {m.cheapest ? `${money(m.cheapest.best, region)} (set ${m.cheapest.set.n})` : "No set in stock"}
            </li>
          </ul>
          {ebay ? (
            <p>
              <span className="tag">Ad</span>{" "}
              <a className="pbtn ebay" href={ebay} rel="sponsored nofollow noopener" target="_blank" data-buy="ebay" data-m={region} data-p={m.fig.id} data-paid="1" data-s="minifig">
                Check on eBay for this minifigure
              </a>
            </p>
          ) : null}
          <p className="muted small">We show no loose-figure value until we have real sold prices for it; the cheapest set is a real store price today.</p>
        </div>
      </div>
      <h2>Sets with {m.fig.name}</h2>
      <SetGrid items={m.sets} />
      <PromoCard region={region} placement="minifigs" wide />
    </main>
  );
}
