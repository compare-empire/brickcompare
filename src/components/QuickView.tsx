"use client";
// Quick view (DexCompare's): a click on any set card opens a dialog with that set's prices in this market,
// in the owner's order (2026-12-28): photo, name and cheapest price on the left; a slim tagged eBay search (no price claimed), the price
// history, then the rows on the right; a phone stacks them in that order. No Amazon link in an overlay (Amazon's Operating
// Agreement, family rule 2026-11-02), so Amazon stays on the set page. Data comes from /api/quick/<market>/<set>, CDN-cached;
// nothing is stored. One listener for the whole page.
import { useEffect, useRef, useState } from "react";
import { photoAt } from "@/lib/images";
import { money, type Region } from "@/lib/regions";
import { PriceChart } from "./PriceChart";
import { ShortlistButton } from "./Shortlist";
import type { WeekOfHistory } from "@/lib/history-week";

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
  /** the store with the cheapest price; absent in an answer the CDN kept from before, like the history */
  bestStore?: string | null;
  history?: WeekOfHistory;
  rrp: number | null;
  vsRrp: number | null;
  retiringSoon: boolean;
  ebay: string | null;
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
      const b = (e.target as HTMLElement | null)?.closest<HTMLElement>("a.set-link[data-qv]");
      // Modified clicks keep their normal meaning (new tab, new window, download).
      if (!b || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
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
        {!d && !err ? (
          <div className="qv-wait" aria-busy="true">
            <p className="muted">Loading prices…</p>
            <span />
            <span />
            <span />
          </div>
        ) : null}
        {d ? (
          <div className="qv-grid">
            <div className="qv-top">
              <div className="qv-img">{d.image ? <img src={photoAt(d.image, "tile")} alt="" width={240} height={180} /> : <span className="noimg">{d.n}</span>}</div>
              <div>
                <p className="set-meta">
                  {d.theme} · {d.n} · {d.year}
                </p>
                <h2 className="qv-name">{d.name}</h2>
                <p className="set-price">
                  {d.best ? (
                    <>
                      <span className="muted">Cheapest price </span>
                      <span className="price">{money(d.best, m)}</span> {d.bestStore ? <b>{d.bestStore}</b> : null}
                    </>
                  ) : (
                    <span className="muted">Out of stock everywhere we read</span>
                  )}
                </p>
                <p className="set-facts">
                  {d.vsRrp != null && d.vsRrp >= 5 ? <span className="badge save">-{d.vsRrp}%</span> : null}
                  {d.rrp ? <span className="muted"> RRP {money(d.rrp, m)}</span> : null}
                </p>
                <p className="set-facts">
                  {d.pieces.toLocaleString("en-US")} pcs{d.figs ? ` · ${d.figs} minifig${d.figs === 1 ? "" : "s"}` : ""}
                  {d.retiringSoon ? " · Retiring soon" : ""}
                </p>
              </div>
            </div>
            <div className="qv-main">
              {d.ebay ? (
                <section className="qv-ebay" aria-label="Ad: eBay">
                  <h3>
                    eBay <span className="tag">Ad</span>
                  </h3>
                  <a href={d.ebay} rel="sponsored nofollow noopener" target="_blank" data-buy="ebay" data-m={m} data-p={d.n} data-paid="1" data-s="quick">
                    <span className="muted">New, Buy It Now listings</span>
                    <span className="pbtn store">Search eBay</span>
                  </a>
                </section>
              ) : null}
              {d.history && d.history.recorded > 1 ? (
                <section>
                  <h3>Price history</h3>
                  <PriceChart history={d.history} n={d.n} region={m} rrp={null} compact />
                </section>
              ) : null}
              <h3>Every store&rsquo;s price</h3>
              <ul className="qv-rows">
                {d.ebay ? (
                  <li className="qv-row paid">
                    <span className="qv-who">
                      <span className="store">eBay</span> <span className="tag">Ad</span>
                    </span>
                    <span className="muted qv-p">New, Buy It Now</span>
                    <a className="pbtn store" href={d.ebay} rel="sponsored nofollow noopener" target="_blank" data-buy="ebay" data-m={m} data-p={d.n} data-paid="1" data-s="quick">
                      Check eBay
                    </a>
                  </li>
                ) : null}
                {d.rows.map((r) => (
                  <li key={r.id} className={r.inStock ? "qv-row" : "qv-row oos"}>
                    <span className="qv-who">
                      <span className="store">{r.store}</span> {r.cheapest ? <span className="badge save">Cheapest</span> : null}
                    </span>
                    <span className="qv-p">
                      <b>{money(r.price, m)}</b> <span className="muted">{r.inStock ? "in stock as of" : "out of stock, checked"} {ago(r.seen)}</span>
                    </span>
                    <a className="pbtn store" href={r.url} rel="nofollow noopener" target="_blank" data-buy={r.id} data-m={m} data-p={d.n} data-s="quick">
                      link
                    </a>
                  </li>
                ))}
              </ul>
              <div className="qv-actions">
                <ShortlistButton n={d.n} m={m} name={d.name} />
              </div>
            </div>
            <a className="btn qv-all" href={d.href}>
              View full page{d.more ? ` (${d.more} more stores)` : ""}
            </a>
          </div>
        ) : null}
      </div>
    </dialog>
  );
}
