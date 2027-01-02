import { PromoCard } from "@/components/Promos";
import { googleRobots, listInGoogleCore } from "@/lib/google-core";
// The stats and browse pages (owner, 2026-11-28: "more stats like brickeconomy"): every figure is computed from today's store
// prices, our own recorded daily lows and Rebrickable's catalogue. Nothing is estimated except where a page says so.
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { bandBySlug, BANDS, bigBuilds, deals, inBand, movers, mostFigs, pricedSets, retiringSoon, setsOfYear, themeStats, years, type SetView } from "@/lib/data";
import { inRegion, money, perPiece, REGION, regionPath, type Region } from "@/lib/regions";
import { photoAt } from "@/lib/images";
import { regionAlternates } from "@/lib/seo";
import { themeColor } from "@/lib/themes";
import { SetGrid } from "@/components/SetCard";
import { GridControls } from "@/components/GridControls";
import { ListHead } from "@/components/list/ListHead";
import { Pills } from "@/components/list/Pills";
import { Row } from "@/components/store/Store";
import { AnswerLine, bandLabel } from "./Lists";
import { RegionLine } from "@/components/RegionLine";

const setHref = (v: SetView) => regionPath(v.region, `/set/${v.slug}`);

// ---------- /stats ----------
export function statsMetadata(region: Region): Metadata {
  return {
    title: { absolute: `LEGO price stats for ${inRegion(region)}: discounts, price per piece and price moves by theme` },
    description: `Which LEGO themes sell furthest under RRP in ${inRegion(region)}, the cheapest themes per piece, the biggest price moves, the largest sets and the sets with the most minifigures. From real store prices, updated twice a day.`,
    alternates: regionAlternates("/stats", region, (r) => pricedSets(r).length > 50),
    ...(pricedSets(region).length > 50 ? googleRobots(listInGoogleCore(region, "/stats")) : { robots: { index: false, follow: true } }),
  };
}

export function Stats({ region }: { region: Region }) {
  const R = REGION[region];
  const all = pricedSets(region);
  const live = all.filter((v) => v.best);
  const ts = themeStats(region).filter((t) => t.inStock >= 3);
  const m30 = movers(region, 30);
  const m7 = movers(region, 7);
  const mv = m30.up.length || m30.down.length ? m30 : m7;
  const mvLabel = m30.up.length || m30.down.length ? "30 days" : "7 days";
  const offs = live.filter((v) => v.vsRrp != null);
  const under = offs.filter((v) => v.vsRrp! > 0).length;
  const priciest = [...live].sort((a, b) => b.best! - a.best!).slice(0, 10);
  return (
    <main className="wrap">
      <p className="breadcrumbs">
        <a href={regionPath(region, "/")}>Home</a> / Stats
      </p>
      <h1>LEGO market stats for {inRegion(region)}</h1>
      <RegionLine />
      <p className="muted prose">
        Today&rsquo;s numbers from every store we track in {inRegion(region)}, in {R.currency}. A &ldquo;typical&rdquo; figure is the median: half the sets are above it, half below.
      </p>
      <ul className="stat-tiles">
        <li>
          <span>Sets in stock today</span>
          <b>{live.length.toLocaleString("en-US")}</b>
        </li>
        <li>
          <span>Selling under RRP</span>
          <b>{offs.length ? `${Math.round((under / offs.length) * 100)}%` : "—"}</b>
        </li>
        <li>
          <span>Retiring soon</span>
          <b>{retiringSoon(region).length}</b>
        </li>
        <li>
          <span>Biggest discount</span>
          <b>{deals(region)[0]?.vsRrp != null ? `${deals(region)[0].vsRrp}%` : "—"}</b>
        </li>
      </ul>

      <h2 id="themes">Themes compared</h2>
      <div className="table-wrap">
        <table className="price-table stats-table">
          <thead>
            <tr>
              <th scope="col">Theme</th>
              <th scope="col">In stock</th>
              <th scope="col">Typical discount</th>
              <th scope="col">Typical per piece</th>
              <th scope="col">Retiring soon</th>
              <th scope="col">Cheapest set</th>
            </tr>
          </thead>
          <tbody>
            {ts.map((t) => (
              <tr key={t.slug}>
                <td>
                  <span className="theme-dot" style={{ background: themeColor(t.theme) }} aria-hidden="true" />
                  <a href={regionPath(region, `/themes/${t.slug}`)}>{t.theme}</a>
                </td>
                <td className="num">{t.inStock}</td>
                <td className="num">{t.medianOff != null ? `${t.medianOff}%` : "—"}</td>
                <td className="num">{perPiece(t.medianPpp, region)}</td>
                <td className="num">{t.retiring || "—"}</td>
                <td>{t.cheapest ? <a href={setHref(t.cheapest)}>{money(t.cheapest.best, region)}</a> : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">Typical per piece leaves out sets under 50 pieces and themes where pieces are tiles or big bricks (DOTS, Art, Minifigures, Duplo).</p>

      <h2 id="movers">Biggest price moves ({mvLabel})</h2>
      {mv.up.length || mv.down.length ? (
        <div className="movers">
          <MoverList title="Prices dropped" items={mv.down} region={region} />
          <MoverList title="Prices rose" items={mv.up} region={region} />
        </div>
      ) : (
        <p className="muted">We started recording daily lows in {inRegion(region)} recently. Price moves show here once we have a week of history.</p>
      )}

      <Row id="big" kicker="2,000+ pieces" title="Biggest sets in stock" items={bigBuilds(region).slice(0, 12)} />
      <Row id="figs" kicker="Minifigure count" title="Most minifigures in one box" items={mostFigs(region).slice(0, 12)} />
      <Row id="priciest" kicker="Top shelf" title="Most expensive sets in stock" items={priciest} />
      <p className="muted small">
        Prices are each store&rsquo;s own, never converted. A set&rsquo;s value here is what it costs to buy new today, not a guess at what it will be worth.
      </p>
      <PromoCard region={region} placement="more" wide />
    </main>
  );
}

function MoverList({ title, items, region }: { title: string; items: { v: SetView; pct: number }[]; region: Region }) {
  return (
    <div className="card pad">
      <h3 className="h3">{title}</h3>
      {items.length ? (
        <ol className="mover-list">
          {items.map(({ v, pct }) => (
            <li key={v.set.n}>
              <a href={setHref(v)}>
                {v.set.n} {v.set.name}
              </a>
              <span className={pct < 0 ? "up" : "down"}>
                {pct > 0 ? "+" : ""}
                {pct}%
              </span>
              <span className="muted">{money(v.best, region)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="muted">None big enough to list.</p>
      )}
    </div>
  );
}

// ---------- /years and /years/<year> ----------
export function yearsMetadata(region: Region): Metadata {
  return {
    title: { absolute: `LEGO sets by year: prices in ${inRegion(region)}` },
    description: `LEGO sets by release year with today's lowest prices in ${inRegion(region)}.`,
    alternates: regionAlternates("/years", region, (r) => years(r).length > 0),
    ...googleRobots(listInGoogleCore(region, "/years")),
  };
}

export function Years({ region }: { region: Region }) {
  // Each year by the photo of its set the most stores have.
  const list = years(region).map((y) => {
    const cover = setsOfYear(region, y.year).filter((v) => v.image).sort((a, b) => b.inStockStores - a.inStockStores)[0];
    return { ...y, photo: cover?.image, theme: cover?.set.theme ?? "" };
  });
  const covers = list.filter((y) => y.photo);
  return (
    <main className="wrap">
      <p className="breadcrumbs">
        <a href={regionPath(region, "/")}>Home</a> / Years
      </p>
      <ListHead photos={covers.slice(0, 3).map((y) => y.photo!)}>
        <h1>LEGO sets by year in {inRegion(region)}</h1>
        <RegionLine />
      </ListHead>
      <div className="line-up">
        {list.map((y) => (
          <a key={y.year} href={regionPath(region, `/years/${y.year}`)} className="line-card" style={{ ["--tc" as string]: themeColor(y.theme) }}>
            <span className="line-img">{y.photo ? <img src={photoAt(y.photo, "tile")} alt="" width={88} height={88} loading="lazy" decoding="async" /> : null}</span>
            <span className="line-words">
              <b>{y.year}</b>
              <span>{y.count} sets</span>
            </span>
          </a>
        ))}
      </div>
      <PromoCard region={region} placement="more" wide />
    </main>
  );
}

const yearOk = (y: string) => (/^(19[5-9]\d|20\d\d)$/.test(y) ? Number(y) : null);

export function yearMetadata(y: string, region: Region): Metadata {
  const year = yearOk(y);
  if (!year) return {};
  const list = setsOfYear(region, year);
  const ok = list.filter((v) => v.inStockStores >= 2).length >= 4;
  return {
    title: { absolute: `LEGO sets from ${year}: lowest prices in ${inRegion(region)}` },
    description: `${list.length} LEGO sets released in ${year} priced at stores in ${inRegion(region)}, with RRP, discounts and sets retiring soon.`,
    alternates: regionAlternates(`/years/${year}`, region, (r) => setsOfYear(r, year).filter((v) => v.inStockStores >= 2).length >= 4),
    ...(ok ? googleRobots(listInGoogleCore(region, `/years/${year}`)) : { robots: { index: false, follow: true } }),
  };
}

export function YearPage({ y, region }: { y: string; region: Region }) {
  const year = yearOk(y);
  if (!year) notFound();
  const list = setsOfYear(region, year);
  // A year this market has no set of (another market's page or a guessed address): the market's own years, never a dead end.
  if (!list.length) redirect(regionPath(region, "/years"));
  return (
    <main className="wrap">
      <p className="breadcrumbs">
        <a href={regionPath(region, "/")}>Home</a> / <a href={regionPath(region, "/years")}>Years</a> / {year}
      </p>
      <ListHead sets={list}>
        <h1>
          LEGO sets from {year} in {inRegion(region)}
        </h1>
        <AnswerLine region={region} list={list} />
        <p className="muted">
          {list.length} sets priced · {list.filter((v) => v.best).length} in stock · {list.filter((v) => v.retiringSoon).length} retiring soon
        </p>
        <RegionLine />
      </ListHead>
      <Pills label="Other years" links={years(region).map((x) => ({ href: regionPath(region, `/years/${x.year}`), label: String(x.year), n: x.count, here: x.year === year }))} />
      <div className="deck-list">
        <GridControls themes={[...new Set(list.map((v) => v.set.theme))].sort()} symbol={REGION[region].symbol} />
        <SetGrid items={list.slice(0, 300)} controls />
      </div>
      <PromoCard region={region} placement="more" wide />
    </main>
  );
}

// ---------- /price/<band> ----------
export function bandMetadata(slug: string, region: Region): Metadata {
  const b = bandBySlug(slug);
  if (!b) return {};
  const list = inBand(region, b);
  return {
    title: { absolute: `LEGO sets ${bandLabel(b, region).replace(/^Under/, "under")} in ${inRegion(region)}: today's lowest prices` },
    description: `${list.length} sealed LEGO sets you can buy for ${bandLabel(b, region).replace(/^Under/, "under")} in ${inRegion(region)} today, biggest discounts first.`,
    alternates: regionAlternates(`/price/${slug}`, region, (r) => inBand(r, b).length >= 4),
    ...(list.length >= 4 ? googleRobots(listInGoogleCore(region, `/price/${slug}`)) : { robots: { index: false, follow: true } }),
  };
}

export function BandPage({ slug, region }: { slug: string; region: Region }) {
  const b = bandBySlug(slug);
  if (!b) notFound();
  const list = inBand(region, b);
  return (
    <main className="wrap">
      <p className="breadcrumbs">
        <a href={regionPath(region, "/")}>Home</a> / Shop by price / {bandLabel(b, region)}
      </p>
      <ListHead sets={list}>
        <h1>
          LEGO sets {bandLabel(b, region).replace(/^Under/, "under")} in {inRegion(region)}
        </h1>
        <AnswerLine region={region} list={list} />
        <p className="muted">{list.length} sets in stock at this price today, biggest discount first.</p>
        <RegionLine />
      </ListHead>
      <Pills label="Other prices" links={BANDS.map((x) => ({ href: regionPath(region, `/price/${x.slug}`), label: bandLabel(x, region), n: inBand(region, x).length, here: x.slug === slug }))} />
      <div className="deck-list">
        <GridControls themes={[...new Set(list.map((v) => v.set.theme))].sort()} />
        <SetGrid items={list.slice(0, 300)} controls />
      </div>
      <PromoCard region={region} placement="more" wide />
    </main>
  );
}
