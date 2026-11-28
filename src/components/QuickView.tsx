"use client";
// Quick view (DexCompare's): the "Quick view" button on any set card opens a dialog with that set's prices in this market,
// eBay and Amazon first as Ad rows with coloured buttons (no price claimed), then every store, cheapest in stock first. Data
// comes from /api/quick/<market>/<set>, CDN-cached; nothing is stored. One listener for the whole page.
import { useEffect, useRef, useState } from "react";
import { money, type Region } from "@/lib/regions";

interface Quick {
  n: string;
  name: string;
  theme: string;
  pieces: number;
  year: number;
  figs: number;
  image: string | null;
  href: string;
  best: number | null;
  rrp: number | null;
  vsRrp: number | null;
  retiringSoon: boolean;
  ebay: string | null;
  amazon: string | null;
  rows: { id: string; store: string; price: number; inStock: boolean; url: string; seen: string; cheapest: boolean }[];
  more: number;
}

const ago = (iso: string) => {
  const h = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 3600000));
  return h < 1 ? "just now" : h < 48 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
};

export function QuickView() {
  const ref = useRef<HTMLDialogElement>(null);
  const [m, setM] = useState<Region>("US");
  const [d, setD] = useState<Quick | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const b = (e.target as HTMLElement | null)?.closest<HTMLElement>(".qv-btn");
      if (!b) return;
      e.preventDefault();
      const n = b.dataset.qv!;
      const region = (b.dataset.m || "US") as Region;
      setM(region);
      setD(null);
      setErr(false);
      ref.current?.showModal();
      fetch(`/api/quick/${region.toLowerCase()}/${n}`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then(setD)
        .catch(() => setErr(true));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  const close = () => ref.current?.close();
  return (
    <dialog ref={ref} className="qv" aria-label="Quick view" onClick={(e) => e.target === ref.current && close()}>
      <div className="qv-in">
        <button className="qv-x" onClick={close} aria-label="Close">
          ×
        </button>
        {err ? <p className="muted">Could not load this set. Open its page for every price.</p> : null}
        {!d && !err ? <p className="muted">Loading prices…</p> : null}
        {d ? (
          <>
            <div className="qv-top">
              <div className="qv-img">{d.image ? <img src={d.image} alt="" width={200} height={150} /> : <span className="noimg">{d.n}</span>}</div>
              <div>
                <p className="set-meta">
                  {d.theme} · {d.n} · {d.year}
                </p>
                <h2 className="qv-name">{d.name}</h2>
                <p className="set-facts">
                  {d.pieces.toLocaleString("en-US")} pcs{d.figs ? ` · ${d.figs} minifig${d.figs === 1 ? "" : "s"}` : ""}
                  {d.retiringSoon ? " · Retiring soon" : ""}
                </p>
                <p className="set-price">
                  {d.best ? <span className="price">{money(d.best, m)}</span> : <span className="muted">Out of stock everywhere we read</span>}
                  {d.vsRrp != null && d.vsRrp >= 5 ? <span className="badge save">-{d.vsRrp}%</span> : null}
                  {d.rrp ? <span className="muted"> RRP {money(d.rrp, m)}</span> : null}
                </p>
              </div>
            </div>
            <ul className="qv-rows">
              {d.ebay ? (
                <li className="qv-row paid">
                  <span className="qv-who">
                    <span className="store">eBay</span> <span className="tag">Ad</span>
                  </span>
                  <span className="muted qv-p">New, Buy It Now</span>
                  <a className="pbtn ebay" href={d.ebay} rel="sponsored nofollow noopener" target="_blank" data-buy="ebay" data-m={m} data-p={d.n} data-paid="1" data-s="quick">
                    Check eBay
                  </a>
                </li>
              ) : null}
              {d.amazon ? (
                <li className="qv-row paid">
                  <span className="qv-who">
                    <span className="store">Amazon</span> <span className="tag">Ad</span>
                  </span>
                  <span className="muted qv-p">See price</span>
                  <a className="pbtn amazon" href={d.amazon} rel="sponsored nofollow noopener" target="_blank" data-buy="amazon" data-m={m} data-p={d.n} data-paid="1" data-s="quick">
                    Check Amazon
                  </a>
                </li>
              ) : null}
              {d.rows.map((r) => (
                <li key={r.id} className={r.inStock ? "qv-row" : "qv-row oos"}>
                  <span className="qv-who">
                    <span className="store">{r.store}</span> {r.cheapest ? <span className="badge save">Cheapest</span> : null}
                  </span>
                  <span className="qv-p">
                    <b>{money(r.price, m)}</b> <span className="muted">{r.inStock ? "in stock" : "out of stock"} · {ago(r.seen)}</span>
                  </span>
                  <a className="pbtn store" href={r.url} rel="nofollow noopener" target="_blank" data-buy={r.id} data-m={m} data-p={d.n} data-s="quick">
                    link
                  </a>
                </li>
              ))}
            </ul>
            <a className="btn qv-all" href={d.href}>
              See the full page{d.more ? ` (${d.more} more stores)` : ""}, stats and price history
            </a>
          </>
        ) : null}
      </div>
    </dialog>
  );
}
