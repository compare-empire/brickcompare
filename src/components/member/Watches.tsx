"use client";
import { useEffect, useState } from "react";
import { loadWatches, type Watch } from "@/lib/member";
import { SignInForm, useMember } from "./Account";

const fmt = (c: number | null) => (c == null ? "—" : (c / 100).toFixed(2));

export function WatchesView() {
  const m = useMember();
  const [list, setList] = useState<Watch[] | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (!m) return;
    loadWatches().then((r) => (r.ok ? setList(r.watches) : setErr(r.message)));
  }, [m]);
  if (m === undefined) return null;
  if (!m) return <SignInForm />;
  if (err) return <p className="err">{err}</p>;
  if (!list) return <p aria-busy="true">Loading…</p>;
  if (!list.length) return <p>No alerts yet. Open any set and use &ldquo;Email me when it drops&rdquo;.</p>;
  return (
    <ul className="watch-list">
      {list.map((w) => (
        <li key={w.id}>
          <a href={w.path ?? "#"}>{w.name ?? w.id}</a> · {w.region} · {w.kind === "price" ? `below ${fmt(w.targetCents)}` : "back in stock"} · now {fmt(w.priceCents)}
          <button
            className="linkish"
            onClick={async () => {
              const r = await loadWatches(w.id);
              if (r.ok) setList(r.watches);
            }}
          >
            Stop
          </button>
        </li>
      ))}
    </ul>
  );
}
