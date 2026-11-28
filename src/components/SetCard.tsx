import type { SetView } from "@/lib/data";
import { money, regionPath } from "@/lib/regions";
import { themeColor } from "@/lib/themes";

// One set as a shop's product card. The data-* attributes let the list controls (GridControls) sort and filter in the
// browser with no second request.
export function SetCard({ v, rank }: { v: SetView; rank?: number }) {
  const href = regionPath(v.region, `/set/${v.slug}`);
  const figs = v.set.figs?.length ?? 0;
  return (
    <a
      className="set-card"
      href={href}
      data-price={v.best ?? ""}
      data-off={v.vsRrp ?? ""}
      data-pieces={v.set.pieces}
      data-year={v.set.year}
      data-ppp={v.best && v.set.pieces ? (v.best / v.set.pieces).toFixed(3) : ""}
      data-stores={v.inStockStores}
      data-retiring={v.retiringSoon ? 1 : 0}
      data-theme={v.set.theme}
      data-name={`${v.set.n} ${v.set.name}`.toLowerCase()}
    >
      <div className="set-img">
        {v.image ? <img src={v.image} alt="" loading="lazy" decoding="async" width={240} height={180} /> : <span className="noimg">{v.set.n}</span>}
        <span className="set-flags">
          {rank ? <span className="flag flag-rank">#{rank}</span> : null}
          {v.retiringSoon ? <span className="flag flag-retiring">Retiring soon</span> : null}
          {v.isNew ? <span className="flag flag-new">New</span> : null}
        </span>
      </div>
      <div className="set-body">
        <p className="set-meta">
          <span className="theme-dot" style={{ background: themeColor(v.set.theme) }} aria-hidden="true" />
          {v.set.theme} · {v.set.n}
        </p>
        <p className="set-name">{v.set.name}</p>
        <p className="set-facts">
          {v.set.pieces.toLocaleString("en-US")} pcs{figs ? ` · ${figs} minifig${figs === 1 ? "" : "s"}` : ""} · {v.set.year}
        </p>
        <p className="set-price">
          {v.best ? <span className="price">{money(v.best, v.region)}</span> : <span className="muted">Out of stock</span>}
          {v.vsRrp != null && v.vsRrp >= 5 ? <span className="badge save">-{v.vsRrp}%</span> : null}
        </p>
        <p className="set-sub">
          {v.rrp ? <>RRP {money(v.rrp, v.region)} · </> : null}
          {v.inStockStores} store{v.inStockStores === 1 ? "" : "s"}
        </p>
      </div>
    </a>
  );
}

export function SetGrid({ items, ranked, controls }: { items: SetView[]; ranked?: boolean; controls?: boolean }) {
  if (!items.length) return <p className="muted">Nothing here in this market yet.</p>;
  return (
    <div className="set-grid" data-controls={controls ? "1" : undefined}>
      {items.map((v, i) => (
        <SetCard key={v.set.n} v={v} rank={ranked ? i + 1 : undefined} />
      ))}
    </div>
  );
}
