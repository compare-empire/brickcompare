import { Fragment } from "react";
import { PromoCard } from "./Promos";
import { isUpcoming, type SetView } from "@/lib/data";
import { photoAt } from "@/lib/images";
import { money, regionPath } from "@/lib/regions";
import { themeColor } from "@/lib/themes";

// One set as a shop's product card. The data-* attributes let the list controls (GridControls) sort and filter in the
// browser with no second request.
export function SetCard({ v, rank }: { v: SetView; rank?: number }) {
  const href = regionPath(v.region, `/set/${v.slug}`);
  const figs = v.set.figs?.length ?? 0;
  return (
    <div
      className="set-card"
      style={{ ["--tc" as string]: themeColor(v.set.theme) }}
      data-price={v.best ?? ""}
      data-off={v.vsRrp ?? ""}
      data-pieces={v.set.pieces}
      data-year={v.set.year}
      data-ppp={
        v.best && v.set.pieces ? (v.best / v.set.pieces).toFixed(3) : ""
      }
      data-stores={v.inStockStores}
      data-retiring={v.retiringSoon ? 1 : 0}
      data-theme={v.set.theme}
      data-name={`${v.set.n} ${v.set.name}`.toLowerCase()}
    >
      <a className="set-link" href={href} data-qv={v.set.n} data-m={v.region} aria-label={`${v.set.name}: quick view`}>
        <div className="set-img">
          {v.image ? (
            <img
              src={photoAt(v.image, "tile")}
              alt=""
              loading="lazy"
              decoding="async"
              width={240}
              height={180}
            />
          ) : (
            <span className="noimg">{v.set.n}</span>
          )}
          <span className="set-flags">
            {rank ? <span className="flag flag-rank">#{rank}</span> : null}
            {v.retiringSoon ? (
              <span className="flag flag-retiring">Retiring soon</span>
            ) : null}
            {v.isNew ? <span className="flag flag-new">New</span> : null}
          </span>
        </div>
        <div className="set-body">
          <p className="set-meta">
            <span
              className="theme-dot"
              aria-hidden="true"
            />
            {v.set.theme} · {v.set.n}
          </p>
          <p className="set-name">{v.set.name}</p>
          <p className="set-facts">
            {v.set.pieces.toLocaleString("en-US")} pcs
            {figs ? ` · ${figs} minifig${figs === 1 ? "" : "s"}` : ""} ·{" "}
            {v.set.year}
          </p>
          <p className="set-price">
            {v.best ? (
              <span className="price">{money(v.best, v.region)}</span>
            ) : (
              <span className="muted">{isUpcoming(v) ? (v.lego?.availText ?? "Coming soon") : "Out of stock"}</span>
            )}
            {v.vsRrp != null && v.vsRrp >= 5 ? (
              <span className="badge save">-{v.vsRrp}%</span>
            ) : null}
          </p>
          <p className="set-sub">
            {v.rrp ? <>RRP {money(v.rrp, v.region)} · </> : null}
            {v.inStockStores} store{v.inStockStores === 1 ? "" : "s"}
          </p>
        </div>
      </a>
    </div>
  );
}

/** Every PROMO_EVERY cards an eBay / Amazon promo tile (owner, 2026-11-28); GridControls keeps them in place after a sort. */
export const PROMO_EVERY = 8;

/** A long list with controls opens on its first cards; the rest stay in the HTML behind "Show all" (globals.css `data-fold`). */
export const GRID_FOLD = 24;

export function SetGrid({
  items,
  ranked,
  controls,
  theme,
  promo = "grid",
}: {
  items: SetView[];
  ranked?: boolean;
  controls?: boolean;
  theme?: string;
  promo?: string | false;
}) {
  if (!items.length)
    return <p className="muted">Nothing here in this market yet.</p>;
  const region = items[0].region;
  const fold = !!controls && items.length > GRID_FOLD;
  return (
    <>
    <div className="set-grid" data-controls={controls ? "1" : undefined} data-fold={fold ? "1" : undefined}>
      {items.map((v, i) => (
        <Fragment key={v.set.n}>
          <SetCard v={v} rank={ranked ? i + 1 : undefined} />
          {promo && (i + 1) % PROMO_EVERY === 0 && i + 1 < items.length ? (
            <PromoCard region={region} placement={promo} theme={theme} />
          ) : null}
        </Fragment>
      ))}
    </div>
    {fold ? (
      <p className="grid-more">
        <button type="button" className="btn-more">
          Show all {items.length} sets
        </button>
      </p>
    ) : null}
    </>
  );
}
