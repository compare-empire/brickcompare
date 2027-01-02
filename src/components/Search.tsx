"use client";
import { ebaySearchUrl } from "@/lib/affiliate";
import type { Region } from "@/lib/regions";
// Search by set number, name or theme, entirely in the browser over one CDN-cached index per market (/api/index/<market>):
// typing never reaches a server.
import { useEffect, useMemo, useState } from "react";

export type SetRow = [string, string, string, number, number, string, number];

const norm = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** The sets a search finds, best first: its number, then what a store has in stock, then the newest. */
export function rankSets(rows: SetRow[], q: string): SetRow[] {
  const t = norm(q);
  const words = t.split(" ");
  const scored: [number, SetRow][] = [];
  for (const r of rows) {
    const hay = `${r[0]} ${norm(r[1])} ${norm(r[2])}`;
    if (!words.every((w) => hay.includes(w))) continue;
    const s = (r[0] === t ? 100 : r[0].startsWith(t) ? 50 : 0) + (r[4] > 0 ? 20 : 0) + r[3] / 1000;
    scored.push([s, r]);
  }
  return scored.sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}

export function Search({ market, prefix, symbol }: { market: string; prefix: string; symbol: string }) {
  const [rows, setRows] = useState<SetRow[] | null>(null);
  const [q, setQ] = useState("");
  useEffect(() => {
    try {
      setQ(new URLSearchParams(location.search).get("q") ?? "");
    } catch {}
    fetch(`/api/index/${market.toLowerCase()}`)
      .then((r) => r.json())
      .then(setRows)
      .catch(() => setRows([]));
  }, [market]);
  const hits = useMemo(() => {
    if (!rows) return [];
    const t = norm(q);
    if (!t) return rows.filter((r) => r[4] > 0 && r[6]).slice(0, 48);
    return rankSets(rows, q).slice(0, 60);
  }, [rows, q]);
  return (
    <div>
      <form
        className="search-box"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          history.replaceState(null, "", `?q=${encodeURIComponent(q)}`);
        }}
      >
        <label className="sr-only" htmlFor="q">
          Search
        </label>
        <input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Set number, name or theme" autoFocus autoComplete="off" />
        <button className="btn">Search</button>
      </form>
      {rows == null ? <p aria-busy="true">Loading…</p> : null}
      {rows && q && !hits.length ? <p>No set matches &ldquo;{q}&rdquo;.</p> : null}
      {!q && rows ? <p className="muted">Retiring soon and in stock:</p> : null}
      <ul className="search-results">
        {hits.map((r) => (
          <li key={r[0]}>
            <a href={`${prefix}/set/${r[5]}`}>
              <b>{r[0]}</b> {r[1]} <span className="muted">· {r[2]} · {r[3]}</span>
            </a>{" "}
            {r[4] ? (
              <span className="price">
                {symbol}
                {(r[4] / 100).toFixed(2)}
              </span>
            ) : (
              <span className="muted small">no store price</span>
            )}
            {r[6] ? <span className="badge retiring">Retiring soon</span> : null}
          </li>
        ))}
      </ul>
      {rows && q.trim().length >= 3 ? <EbayFor q={q.trim()} market={market} /> : null}
    </div>
  );
}

/** Under the results: the same words on the market's eBay, tagged and labelled Ad (eBay only: Amazon allows no typed-word search). */
function EbayFor({ q, market }: { q: string; market: string }) {
  const href = ebaySearchUrl(market as Region, "", "", "search", `LEGO ${q}`.slice(0, 80));
  if (!href) return null;
  return (
    <p className="check-elsewhere">
      <span className="tag">Ad</span>
      <a className="pbtn ebay" href={href} rel="sponsored nofollow noopener" target="_blank" data-buy="ebay" data-m={market} data-paid="1" data-s="search">
        Check on eBay for &ldquo;{q.slice(0, 40)}&rdquo;
      </a>
    </p>
  );
}
