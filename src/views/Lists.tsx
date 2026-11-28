import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allSets, bestValue, deals, isIndexable, meta, pricedSets, prices, retiringSoon, themeBySlug, themes } from "@/lib/data";
import { money, REGION, regionPath, type Region } from "@/lib/regions";
import { jsonLd, regionAlternates } from "@/lib/seo";
import { DEAL_THEMES, themeSlug } from "@/lib/themes";
import { SetGrid } from "@/components/SetCard";
import { SITE } from "@/site.config";
import { inRegion } from "./SetPage";

const has = (fn: (r: Region) => number) => (r: Region) => fn(r) > 0;

// ---------- home ----------
export function homeMetadata(region: Region): Metadata {
  return {
    title: { absolute: `${SITE.name}: compare LEGO set prices in ${inRegion(region)}` },
    description: `Today's lowest prices for sealed LEGO sets at ${Object.keys(prices(region).stores).length} stores in ${inRegion(region)}, LEGO sets retiring soon, the biggest discounts under RRP, price history and your collection's value.`,
    alternates: regionAlternates("/", region, has((r) => pricedSets(r).length)),
  };
}

export function Home({ region }: { region: Region }) {
  const R = REGION[region];
  const sets = pricedSets(region);
  const live = sets.filter((v) => v.best);
  const retiring = retiringSoon(region).slice(0, 8);
  const top = deals(region).slice(0, 8);
  const value = bestValue(region).slice(0, 8);
  const fresh = live
    .filter((v) => v.isNew || v.set.year >= new Date().getFullYear())
    .sort((a, b) => b.inStockStores - a.inStockStores)
    .slice(0, 8);
  const most = [...live].sort((a, b) => b.inStockStores - a.inStockStores || (b.rrp ?? 0) - (a.rrp ?? 0)).slice(0, 8);
  const t = themes(region).slice(0, 16);
  const stores = Object.keys(prices(region).stores).length;
  const updated = prices(region).updatedAt;
  const ld = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: `${SITE.url}${regionPath(region, "/")}`,
    potentialAction: { "@type": "SearchAction", target: `${SITE.url}${regionPath(region, "/search")}?q={q}`, "query-input": "required name=q" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <section className="hero">
        <div className="wrap">
          <h1>Sealed LEGO sets for less, in {inRegion(region)}</h1>
          <p>
            Every store we track, side by side, in {R.currency}. Find the cheapest price for any set, see which sets LEGO is retiring soon, and know what your collection is worth today.
          </p>
          <form className="search-box" action={regionPath(region, "/search")} method="get" role="search">
            <label className="sr-only" htmlFor="home-q">
              Search by set number, name or theme
            </label>
            <input id="home-q" name="q" placeholder="Set number, name or theme, e.g. 75192 or Titanic" autoComplete="off" />
            <button className="btn" type="submit">
              Search
            </button>
          </form>
          <div className="stat-row">
            <div className="stat">
              <span>Sets priced today</span>
              <b>{live.length.toLocaleString("en-US")}</b>
            </div>
            <div className="stat">
              <span>Stores in {R.short}</span>
              <b>{stores}</b>
            </div>
            <div className="stat">
              <span>Retiring soon</span>
              <b>{retiringSoon(region).length}</b>
            </div>
            <div className="stat">
              <span>Sets in the catalogue</span>
              <b>{allSets().length.toLocaleString("en-US")}</b>
            </div>
          </div>
          {updated ? <p className="small">Prices updated {updated.slice(0, 16).replace("T", " ")} UTC.</p> : null}
        </div>
      </section>
      <main className="wrap">
        <Section title="Retiring soon" href={regionPath(region, "/retiring-soon")} items={retiring} empty={`LEGO.com has no "Retiring soon" sets we can read for ${inRegion(region)} yet.`} />
        <Section title="Biggest discounts under RRP" href={regionPath(region, "/deals")} items={top} empty="No set is 5% or more under LEGO's RRP today." />
        <Section title="Best value: lowest price per piece" href={regionPath(region, "/deals#value")} items={value} />
        <Section title="New this year" items={fresh} />
        <Section title="Stocked by the most stores" items={most} />
        <h2>Shop by theme</h2>
        <div className="chips">
          {t.map((x) => (
            <a key={x.slug} href={regionPath(region, `/themes/${x.slug}`)}>
              {x.theme} <span className="muted">{x.count}</span>
            </a>
          ))}
          <a href={regionPath(region, "/themes")}>All themes</a>
        </div>
        <h2>How BrickCompare works</h2>
        <div className="prose">
          <p>
            We read the LEGO shelves of {stores} stores in {inRegion(region)}
            {R.legoLocale ? " and LEGO.com itself" : ""} up to twice a day and match each listing to one set by its LEGO set number, nothing else. Prices are the store&rsquo;s own, in {R.currency}, with the time we read
            them. A price far from LEGO&rsquo;s RRP is left out rather than guessed at.
          </p>
          <p>
            <a href="/methodology">How we compare</a> · <a href="/collection">Track your collection</a> · <a href={regionPath(region, "/minifigures")}>Minifigures</a>
          </p>
        </div>
      </main>
    </>
  );
}

function Section({ title, href, items, empty }: { title: string; href?: string; items: ReturnType<typeof pricedSets>; empty?: string }) {
  if (!items.length && !empty) return null;
  return (
    <section>
      <div className="section-head">
        <h2>{title}</h2>
        {href ? <a href={href}>See all</a> : null}
      </div>
      {items.length ? <SetGrid items={items} /> : <p className="muted">{empty}</p>}
    </section>
  );
}

// ---------- retiring soon ----------
export function retiringMetadata(region: Region): Metadata {
  const n = retiringSoon(region).length;
  return {
    title: { absolute: `LEGO sets retiring soon in ${inRegion(region)}: ${n} sets and their lowest prices` },
    description: `Every LEGO set LEGO.com marks "Retiring soon" in ${inRegion(region)}, with today's lowest price at ${Object.keys(prices(region).stores).length} stores and LEGO's RRP. Updated twice a day.`,
    alternates: regionAlternates("/retiring-soon", region, has((r) => retiringSoon(r).length)),
    robots: n ? undefined : { index: false, follow: true },
  };
}

export function RetiringSoon({ region }: { region: Region }) {
  const list = retiringSoon(region);
  return (
    <main className="wrap">
      <h1>LEGO sets retiring soon in {inRegion(region)}</h1>
      <p className="prose muted">
        Sets LEGO.com marks &ldquo;Retiring soon&rdquo; in {inRegion(region)}, the ones it has flagged longest first (LEGO does not publish exact dates). Each with today&rsquo;s lowest in-stock price across the
        stores we track and LEGO&rsquo;s RRP. Retired sets often rise in price once stores sell out, but that is never guaranteed.
      </p>
      <SetGrid items={list} ranked />
    </main>
  );
}

// ---------- deals ----------
export function dealsMetadata(region: Region): Metadata {
  return {
    title: { absolute: `Best LEGO deals in ${inRegion(region)} today: biggest discounts under RRP` },
    description: `LEGO sets selling furthest under LEGO's RRP in ${inRegion(region)} today, the best value per piece, and the best deal in Star Wars, Marvel, Ninjago, Icons, Ideas, Harry Potter, Technic and City.`,
    alternates: regionAlternates("/deals", region, has((r) => deals(r).length)),
    robots: deals(region).length ? undefined : { index: false, follow: true },
  };
}

export function Deals({ region }: { region: Region }) {
  return (
    <main className="wrap">
      <h1>Best LEGO deals in {inRegion(region)}</h1>
      <p className="prose muted">Real store prices against LEGO&rsquo;s own RRP in {REGION[region].currency}. A set shows here when it is in stock at 5% or more under RRP.</p>
      <h2>Biggest discounts</h2>
      <SetGrid items={deals(region).slice(0, 24)} ranked />
      <h2 id="value">Best value per piece (300+ pieces)</h2>
      <SetGrid items={bestValue(region).slice(0, 12)} ranked />
      {DEAL_THEMES.map((th) => {
        const d = deals(region, th).slice(0, 4);
        if (!d.length) return null;
        return (
          <section key={th}>
            <div className="section-head">
              <h2>Best {th} deals</h2>
              <a href={regionPath(region, `/themes/${themeSlug(th)}`)}>All {th}</a>
            </div>
            <SetGrid items={d} />
          </section>
        );
      })}
    </main>
  );
}

// ---------- themes ----------
export function themesMetadata(region: Region): Metadata {
  return {
    title: { absolute: `LEGO themes: compare prices by theme in ${inRegion(region)}` },
    description: `Every LEGO theme with sets in stock in ${inRegion(region)}, from Star Wars to Technic, with the number of sets we price.`,
    alternates: regionAlternates("/themes", region, has((r) => themes(r).length)),
  };
}

export function Themes({ region }: { region: Region }) {
  return (
    <main className="wrap">
      <h1>LEGO themes in {inRegion(region)}</h1>
      <div className="chips">
        {themes(region).map((x) => (
          <a key={x.slug} href={regionPath(region, `/themes/${x.slug}`)}>
            {x.theme} <span className="muted">{x.count}</span>
          </a>
        ))}
      </div>
    </main>
  );
}

function themeSets(slug: string, region: Region) {
  const theme = themeBySlug(slug);
  if (!theme) return null;
  const list = pricedSets(region)
    .filter((v) => v.set.theme === theme)
    .sort((a, b) => Number(!!b.best) - Number(!!a.best) || b.set.year - a.set.year || (b.rrp ?? 0) - (a.rrp ?? 0));
  return { theme, list };
}

export function themeMetadata(slug: string, region: Region): Metadata {
  const t = themeSets(slug, region);
  if (!t) return {};
  const ok = t.list.filter(isIndexable).length >= 2;
  return {
    title: { absolute: `LEGO ${t.theme} sets: lowest prices in ${inRegion(region)}` },
    description: `${t.list.length} LEGO ${t.theme} sets priced at stores in ${inRegion(region)} today, with RRP, discounts and sets retiring soon.`,
    alternates: regionAlternates(`/themes/${slug}`, region, (r) => (themeSets(slug, r)?.list.filter(isIndexable).length ?? 0) >= 2),
    robots: ok ? undefined : { index: false, follow: true },
  };
}

export function ThemePage({ slug, region }: { slug: string; region: Region }) {
  const t = themeSets(slug, region);
  if (!t) notFound();
  const ret = t.list.filter((v) => v.retiringSoon);
  const d = deals(region, t.theme).slice(0, 4);
  return (
    <main className="wrap">
      <p className="breadcrumbs">
        <a href={regionPath(region, "/")}>Home</a> / <a href={regionPath(region, "/themes")}>Themes</a> / {t.theme}
      </p>
      <h1>LEGO {t.theme} sets in {inRegion(region)}</h1>
      <p className="muted">
        {t.list.length} sets priced · {ret.length} retiring soon · cheapest in stock{" "}
        {(() => {
          const c = t.list.filter((v) => v.best).sort((a, b) => a.best! - b.best!)[0];
          return c ? money(c.best, region) : "—";
        })()}
      </p>
      {d.length ? (
        <>
          <h2>Best {t.theme} deals</h2>
          <SetGrid items={d} />
        </>
      ) : null}
      {ret.length ? (
        <>
          <h2>{t.theme} sets retiring soon</h2>
          <SetGrid items={ret} />
        </>
      ) : null}
      <h2>{t.list.length > 120 ? `The newest 120 of ${t.list.length} ${t.theme} sets we price` : `Every ${t.theme} set we price`}</h2>
      <SetGrid items={t.list.slice(0, 120)} />
      {t.list.length > 120 ? <p className="muted"><a href={regionPath(region, "/search")}>Search</a> for any other {t.theme} set by number or name.</p> : null}
    </main>
  );
}

export const lastUpdated = () => meta().updatedAt ?? "";
