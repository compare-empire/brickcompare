import type { SetView } from "@/lib/data";
import { money, regionPath } from "@/lib/regions";

export function SetCard({ v, rank }: { v: SetView; rank?: number }) {
  const href = regionPath(v.region, `/set/${v.slug}`);
  return (
    <a className="set-card" href={href}>
      <div className="set-img">{v.image ? <img src={v.image} alt="" loading="lazy" decoding="async" width={240} height={180} /> : <span className="noimg">{v.set.n}</span>}</div>
      <div className="set-body">
        <p className="set-meta">
          {rank ? <b>#{rank} · </b> : null}
          {v.set.theme} · {v.set.n}
        </p>
        <p className="set-name">{v.set.name}</p>
        <p className="set-price">
          {v.best ? <span className="price">{money(v.best, v.region)}</span> : <span className="muted">Out of stock</span>}
          {v.vsRrp != null && v.vsRrp >= 5 ? <span className="badge save">{v.vsRrp}% under RRP</span> : null}
          {v.retiringSoon ? <span className="badge retiring">Retiring soon</span> : null}
        </p>
        <p className="set-sub">
          {v.rrp ? <>RRP {money(v.rrp, v.region)} · </> : null}
          {v.inStockStores} store{v.inStockStores === 1 ? "" : "s"} in stock
        </p>
      </div>
    </a>
  );
}

export function SetGrid({ items, ranked }: { items: SetView[]; ranked?: boolean }) {
  if (!items.length) return <p className="muted">Nothing here in this market yet.</p>;
  return (
    <div className="set-grid">
      {items.map((v, i) => (
        <SetCard key={v.set.n} v={v} rank={ranked ? i + 1 : undefined} />
      ))}
    </div>
  );
}
