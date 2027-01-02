import { DayBar } from "@/components/plans/DayBar";
import { PremiumLine } from "@/components/plans/PremiumLine";
import { HomeStory } from "@/components/home/HomeStory";
import { SearchTries } from "@/components/home/SearchTries";
import { HomeSearch } from "@/components/HomeSearch";
import { PromoCard } from "@/components/Promos";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allSets, BANDS, bestValue, bigBuilds, comingSoon, deals, inBand, isIndexable, meta, mostFigs, mostStocked, pricedSets, prices, retiringSoon, themeBySlug, themes, themeStats, type Band, type SetView } from "@/lib/data";
import { inRegion, money, perPiece, REGION, regionPath, type Region } from "@/lib/regions";
import { photoAt } from "@/lib/images";
import { jsonLd, linkCard, regionAlternates } from "@/lib/seo";
import { DEAL_THEMES, themeColor, themeSlug } from "@/lib/themes";
import { SetGrid } from "@/components/SetCard";
import { FeatureBanner, HeroHand, ICONS, Row, ShopTiles, StoreHero } from "@/components/store/Store";
import { RecentStrip } from "@/components/Recent";
import { GridControls } from "@/components/GridControls";
import { ListHead } from "@/components/list/ListHead";
import { BrickArt, Pills } from "@/components/list/Pills";
import { SITE } from "@/site.config";
import { GuidesRow } from "./Guides";
import { retiringLine } from "@/lib/answer-lines";
import { homeAnswer, listAnswer } from "@/lib/list-answer";
import { googleRobots, listInGoogleCore } from "@/lib/google-core";
import { RegionStrip } from "@/components/RegionStrip";
import { RegionLine } from "@/components/RegionLine";

const has = (fn: (r: Region) => number) => (r: Region) => fn(r) > 0;

/** A list's answer in words, right under its heading (lib/list-answer.ts). */
export function AnswerLine({ region, list }: { region: Region; list: readonly SetView[] }) {
  const line = listAnswer(region, list);
  if (!line) return null;
  const stores = Object.keys(prices(region).stores).length;
  return (
    <p className="prose">
      {line}
      {stores > 1 ? ` ${SITE.name} compares ${stores} stores.` : ""}
    </p>
  );
}

// ---------- home ----------
export function homeMetadata(region: Region): Metadata {
  return {
    title: { absolute: `${SITE.name}: compare LEGO set prices in ${inRegion(region)}` },
    description: `Today's lowest prices for sealed LEGO sets at ${Object.keys(prices(region).stores).length} stores in ${inRegion(region)}, LEGO sets retiring soon, the biggest discounts under RRP, price history and your collection's value.`,
    alternates: regionAlternates("/", region, has((r) => pricedSets(r).length)),
    ...googleRobots(listInGoogleCore(region, "/")),
  };
}

export function Home({ region }: { region: Region }) {
  const R = REGION[region];
  const p = REGION[region].prefix;
  const sets = pricedSets(region);
  const live = sets.filter((v) => v.best);
  const retiringAll = retiringSoon(region);
  const top = deals(region);
  const value = bestValue(region).slice(0, 12);
  const yearNow = new Date().getUTCFullYear();
  const fresh = live
    .filter((v) => v.isNew || v.set.year >= yearNow)
    .sort((a, b) => b.inStockStores - a.inStockStores)
    .slice(0, 12);
  const soon = comingSoon(region).slice(0, 12);
  const most = mostStocked(region);
  const pocket = inBand(region, BANDS[0]).filter((v) => v.inStockStores >= 1).slice(0, 12);
  const big = bigBuilds(region).slice(0, 12);
  const figsRow = mostFigs(region).slice(0, 12);
  const tiles = themeStats(region).filter((t) => t.image && t.inStock >= 3).slice(0, 12);
  const stores = Object.keys(prices(region).stores).length;
  const updated = prices(region).updatedAt;
  // GEO (Bill, 18 Dec 2026): the site as one named entity (Organization with a logo, the same name as og:site_name), and the
  // WebSite it publishes, so answer engines attribute what they quote to BrickCompare.
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE.url}/#org`,
        name: SITE.name,
        url: SITE.url,
        logo: `${SITE.url}/apple-icon.png`,
        contactPoint: { "@type": "ContactPoint", contactType: "customer support", url: `${SITE.url}/contact` },
      },
      {
        "@type": "WebSite",
        name: SITE.name,
        url: `${SITE.url}${regionPath(region, "/")}`,
        publisher: { "@id": `${SITE.url}/#org` },
        potentialAction: { "@type": "SearchAction", target: `${SITE.url}${regionPath(region, "/search")}?q={q}`, "query-input": "required name=q" },
      },
    ],
  };
  return (
    <main className="wrap home">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <StoreHero
        hand={<HeroHand items={top.length >= 5 ? top : most} />}
        ways={
          <ShopTiles
            tiles={[
              { href: regionPath(region, "/deals"), title: "Deals", line: top.length ? `${top.length} sets under RRP` : "Sets under RRP", icon: ICONS.tag },
              { href: regionPath(region, "/retiring-soon"), title: "Retiring soon", line: retiringAll.length ? `${retiringAll.length} leaving LEGO.com` : "Leaving LEGO.com", icon: ICONS.hourglass },
              { href: regionPath(region, `/price/${BANDS[0].slug}`), title: `Under ${R.symbol}25`, line: "Gifts and first sets", icon: ICONS.coin },
              { href: regionPath(region, `/years/${yearNow}`), title: `New in ${yearNow}`, line: "Just released", icon: ICONS.star },
              { href: regionPath(region, "/stats#big"), title: "Big builds", line: "2,000+ pieces", icon: ICONS.layers },
              { href: regionPath(region, "/minifigures"), title: "Minifigures", line: "Cheapest set with each", icon: ICONS.person },
            ]}
          />
        }
      >
        <p className="hero-pill">Sealed LEGO price comparison · {R.name}</p>
        <h1 className="hero-h1 hero-h1-long">
          Find the <span className="show-ink">cheapest</span> LEGO sets in {inRegion(region)}
        </h1>
        <p className="hero-sub">
          {homeAnswer(region)}
          {stores > 1 ? ` ${SITE.name} puts ${stores} stores side by side${R.legoLocale ? ", LEGO.com included" : ""}.` : ""}
        </p>
        <div className="home-ask">
          <HomeSearch market={region} prefix={p} symbol={R.symbol} />
          <SearchTries words={["Millennium Falcon", "Titanic", "Hogwarts", "75192"]} />
        </div>
        {/* The region row, phones only (owner, 2027-01-01): one line under the search, globals.css `region-strip`. */}
        <RegionStrip region={region} />
        <p className="hero-meta">
          <span>
            <b>{live.length.toLocaleString("en-US")}</b> sets priced today
          </span>
          {top.length ? (
            <span>
              <b>{top.length}</b> under RRP
            </span>
          ) : null}
          {retiringAll.length ? (
            <span>
              <b>{retiringAll.length}</b> retiring soon
            </span>
          ) : null}
          <span>{allSets().length.toLocaleString("en-US")} sets in the catalogue</span>
          {updated ? <span>Updated {updated.slice(0, 16).replace("T", " ")} UTC</span> : null}
        </p>
      </StoreHero>

      {/* A free day of Premium for coming back (owner, 2026-12-30; components/plans/DayBar.tsx): one slim row, as tall in every state. */}
      <DayBar place="home" className="pl-daily-home pl-daily-gap" />
      <RecentStrip prefix={p} />
      <Row id="r-retiring" kicker="Leaving LEGO.com" title="Retiring soon" href={regionPath(region, "/retiring-soon")} items={retiringAll.slice(0, 12)} />
      {/* Guides right after the first product row, on phones too (owner, 2026-12-20). */}
      <GuidesRow us={region === "US"} />
      <div className="feature-grid">
        <FeatureBanner href={regionPath(region, "/stats")} tone="ink" kicker="LEGO market stats" title="Which theme is cheapest?" line="Discounts, price per piece and record lows for every theme." cta="See the stats" images={[]} />
        <FeatureBanner href="/collection" tone="peach" kicker="Free" title="What is your collection worth?" line="Add your sets and watch their value at today's prices." cta="Start a collection" images={[]} />
      </div>
      <Row id="r-deals" kicker="Under RRP today" title="Biggest discounts" href={regionPath(region, "/deals")} items={top.slice(0, 12)} />
      <PromoCard region={region} placement="home-1" wide />
      <Row id="r-pocket" kicker="Pocket money" title={`Great sets under ${R.symbol}25`} href={regionPath(region, `/price/${BANDS[0].slug}`)} items={pocket} />
      <Row id="r-new" kicker={`New in ${yearNow}`} title="New sets" href={regionPath(region, `/years/${yearNow}`)} items={fresh} />
      <Row id="r-soon" kicker="Announced" title="Coming soon to LEGO.com" href={regionPath(region, `/years/${yearNow + 1}`)} items={soon} />
      <Row id="r-value" kicker="Most bricks for your money" title="Best value per piece" href={regionPath(region, "/deals#value")} items={value} />
      <PromoCard region={region} placement="home-2" theme="Star Wars" wide />

      {tiles.length ? (
        <section className="store-row" aria-labelledby="r-themes">
          <div className="store-row-head">
            <div>
              <p className="store-row-kicker">Pick your world</p>
              <h2 id="r-themes" className="store-row-title">
                Shop by theme
              </h2>
            </div>
            <a href={regionPath(region, "/themes")} className="store-row-all">
              All themes <span aria-hidden="true">→</span>
            </a>
          </div>
          <div className="theme-tiles">
            {tiles.map((t) => (
              <a key={t.slug} href={regionPath(region, `/themes/${t.slug}`)} className="theme-tile" style={{ ["--tc" as string]: themeColor(t.theme) }}>
                <span className="theme-tile-img">
                  <img src={photoAt(t.image!, "tile")} alt="" width={160} height={120} loading="lazy" decoding="async" />
                </span>
                <span className="theme-tile-name">{t.theme}</span>
                <span className="theme-tile-sub">
                  {t.inStock} in stock{t.medianOff != null && t.medianOff > 0 ? ` · typically ${t.medianOff}% off` : ""}
                </span>
              </a>
            ))}
          </div>
        </section>
      ) : null}

      <Row id="r-big" kicker="2,000+ pieces" title="Big builds" href={regionPath(region, "/stats#big")} items={big} />
      <Row id="r-figs" kicker="Most minifigures" title="Packed with minifigures" href={regionPath(region, "/stats#figs")} items={figsRow} />
      <PromoCard region={region} placement="home-3" theme="Technic" wide />
      <Row id="r-most" kicker="Easy to find" title="Stocked by the most stores" items={most.slice(0, 12)} />

      <section className="store-row" aria-labelledby="r-price">
        <div className="store-row-head">
          <div>
            <p className="store-row-kicker">Any budget</p>
            <h2 id="r-price" className="store-row-title">
              Shop by price
            </h2>
          </div>
        </div>
        <div className="price-bands">
          {BANDS.map((b) => (
            <a key={b.slug} href={regionPath(region, `/price/${b.slug}`)}>
              <b>{bandLabel(b, region)}</b>
              <span>{inBand(region, b).length} sets</span>
            </a>
          ))}
        </div>
      </section>

      {/* What the site does, shown while the page scrolls: after the ads, the prices and the guides, which stay the page's
          main focus (owner, 2026-12-29). */}
      <HomeStory region={region} />

      <section className="how card pad">
        <h2>How BrickCompare works</h2>
        <ol className="how-steps">
          <li>
            <b>We check the stores.</b> {stores} shops{R.legoLocale ? " and LEGO.com" : ""} in {inRegion(region)}, up to twice a day.
          </li>
          <li>
            <b>We match by set number.</b> Only the real set, sealed and new. Nothing used, nothing guessed.
          </li>
          <li>
            <b>You pick the store.</b> Cheapest first, in {R.currency}, with the time we checked.
          </li>
        </ol>
        <p className="small muted">
          <a href="/methodology">How we compare</a> · <a href="/collection">Track your collection</a> · <a href={regionPath(region, "/minifigures")}>Minifigures</a> · <a href={regionPath(region, "/years")}>Sets by year</a>
        </p>
      </section>
    </main>
  );
}

export function bandLabel(b: Band, region: Region): string {
  const s = REGION[region].symbol;
  return b.hi === Infinity ? `${s}${b.lo / 100} and up` : b.lo === 0 ? `Under ${s}${b.hi / 100}` : `${s}${b.lo / 100} to ${s}${b.hi / 100}`;
}

// ---------- retiring soon ----------
export function retiringMetadata(region: Region): Metadata {
  const n = retiringSoon(region).length;
  return {
    title: { absolute: `LEGO sets retiring soon in ${inRegion(region)} (${monthYear()}): ${n} sets leaving LEGO.com, lowest prices` },
    description: `Every LEGO set LEGO.com marks "Retiring soon" in ${inRegion(region)}: ${n} sets, the longest-flagged first, with today's lowest price at ${Object.keys(prices(region).stores).length} stores and LEGO's RRP. Which LEGO sets retire in 2027? Updated twice a day.`,
    alternates: regionAlternates("/retiring-soon", region, has((r) => retiringSoon(r).length)),
    ...(n ? googleRobots(listInGoogleCore(region, "/retiring-soon")) : { robots: { index: false, follow: true } }),
  };
}

/** "December 2026" from the data's own update time (never the request), so the title says how fresh the list is. */
function monthYear(): string {
  const d = new Date(meta().updatedAt || Date.now());
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

/** Questions people search about retiring sets, answered only with what we know (LEGO publishes no dates). */
function retiringFaq(region: Region, n: number, underRrp: number) {
  return [
    {
      q: "Which LEGO sets are retiring in 2027?",
      a: `LEGO does not publish a list or exact dates. The ${n} sets on this page are the ones LEGO.com marks "Retiring soon" in ${inRegion(region)} today; we add a set the day LEGO flags it, and the ones flagged longest come first.`,
    },
    {
      q: "What does \u201cRetiring soon\u201d mean on LEGO.com?",
      a: "LEGO is selling its last stock of the set. Once LEGO.com stops selling it, other stores usually keep it until their own stock runs out.",
    },
    {
      q: "Where is a retiring LEGO set cheapest?",
      a: `Each set below shows today's lowest in-stock price across the stores we track, next to LEGO's RRP. ${underRrp} of the ${n} are in stock under RRP somewhere right now.`,
    },
    {
      q: "Do retired LEGO sets go up in value?",
      a: "Many do once stores sell out, but it is never guaranteed, and we do not forecast prices.",
    },
  ];
}

export function RetiringSoon({ region }: { region: Region }) {
  const list = retiringSoon(region);
  const underRrp = list.filter((v) => v.best && (v.vsRrp ?? 0) > 0).length;
  const faq = retiringFaq(region, list.length, underRrp);
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <main className="wrap">
      <ListHead sets={list}>
        <h1>LEGO sets retiring soon in {inRegion(region)}</h1>
        {list.length ? <p className="prose">{retiringLine(region, { seen: prices(region).updatedAt, sets: list.length, underRrp })}</p> : null}
        <p className="prose muted">
          The ones flagged longest come first; LEGO does not publish exact dates.
        </p>
        <RegionLine />
      </ListHead>
      <div className="deck-list">
        <GridControls themes={[...new Set(list.map((v) => v.set.theme))].sort()} symbol={REGION[region].symbol} allRetiring />
        <SetGrid items={list} ranked controls />
      </div>
      <section className="prose">
        <h2>Retiring LEGO sets: questions</h2>
        {faq.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </main>
  );
}

// ---------- deals ----------
export function dealsMetadata(region: Region): Metadata {
  return {
    title: { absolute: `Best LEGO deals in ${inRegion(region)} today: biggest discounts under RRP` },
    description: `LEGO sets selling furthest under LEGO's RRP in ${inRegion(region)} today, the best value per piece, and the best deal in Star Wars, Marvel, Ninjago, Icons, Ideas, Harry Potter, Technic and City.`,
    alternates: regionAlternates("/deals", region, has((r) => deals(r).length)),
    ...(deals(region).length ? googleRobots(listInGoogleCore(region, "/deals")) : { robots: { index: false, follow: true } }),
  };
}

export function Deals({ region }: { region: Region }) {
  const top = deals(region).slice(0, 96);
  return (
    <main className="wrap">
      <ListHead sets={top}>
        <h1>Best LEGO deals in {inRegion(region)}</h1>
        <AnswerLine region={region} list={deals(region)} />
        <p className="prose muted">Real store prices against LEGO&rsquo;s own RRP in {REGION[region].currency}. A set shows here when it is in stock at 5% or more under RRP.</p>
        <RegionLine />
      </ListHead>
      <Pills
        label="Deals by theme"
        links={DEAL_THEMES.filter((th) => deals(region, th).length).map((th) => ({ href: regionPath(region, `/themes/${themeSlug(th)}`), label: th, n: deals(region, th).length, theme: th }))}
      />
      <h2>Biggest discounts</h2>
      <div className="deck-list">
        <GridControls themes={[...new Set(top.map((v) => v.set.theme))].sort()} symbol={REGION[region].symbol} />
        <SetGrid items={top} ranked controls />
      </div>
      <PremiumLine at="deals" />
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
    ...googleRobots(listInGoogleCore(region, "/themes")),
  };
}

export function Themes({ region }: { region: Region }) {
  const ts = themeStats(region);
  return (
    <main className="wrap">
      <ListHead photos={ts.filter((t) => t.image).slice(0, 3).map((t) => t.image!)}>
        <h1>LEGO themes in {inRegion(region)}</h1>
        <p className="muted">Every theme we price, with how many sets are in stock and how far under RRP they usually sell.</p>
        <RegionLine />
      </ListHead>
      <div className="theme-tiles">
        {ts
          .filter((t) => t.image)
          .map((t) => (
            <a key={t.slug} href={regionPath(region, `/themes/${t.slug}`)} className="theme-tile" style={{ ["--tc" as string]: themeColor(t.theme) }}>
              <span className="theme-tile-img">
                <img src={photoAt(t.image!, "tile")} alt="" width={160} height={120} loading="lazy" decoding="async" />
              </span>
              <span className="theme-tile-name">{t.theme}</span>
              <span className="theme-tile-sub">
                {t.sets} sets{t.medianOff != null && t.medianOff > 0 ? ` · typically ${t.medianOff}% off` : ""}
              </span>
            </a>
          ))}
      </div>
      <h2>Every theme</h2>
      <div className="link-wrap">
        {ts.map((x) => (
          <a key={x.slug} href={regionPath(region, `/themes/${x.slug}`)}>
            <BrickArt color={themeColor(x.theme)} />
            {x.theme} <small>{x.sets}</small>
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
    ...(ok ? googleRobots(listInGoogleCore(region, `/themes/${slug}`)) : { robots: { index: false, follow: true } }),
    openGraph: linkCard(t.list.find((v) => v.best && v.image)?.image, region, `/themes/${slug}`),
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
      <ListHead sets={t.list}>
        <h1>LEGO {t.theme} sets in {inRegion(region)}</h1>
        <AnswerLine region={region} list={t.list} />
        <RegionLine />
      </ListHead>
      <Pills
        label="Other themes"
        links={themeStats(region).filter((x) => x.theme !== t.theme).slice(0, 14).map((x) => ({ href: regionPath(region, `/themes/${x.slug}`), label: x.theme, n: x.sets, theme: x.theme }))}
      />
      {(() => {
        const st = themeStats(region).find((x) => x.theme === t.theme);
        if (!st) return null;
        return (
          <ul className="stat-tiles">
            <li>
              <span>Sets priced</span>
              <b>{st.sets}</b>
            </li>
            <li>
              <span>In stock today</span>
              <b>{st.inStock}</b>
            </li>
            <li>
              <span>Retiring soon</span>
              <b>{st.retiring}</b>
            </li>
            <li>
              <span>Typical discount</span>
              <b>{st.medianOff != null ? `${st.medianOff}%` : "—"}</b>
            </li>
            <li>
              <span>Typical price per piece</span>
              <b>{perPiece(st.medianPpp, region)}</b>
            </li>
            <li>
              <span>Cheapest in stock</span>
              <b>{st.cheapest ? money(st.cheapest.best, region) : "—"}</b>
            </li>
          </ul>
        );
      })()}
      {d.length > 1 ? (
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
      <h2>{t.list.length > 240 ? `The newest 240 of ${t.list.length} ${t.theme} sets we price` : `Every ${t.theme} set we price`}</h2>
      <div className="deck-list">
        <GridControls symbol={REGION[region].symbol} />
        <SetGrid items={t.list.slice(0, 240)} controls theme={t.theme} promo="theme" />
      </div>
      {t.list.length > 240 ? <p className="muted"><a href={regionPath(region, "/search")}>Search</a> for any other {t.theme} set by number or name.</p> : null}
    </main>
  );
}

export const lastUpdated = () => meta().updatedAt ?? "";
