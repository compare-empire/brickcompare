// The shop-window pieces (owner, 2026-11-28: "follow tcgplayer style"; TCG Prices' home/Store.tsx): a banner hero, wide feature
// banners and rows of products, each with a kicker, a title and "See all". Server components, links only.
import type { ReactNode } from "react";
import type { SetView } from "@/lib/data";
import { SetCard } from "@/components/SetCard";
import { photoAt } from "@/lib/images";
import { money, regionPath } from "@/lib/regions";
import { themeColor } from "@/lib/themes";

export function StoreHero({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="store-hero">
      <div className="store-hero-in">
        <div className="store-hero-copy">{children}</div>
        {aside ? <div className="store-hero-aside">{aside}</div> : null}
      </div>
    </section>
  );
}

export function Showcase({ items }: { items: SetView[] }) {
  const three = items.filter((v) => v.image).slice(0, 3);
  if (three.length < 3) return null;
  return (
    <ul className="showcase" aria-label="Popular sets today">
      {three.map((v, i) => (
        <li key={v.set.n} className={`showcase-item showcase-${i}`}>
          <a className="showcase-link" href={v.region === "US" ? `/set/${v.slug}` : `/${v.region.toLowerCase()}/set/${v.slug}`}>
            <span className="showcase-plate">
              <img src={photoAt(v.image!, "tile")} alt="" width={200} height={200} loading="eager" decoding="async" />
            </span>
            <span className="showcase-cap">
              <span className="showcase-name">{v.set.name}</span>
              <span className="showcase-price">
                <span className="showcase-from">from </span>
                {fmt(v)}
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

const fmt = (v: SetView) => {
  const sym = { US: "US$", AU: "A$", UK: "£", CA: "C$", EU: "€", SG: "S$" }[v.region];
  return v.best ? `${sym}${(v.best / 100).toFixed(2)}` : "—";
};

export function FeatureBanner({ href, kicker, title, line, cta, images, tone }: { href: string; kicker: string; title: string; line: string; cta: string; images: string[]; tone: "red" | "blue" | "yellow" | "green" | "ink" | "peach" }) {
  return (
    <a href={href} className={`feature-banner feature-${tone}`}>
      <span className="feature-copy">
        <span className="feature-kicker">{kicker}</span>
        <span className="feature-title">{title}</span>
        <span className="feature-line">{line}</span>
        <span className="feature-cta">
          {cta} <span aria-hidden="true">→</span>
        </span>
      </span>
      {images.length ? (
        <span className="feature-art" aria-hidden="true">
          {images.slice(0, 3).map((src, i) => (
            <span key={src} className={`feature-plate feature-plate-${i}`}>
              <img src={photoAt(src, "thumb")} alt="" width={200} height={200} loading="lazy" decoding="async" />
            </span>
          ))}
        </span>
      ) : null}
    </a>
  );
}

export function Row({ id, kicker, title, href, linkLabel = "See all", items }: { id: string; kicker: string; title: string; href?: string; linkLabel?: string; items: SetView[] }) {
  if (!items.length) return null;
  return (
    <section className="store-row" aria-labelledby={id}>
      <div className="store-row-head">
        <div>
          <p className="store-row-kicker">{kicker}</p>
          <h2 id={id} className="store-row-title">
            {title}
          </h2>
        </div>
        {href ? (
          <a href={href} className="store-row-all">
            {linkLabel} <span aria-hidden="true">→</span>
          </a>
        ) : null}
      </div>
      <div className="set-strip">
        {items.map((v) => (
          <SetCard key={v.set.n} v={v} />
        ))}
      </div>
    </section>
  );
}

/**
 * The hero's one product (owner, 2026-11-30: "make it significantly better"; the shop-shelf redesign): today's biggest drop
 * under RRP, photo first, with its price, RRP and store count. A click opens the quick view, like every set card.
 */
export function HeroDeal({ v }: { v: SetView }) {
  return (
    <a className="set-link hero-deal" href={regionPath(v.region, `/set/${v.slug}`)} data-qv={v.set.n} data-m={v.region} aria-label={`${v.set.name}: quick view`}>
      <span className="hero-deal-plate">
        {v.image ? <img src={photoAt(v.image, "page")} alt="" width={480} height={330} loading="eager" decoding="async" /> : <span className="noimg">{v.set.n}</span>}
        <span className="hero-deal-flags">
          {v.retiringSoon ? <span className="flag flag-retiring">Retiring soon</span> : null}
          <span className="flag flag-rank">Today&apos;s biggest drop</span>
        </span>
      </span>
      <span className="hero-deal-body">
        <span className="set-meta">
          <span className="theme-dot" style={{ background: themeColor(v.set.theme) }} aria-hidden="true" />
          {v.set.theme} · {v.set.n} · {v.set.pieces.toLocaleString("en-US")} pcs
        </span>
        <span className="hero-deal-name">{v.set.name}</span>
        <span className="hero-deal-row">
          <span className="hero-deal-price">
            <span className="price">{money(v.best, v.region)}</span>
            {v.vsRrp != null && v.vsRrp >= 5 ? <span className="badge save">-{v.vsRrp}%</span> : null}
            {v.rrp ? (
              <span className="set-sub">
                RRP <s>{money(v.rrp, v.region)}</s>
              </span>
            ) : null}
          </span>
          <span className="hero-deal-cta">
            Compare {v.inStockStores} store{v.inStockStores === 1 ? "" : "s"} <span aria-hidden="true">→</span>
          </span>
        </span>
      </span>
    </a>
  );
}

/** Six ways in, each one tile: an icon, a name and one plain line. */
export function ShopTiles({ tiles }: { tiles: { href: string; title: string; line: string; tone: string; icon: string }[] }) {
  return (
    <nav className="shop-tiles" aria-label="Shop by">
      {tiles.map((t) => (
        <a key={t.href} href={t.href} className={`shop-tile shop-${t.tone}`}>
          <span className="shop-ic" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d={t.icon} />
            </svg>
          </span>
          <b>{t.title}</b>
          <span>{t.line}</span>
        </a>
      ))}
    </nav>
  );
}

export const ICONS = {
  tag: "M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8ZM7.5 7.5h.01",
  hourglass: "M6 2h12M6 22h12M7 2v4l5 6-5 6v4M17 2v4l-5 6 5 6v4",
  coin: "M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
  star: "M12 3l2.6 5.6L20 9.3l-4 4 1 5.7-5-2.8-5 2.8 1-5.7-4-4 5.4-.7Z",
  layers: "M3 7l9-4 9 4-9 4-9-4ZM3 12l9 4 9-4M3 17l9 4 9-4",
  person: "M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM4 21a8 8 0 0 1 16 0",
};
