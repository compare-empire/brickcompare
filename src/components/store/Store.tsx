// The shop-window pieces (owner, 2026-11-28: "follow tcgplayer style"; TCG Prices' home/Store.tsx): a banner hero, wide feature
// banners and rows of products, each with a kicker, a title and "See all". Server components, links only.
import type { CSSProperties, ReactNode } from "react";
import type { SetView } from "@/lib/data";
import { SetCard } from "@/components/SetCard";
import { photoAt } from "@/lib/images";
import { money, regionPath } from "@/lib/regions";

/**
 * The home page's hero: ONE FULL SCREEN (owner, 2026-12-25: "just one massive screen, and it filled up the entire screen";
 * DECISIONS.md). The words and the search on a lit stage, `hand` (real sets, HeroHand) on a studded baseplate under them, `ways` as a
 * glass bar over its foot. The light and the motion are globals.css `show:start`.
 */
export function StoreHero({ children, hand, ways }: { children: ReactNode; hand?: ReactNode; ways?: ReactNode }) {
  return (
    <section className="hero-full">
      <div className="show-stage" aria-hidden="true">
        <div className="show-beam" />
        <div className="show-table" />
      </div>
      <div className="hero-in">{children}</div>
      {hand}
      {ways}
    </section>
  );
}

/** Today's biggest drops under RRP (else the most stocked sets), fanned in 3D on lit cards. A click opens the quick view, like every set card. */
export function HeroHand({ items }: { items: SetView[] }) {
  const ready = items.filter((v) => v.image && v.best);
  const shown = ready.slice(0, ready.length >= 5 ? 5 : ready.length >= 3 ? 3 : 0);
  if (!shown.length) return null;
  const mid = (shown.length - 1) / 2;
  // The first set, the biggest drop, stands in the middle; the rest go out to its sides.
  const seats = shown.map((_, i) => (i % 2 ? -1 : 1) * Math.ceil(i / 2) + mid);
  const seated = shown.map((_, n) => shown[seats.indexOf(n)]);
  return (
    <ul role="list" className="show-hand" aria-label="Popular sets today">
      {seated.map((v, n) => (
        <li key={v.set.n} style={{ "--i": n - mid, "--a": Math.abs(n - mid) } as CSSProperties}>
          <a className="set-link show-card" href={regionPath(v.region, `/set/${v.slug}`)} data-qv={v.set.n} data-m={v.region}>
            <img src={photoAt(v.image!, "tile")} alt={v.set.name} width={240} height={240} loading="eager" decoding="async" />
            {v.vsRrp != null && v.vsRrp >= 5 ? <span className="show-save">{v.vsRrp}% under RRP</span> : null}
            <span className="show-name">{v.set.name}</span>
            <span className="show-price">{money(v.best, v.region)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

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

/** Six ways in, the glass bar at the hero's foot: an icon, a name and one plain line. */
export function ShopTiles({ tiles }: { tiles: { href: string; title: string; line: string; icon: string }[] }) {
  return (
    <nav className="ways" aria-label="Shop by">
      {tiles.map((t) => (
        <a key={t.href} href={t.href} className="way">
          <span className="way-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d={t.icon} />
            </svg>
          </span>
          <span>
            <b>{t.title}</b>
            <span className="way-line">{t.line}</span>
          </span>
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
