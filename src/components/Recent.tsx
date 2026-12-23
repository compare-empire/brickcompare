"use client";
// Recently viewed sets (DexCompare's Recent.tsx): kept in this browser only, never sent anywhere. The set page records a visit;
// the home page shows the last eight. Renders nothing until there is something to show (no layout shift above the fold: it sits
// below the first rows).
import { useEffect, useState } from "react";
import { photoAt } from "@/lib/images";

type Item = { n: string; name: string; href: string; img?: string | null; price?: string };
const KEY = "bc:recent";

function read(): Item[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]") as Item[];
  } catch {
    return [];
  }
}

export function TrackRecent(item: Item) {
  useEffect(() => {
    try {
      const next = [item, ...read().filter((x) => x.n !== item.n)].slice(0, 12);
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }, [item]);
  return null;
}

export function RecentStrip({ prefix }: { prefix: string }) {
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => setItems(read().filter((x) => x.href.startsWith(`${prefix}/set/`) || (!prefix && /^\/set\//.test(x.href))).slice(0, 8)), [prefix]);
  if (!items.length) return null;
  return (
    <section className="store-row recent">
      <div className="store-row-head">
        <div>
          <p className="store-row-kicker">Pick up where you left off</p>
          <h2 className="store-row-title">Recently viewed</h2>
        </div>
        <button
          className="linkish"
          onClick={() => {
            try {
              localStorage.removeItem(KEY);
            } catch {}
            setItems([]);
          }}
        >
          Clear
        </button>
      </div>
      <div className="recent-list">
        {items.map((x) => (
          <a key={x.n} href={x.href} className="recent-item">
            <span className="recent-img">{x.img ? <img src={photoAt(x.img, "thumb")} alt="" width={64} height={48} loading="lazy" /> : x.n}</span>
            <span>
              <b>{x.n}</b> {x.name}
              {x.price ? <span className="muted"> · {x.price}</span> : null}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
