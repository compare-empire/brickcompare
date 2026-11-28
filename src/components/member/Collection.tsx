"use client";
// MY COLLECTION: the sets a visitor owns, valued at today's lowest in-stock new price in their market (a real store price, never an
// eBay ask or a conversion), against what they paid, with the change over 30 days. The list lives in this browser; signed in, it is
// also kept with their account in the shared service (lib/member.ts), so it follows them to another device.
import { useCallback, useEffect, useMemo, useState } from "react";
import { mergeLists, readLocal, stashGet, stashPut, writeLocal, type StashItem } from "@/lib/member";
import { SignInForm, useMember } from "./Account";

type Values = Record<string, [number | null, number | null]>;
const SYMBOL: Record<string, string> = { US: "US$", AU: "A$", UK: "£", CA: "C$", EU: "€", SG: "S$" };
const money = (c: number, m: string) => `${SYMBOL[m] ?? ""}${(c / 100).toFixed(2)}`;

export function useCollection() {
  const member = useMember();
  const [items, setItems] = useState<StashItem[]>([]);
  const [rev, setRev] = useState(0);
  const [sync, setSync] = useState<"local" | "syncing" | "synced" | "error">("local");

  useEffect(() => {
    const l = readLocal();
    setItems(l.items);
    setRev(l.rev);
  }, []);

  const push = useCallback(async (next: StashItem[], base: number) => {
    setSync("syncing");
    let list = next;
    let at = base;
    for (let i = 0; i < 3; i++) {
      const r = await stashPut(at, list);
      if (r.ok) {
        writeLocal(list, r.rev);
        setRev(r.rev);
        setItems(list);
        setSync("synced");
        return;
      }
      if (!r.conflict) break;
      list = mergeLists(list, r.conflict.items);
      at = r.conflict.rev;
    }
    setSync("error");
  }, []);

  useEffect(() => {
    if (!member) return;
    stashGet().then((r) => {
      if (!r.ok) return setSync("error");
      const local = readLocal();
      const merged = mergeLists(local.items, r.items);
      if (merged.length !== r.items.length || JSON.stringify(merged) !== JSON.stringify(r.items)) void push(merged, r.rev);
      else {
        writeLocal(r.items, r.rev);
        setItems(r.items);
        setRev(r.rev);
        setSync("synced");
      }
    });
  }, [member, push]);

  const save = useCallback(
    (next: StashItem[]) => {
      setItems(next);
      writeLocal(next, rev);
      if (member) void push(next, rev);
    },
    [member, push, rev],
  );
  return { items, save, sync, member };
}

export function AddToCollection({ n, market, name, href, img, best }: { n: string; market: string; name: string; href: string; img?: string | null; best: number | null }) {
  const { items, save } = useCollection();
  const mine = items.find((i) => i.id === n && i.m === market);
  return (
    <div className="own">
      {mine ? (
        <p>
          In your collection ×{mine.q} · <a href="/collection">View collection</a>{" "}
          <button className="linkish" onClick={() => save(items.map((i) => (i === mine ? { ...i, q: Math.min(99, i.q + 1) } : i)))}>
            Add another
          </button>
        </p>
      ) : (
        <button className="btn ghost" onClick={() => save([...items, { id: n, m: market, q: 1, a: best ?? 0, at: new Date().toISOString(), n: name.slice(0, 200), h: href, ...(img?.startsWith("https://") ? { img } : {}) }])}>
          + I own this set
        </button>
      )}
    </div>
  );
}

export function CollectionView() {
  const { items, save, sync, member } = useCollection();
  const [values, setValues] = useState<Record<string, Values>>({});
  const markets = useMemo(() => [...new Set(items.map((i) => i.m))], [items]);
  useEffect(() => {
    for (const m of markets)
      if (!values[m])
        fetch(`/api/values/${m.toLowerCase()}`)
          .then((r) => r.json())
          .then((v: Values) => setValues((x) => ({ ...x, [m]: v })))
          .catch(() => {});
  }, [markets, values]);

  const totals = new Map<string, { now: number; paid: number; was: number; priced: number }>();
  for (const i of items) {
    const [now, was] = values[i.m]?.[i.id] ?? [null, null];
    const t = totals.get(i.m) ?? { now: 0, paid: 0, was: 0, priced: 0 };
    if (now) {
      t.now += now * i.q;
      t.was += (was ?? now) * i.q;
      t.priced++;
    }
    t.paid += i.a * i.q;
    totals.set(i.m, t);
  }

  return (
    <div>
      <p className="muted small">
        {member ? (sync === "synced" ? "Saved to your account." : sync === "syncing" ? "Saving…" : sync === "error" ? "Couldn't reach your account; saved in this browser." : "") : "Saved in this browser. Sign in to keep it on every device."}
      </p>
      {[...totals.entries()].map(([m, t]) => (
        <div className="stat-row" key={m}>
          <div className="stat">
            <span>Value today ({m})</span>
            <b>{money(t.now, m)}</b>
          </div>
          <div className="stat">
            <span>You paid</span>
            <b>{t.paid ? money(t.paid, m) : "—"}</b>
          </div>
          <div className="stat">
            <span>Gain or loss</span>
            <b className={t.now - t.paid >= 0 ? "up" : "down"}>{t.paid ? `${t.now - t.paid >= 0 ? "+" : "−"}${money(Math.abs(t.now - t.paid), m)}` : "—"}</b>
          </div>
          <div className="stat">
            <span>Last 30 days</span>
            <b className={t.now - t.was >= 0 ? "up" : "down"}>{t.was ? `${t.now - t.was >= 0 ? "+" : "−"}${money(Math.abs(t.now - t.was), m)}` : "—"}</b>
          </div>
        </div>
      ))}
      {items.length ? (
        <div className="table-wrap">
          <table className="price-table">
            <thead>
              <tr>
                <th>Set</th>
                <th>Qty</th>
                <th>Paid each</th>
                <th>Value each</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((i) => {
                const now = values[i.m]?.[i.id]?.[0] ?? null;
                return (
                  <tr key={`${i.id}|${i.m}`}>
                    <td>
                      <a href={i.h ?? "#"}>{i.n ?? i.id}</a> <span className="muted">{i.m}</span>
                    </td>
                    <td className="num">{i.q}</td>
                    <td>
                      <input
                        className="paid"
                        inputMode="decimal"
                        aria-label="What you paid each"
                        defaultValue={i.a ? (i.a / 100).toFixed(2) : ""}
                        onBlur={(e) => {
                          const a = Math.round(Number(e.target.value.replace(/[^0-9.]/g, "")) * 100) || 0;
                          if (a !== i.a) save(items.map((x) => (x === i ? { ...x, a } : x)));
                        }}
                      />
                    </td>
                    <td className="num">{now ? money(now, i.m) : <span className="muted">no store price today</span>}</td>
                    <td>
                      <button className="linkish" onClick={() => save(items.flatMap((x) => (x === i ? (x.q > 1 ? [{ ...x, q: x.q - 1 }] : []) : [x])))}>
                        Remove one
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p>Your collection is empty. Open any set and press &ldquo;I own this set&rdquo;.</p>
      )}
      {member === null ? (
        <div className="card pad">
          <SignInForm compact />
        </div>
      ) : null}
      <p className="muted small">Value is today&rsquo;s lowest in-stock new price at a store in that market. It is an estimate of what the set costs to buy now, not a guaranteed resale price.</p>
    </div>
  );
}
