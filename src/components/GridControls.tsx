"use client";
// Sort and filter a list of set cards in the browser (DexCompare's GridControls): the cards carry their facts as data-*
// attributes, so nothing is fetched and the server HTML stays the full, crawlable list.
import { useEffect, useRef, useState } from "react";

/** GRID_FOLD in SetCard.tsx, which is server code. */
const FOLD = 24;

const SORTS: [string, string][] = [
  ["", "Featured"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["off-desc", "Biggest discount"],
  ["ppp-asc", "Best value per piece"],
  ["pieces-desc", "Most pieces"],
  ["year-desc", "Newest"],
];

export function GridControls({ themes = [] }: { themes?: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [sort, setSort] = useState("");
  const [inStock, setInStock] = useState(false);
  const [retiring, setRetiring] = useState(false);
  const [theme, setTheme] = useState("");
  const [q, setQ] = useState("");
  const [shown, setShown] = useState<number | null>(null);
  const [all, setAll] = useState(false);

  useEffect(() => {
    const more = ref.current?.nextElementSibling?.nextElementSibling;
    const btn = more?.classList.contains("grid-more") ? more.querySelector("button") : null;
    if (!btn) return;
    const open = () => setAll(true);
    btn.addEventListener("click", open);
    return () => btn.removeEventListener("click", open);
  }, []);

  useEffect(() => {
    const grid = ref.current?.nextElementSibling as HTMLElement | null;
    if (!grid || !grid.classList.contains("set-grid")) return;
    const cards = [...grid.querySelectorAll<HTMLElement>(":scope > .set-card")];
    cards.forEach((c, i) => c.dataset.i ?? (c.dataset.i = String(i)));
    const num = (c: HTMLElement, k: string) => (c.dataset[k] === "" || c.dataset[k] == null ? NaN : Number(c.dataset[k]));
    const [key, dir] = sort.split("-");
    const sorted = [...cards].sort((a, b) => {
      if (!key) return Number(a.dataset.i) - Number(b.dataset.i);
      const x = num(a, key);
      const y = num(b, key);
      if (Number.isNaN(x) && Number.isNaN(y)) return 0;
      if (Number.isNaN(x)) return 1;
      if (Number.isNaN(y)) return -1;
      return dir === "asc" ? x - y : y - x;
    });
    const t = q.trim().toLowerCase();
    let n = 0;
    for (const c of sorted) {
      const ok = (!inStock || c.dataset.price !== "") && (!retiring || c.dataset.retiring === "1") && (!theme || c.dataset.theme === theme) && (!t || (c.dataset.name ?? "").includes(t));
      c.hidden = !ok;
      if (ok) n++;
      grid.appendChild(c);
    }
    // Promo tiles go back after every 8th card still shown, never bunched at the top after a sort.
    const promos = [...grid.querySelectorAll<HTMLElement>(":scope > .promo-card")];
    const visible = sorted.filter((c) => !c.hidden);
    promos.forEach((p, k) => {
      const after = visible[(k + 1) * 8 - 1];
      p.hidden = !after || after === visible[visible.length - 1];
      if (after) after.after(p);
    });
    // The fold counts the cards that pass the filter, so a filtered list never looks empty.
    if (grid.dataset.fold != null) {
      grid.dataset.fold = "js";
      visible.forEach((c, i) => c.classList.toggle("folded", !all && i >= FOLD));
      promos.forEach((p, k) => p.classList.toggle("folded", !all && (k + 1) * 8 >= FOLD));
      const more = grid.nextElementSibling as HTMLElement | null;
      if (more?.classList.contains("grid-more")) {
        more.hidden = all || n <= FOLD;
        const b = more.querySelector("button");
        if (b) b.textContent = `Show all ${n} sets`;
      }
    }
    setShown(n);
  }, [sort, inStock, retiring, theme, q, all]);

  return (
    <div className="grid-controls" ref={ref}>
      <input type="search" placeholder="Filter by name or number" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter by name or number" />
      <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
        {SORTS.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      {themes.length > 1 ? (
        <select value={theme} onChange={(e) => setTheme(e.target.value)} aria-label="Theme">
          <option value="">All themes</option>
          {themes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      ) : null}
      <label className="toggle">
        <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> In stock
      </label>
      <label className="toggle">
        <input type="checkbox" checked={retiring} onChange={(e) => setRetiring(e.target.checked)} /> Retiring soon
      </label>
      {shown != null ? <span className="muted small">{shown} shown</span> : null}
    </div>
  );
}
