"use client";
// "Email me when it drops below" (and when it is back in stock): the family's shared alert service. A visitor confirms their
// address once; a signed-in member's token names it. The service reads this site's /alert-feed.json twice a day.
import { useState } from "react";
import { saveAlert } from "@/lib/member";
import { useMember } from "./Account";

export function AlertForm({ n, region, symbol, best, inStock }: { n: string; region: string; symbol: string; best: number | null; inStock: boolean }) {
  const m = useMember();
  const [email, setEmail] = useState("");
  const [target, setTarget] = useState(best ? String(Math.floor((best * 0.9) / 100)) : "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form
      className="alert-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const cents = Math.round(Number(target) * 100);
        if (!(cents > 0)) return setMsg({ ok: false, text: "Enter a price." });
        setBusy(true);
        const r = await saveAlert({ productId: n, region, kind: "price", targetCents: cents, ...(m ? {} : { email: email.trim() }) });
        setBusy(false);
        setMsg(r.ok ? { ok: true, text: r.active ? "Alert saved. We'll email you when it drops below your price or comes back in stock." : "Nearly done: check your inbox and confirm your address." } : { ok: false, text: r.message });
      }}
    >
      <p className="h3">Email me when it drops{inStock ? "" : " or comes back in stock"}</p>
      <div className="row">
        <label className="sr-only" htmlFor={`alert-target-${n}`}>
          Price
        </label>
        <span className="prefix">{symbol}</span>
        <input id={`alert-target-${n}`} inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value.replace(/[^0-9.]/g, ""))} aria-label="Alert price" />
        {m ? null : (
          <>
            <label className="sr-only" htmlFor={`alert-email-${n}`}>
              Email
            </label>
            <input id={`alert-email-${n}`} type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </>
        )}
        <button className="btn" disabled={busy} type="submit">
          {busy ? "Saving…" : "Alert me"}
        </button>
      </div>
      {msg ? <p className={msg.ok ? "ok" : "err"}>{msg.text}</p> : <p className="muted small">Also emails you if it sells out and comes back. One email per drop, unsubscribe in one click.</p>}
    </form>
  );
}
