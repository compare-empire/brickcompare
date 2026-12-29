"use client";
// The home hero's search with its matches under it as you type (owner, 2026-12-29: people should see "all the pop-ups like drop downs"). Still a
// plain form to /search without scripts. The market's one CDN-cached index (/api/index/<market>, the /search page's own) is read once, on the
// first focus or key; every key after that is ranked in the browser.
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { rankSets, type SetRow } from "./Search";

const LIMIT = 6;

export function HomeSearch({ market, prefix, symbol }: { market: string; prefix: string; symbol: string }) {
  const [rows, setRows] = useState<SetRow[] | null>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const asked = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const id = useId();
  const warm = () => {
    if (asked.current) return;
    asked.current = true;
    fetch(`/api/index/${market.toLowerCase()}`)
      .then((r) => r.json())
      .then(setRows)
      .catch(() => (asked.current = false));
  };
  useEffect(() => {
    const away = (e: MouseEvent) => !form.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, []);
  const hits = rows && q.trim().length > 1 ? rankSets(rows, q).slice(0, LIMIT) : [];
  const shown = open && hits.length > 0;
  const href = (r: SetRow) => `${prefix}/set/${r[5]}`;
  const onKeyDown = (e: KeyboardEvent) => {
    if (!shown || e.nativeEvent.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a < 0 ? (e.key === "ArrowDown" ? 0 : hits.length - 1) : (a + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length));
    } else if (e.key === "Escape") setOpen(false);
    else if (e.key === "Enter" && hits[active]) {
      e.preventDefault();
      location.href = href(hits[active]);
    }
  };
  return (
    <form ref={form} className="hero-search" action={`${prefix}/search`} method="get" role="search">
      <label className="sr-only" htmlFor="home-q">
        Search by set number, name or theme
      </label>
      <input
        id="home-q"
        name="q"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(-1);
          setOpen(true);
          warm();
        }}
        onFocus={() => {
          warm();
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={shown}
        aria-controls={shown ? id : undefined}
        aria-activedescendant={shown && active >= 0 ? `${id}-${active}` : undefined}
        placeholder="Try 75192, Titanic or Hogwarts"
        autoComplete="off"
        enterKeyHint="search"
        data-guide-target=""
      />
      <button className="btn" type="submit">
        Search
      </button>
      {shown && (
        <div id={id} role="listbox" aria-label="Matching sets" className="home-hits" onMouseDown={(e) => e.preventDefault()}>
          {hits.map((r, i) => (
            <a key={r[0]} id={`${id}-${i}`} href={href(r)} role="option" aria-selected={i === active} tabIndex={-1} onMouseMove={() => setActive(i)}>
              <span>
                <b>{r[1]}</b>
                <small>
                  {r[0]} · {r[2]} · {r[3]}
                </small>
              </span>
              {r[4] ? (
                <strong>
                  {symbol}
                  {(r[4] / 100).toFixed(2)}
                </strong>
              ) : (
                <small>No store price</small>
              )}
            </a>
          ))}
        </div>
      )}
    </form>
  );
}
