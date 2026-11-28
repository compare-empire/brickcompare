// The shop-window pieces (owner, 2026-11-28: "follow tcgplayer style"; TCG Prices' home/Store.tsx): a banner hero, wide feature
// banners and rows of products, each with a kicker, a title and "See all". Server components, links only.
import type { ReactNode } from "react";
import type { SetView } from "@/lib/data";
import { SetCard } from "@/components/SetCard";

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
              <img src={v.image!} alt="" width={200} height={200} loading="eager" decoding="async" />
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

export function FeatureBanner({ href, kicker, title, line, cta, images, tone }: { href: string; kicker: string; title: string; line: string; cta: string; images: string[]; tone: "red" | "blue" | "yellow" | "green" }) {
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
              <img src={src} alt="" width={200} height={200} loading="lazy" decoding="async" />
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
