"use client";
// The shortlist and its best basket (the family's Shortlist and Best Basket, audit 2026-11-28): sets a visitor saves while
// browsing, kept in this browser only (localStorage, nothing sent anywhere), and on /shortlist the cheapest way to buy them:
// each set at its cheapest in-stock store, and the one store that has the most of the list in stock for the least. Prices come
// from the same CDN-cached /api/quick rows as the quick view; nothing is invented and nothing is converted (one market each).
import { buyButtonClass, DEAL_LABEL } from "@/lib/buy-button";
import { useEffect, useState } from "react";
import { money, REGION, REGIONS, type Region } from "@/lib/regions";

const KEY = "bc:shortlist";
const MAX = 40;
type Item = { n: string; m: Region; name: string };

function read(): Item[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => x && /^\d{3,7}$/.test(x.n) && REGIONS.includes(x.m)).slice(0, MAX) : [];
  } catch {
    return [];
  }
}
function write(items: Item[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items.slice(0, MAX)));
    window.dispatchEvent(new Event("bc:shortlist"));
  } catch {}
}

export function ShortlistButton({ n, m, name }: { n: string; m: Region; name: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const sync = () => setOn(read().some((x) => x.n === n && x.m === m));
    sync();
    window.addEventListener("bc:shortlist", sync);
    return () => window.removeEventListener("bc:shortlist", sync);
  }, [n, m]);
  return (
    <button
      type="button"
      className={on ? "btn ghost sm short-on" : "btn ghost sm"}
      aria-pressed={on}
      onClick={() => {
        const cur = read().filter((x) => !(x.n === n && x.m === m));
        write(on ? cur : [{ n, m, name }, ...cur]);
      }}
    >
      {on ? "✓ On my shortlist" : "+ Shortlist"}
    </button>
  );
}

interface Quick {
  n: string;
  name: string;
  image: string | null;
  href: string;
  rows: { id: string; store: string; price: number; inStock: boolean; url: string }[];
}

export function ShortlistPage() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [data, setData] = useState<Record<string, Quick | null>>({});
  useEffect(() => {
    const sync = () => setItems(read());
    sync();
    window.addEventListener("bc:shortlist", sync);
    return () => window.removeEventListener("bc:shortlist", sync);
  }, []);
  useEffect(() => {
    for (const it of items ?? []) {
      const k = `${it.m}:${it.n}`;
      if (k in data) continue;
      setData((d) => ({ ...d, [k]: null }));
      fetch(`/api/quick/${it.m.toLowerCase()}/${it.n}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((q) => setData((d) => ({ ...d, [k]: q })))
        .catch(() => {});
    }
  }, [items, data]);
  if (!items) return <p className="muted">Loading your shortlist…</p>;
  if (!items.length)
    return (
      <p>
        Your shortlist is empty. Tap <b>+ Shortlist</b> on any set page to save it here, then come back to see the cheapest way to buy
        them all.
      </p>
    );
  const markets = REGIONS.filter((r) => items.some((x) => x.m === r));
  return (
    <>
      {markets.map((m) => {
        const mine = items.filter((x) => x.m === m);
        const qs = mine.map((x) => data[`${m}:${x.n}`]).filter((q): q is Quick => !!q);
        const picks = qs.map((q) => ({ q, best: q.rows.filter((r) => r.inStock).sort((a, b) => a.price - b.price)[0] ?? null }));
        const total = picks.reduce((s, p) => s + (p.best?.price ?? 0), 0);
        const missing = picks.filter((p) => !p.best).length;
        // The one store with the most of the list in stock, then the lowest total for those.
        const stores = new Map<string, { store: string; count: number; sum: number }>();
        for (const q of qs)
          for (const r of q.rows)
            if (r.inStock) {
              const s = stores.get(r.id) ?? { store: r.store, count: 0, sum: 0 };
              s.count++;
              s.sum += r.price;
              stores.set(r.id, s);
            }
        const one = [...stores.values()].sort((a, b) => b.count - a.count || a.sum - b.sum)[0];
        return (
          <section key={m} className="shortlist">
            <h2>
              {REGION[m].name} ({REGION[m].currency})
            </h2>
            <ul className="stat-tiles">
              <li>
                <span>Cheapest mix</span>
                <b>{money(total, m)}</b>
                <small>
                  {picks.length - missing} set{picks.length - missing === 1 ? "" : "s"}, each at its cheapest store{missing ? ` · ${missing} out of stock` : ""}
                </small>
              </li>
              {one ? (
                <li>
                  <span>Best single store</span>
                  <b>{one.store}</b>
                  <small>
                    {one.count} of {qs.length} in stock for {money(one.sum, m)}
                  </small>
                </li>
              ) : null}
            </ul>
            <div className="table-wrap">
              <table className="price-table">
                <thead>
                  <tr>
                    <th scope="col">Set</th>
                    <th scope="col">Cheapest store</th>
                    <th scope="col">Price</th>
                    <th scope="col">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {mine.map((x) => {
                    const q = data[`${m}:${x.n}`];
                    const best = q?.rows.filter((r) => r.inStock).sort((a, b) => a.price - b.price)[0];
                    return (
                      <tr key={x.n}>
                        <td>
                          <a href={q?.href ?? "#"}>
                            {x.n} {x.name}
                          </a>
                        </td>
                        <td>{q === undefined || q === null ? "…" : best ? best.store : "Out of stock"}</td>
                        <td className="num">{best ? money(best.price, m) : "—"}</td>
                        <td>
                          {best ? (
                            <a className={buyButtonClass(best.id)} href={best.url} rel="nofollow noopener" target="_blank" data-buy={best.id} data-m={m} data-p={x.n} data-s="shortlist">
                              {DEAL_LABEL}
                            </a>
                          ) : null}{" "}
                          <button type="button" className="linkish" onClick={() => write(read().filter((y) => !(y.n === x.n && y.m === m)))}>
                            Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
      <p className="muted">Your shortlist stays in this browser only. Prices are each store&rsquo;s own, before shipping, read in the last day.</p>
    </>
  );
}
